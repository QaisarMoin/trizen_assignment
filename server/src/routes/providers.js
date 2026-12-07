import { Router } from 'express';
import User from '../models/User.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadPhoto, uploadDocuments, uploadedFile, removeUploadedFile } from '../middleware/upload.js';
import { publicUser } from '../utils/serializers.js';

const router = Router();
router.use(authenticate, requireRole('provider'));

router.get('/profile', (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/profile', async (req, res, next) => {
  try {
    if (req.user.status === 'approved') return res.status(409).json({ message: 'Approved profiles cannot be edited.' });
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ message: 'Profile updates must be a JSON object.' });
    const fields = ['name', 'phone', 'bio', 'serviceCategories', 'skills', 'experience', 'location'];
    const updates = {};
    for (const key of fields) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (typeof updates.name === 'string') updates.name = updates.name.trim();
    if (updates.experience !== undefined) updates.experience = Number(updates.experience);
    for (const key of ['serviceCategories', 'skills']) {
      if (typeof updates[key] === 'string') updates[key] = updates[key].split(',').map((item) => item.trim()).filter(Boolean);
      if (updates[key] !== undefined && !Array.isArray(updates[key])) return res.status(400).json({ message: `${key} must be a list.` });
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/photo', uploadPhoto.single('photo'), async (req, res, next) => {
  try {
    if (req.user.status === 'approved') return res.status(409).json({ message: 'Approved profiles cannot be edited.' });
    if (!req.file || !req.file.mimetype.startsWith('image/')) return res.status(400).json({ message: 'Choose a JPG, PNG, or WEBP profile photo.' });
    const oldPhoto = req.user.profilePhoto;
    req.user.profilePhoto = req.file.filename;
    await req.user.save();
    if (oldPhoto) removeUploadedFile(oldPhoto);
    res.json({ user: publicUser(req.user) });
  } catch (error) { next(error); }
});

router.post('/documents', uploadDocuments.array('files', 6), async (req, res, next) => {
  try {
    if (req.user.status === 'approved') return res.status(409).json({ message: 'Approved profiles cannot be edited.' });
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ message: 'Choose at least one document to upload.' });
    const labels = Array.isArray(req.body.labels) ? req.body.labels : [req.body.labels].filter(Boolean);
    const records = files.map((file, index) => ({
      label: String(labels[index] || file.originalname).trim().slice(0, 100),
      originalName: file.originalname,
      filename: file.filename
    }));
    const user = await User.findById(req.user._id);
    user.documents.push(...records);
    await user.save();
    res.status(201).json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

router.delete('/documents/:documentId', async (req, res, next) => {
  try {
    if (req.user.status === 'approved') return res.status(409).json({ message: 'Approved profiles cannot be edited.' });
    const user = await User.findById(req.user._id);
    const document = user.documents.id(req.params.documentId);
    if (!document) return res.status(404).json({ message: 'Document not found.' });
    const filename = document.filename;
    user.documents.pull(req.params.documentId);
    await user.save();
    removeUploadedFile(filename);
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/submit', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const missing = [];
    if (!user.phone) missing.push('phone');
    if (!user.bio) missing.push('bio');
    if (!user.serviceCategories.length) missing.push('service category');
    if (!user.skills.length) missing.push('skills');
    if (!user.location) missing.push('location');
    if (!user.documents.length) missing.push('verification document');
    if (missing.length) return res.status(400).json({ message: `Complete your profile before submitting: ${missing.join(', ')}.` });
    if (user.status === 'approved') return res.status(409).json({ message: 'Your profile is already approved.' });
    user.status = 'pending';
    user.rejectionRemark = '';
    await user.save();
    res.json({ user: publicUser(user), message: 'Your application is ready for review.' });
  } catch (error) { next(error); }
});

router.get('/documents/:documentId/file', async (req, res, next) => {
  try {
    const document = req.user.documents.id(req.params.documentId);
    if (!document) return res.status(404).json({ message: 'Document not found.' });
    res.download(uploadedFile(document.filename), document.originalName);
  } catch (error) { next(error); }
});

router.get('/photo', (req, res) => {
  if (!req.user.profilePhoto) return res.status(404).json({ message: 'Profile photo not found.' });
  res.sendFile(uploadedFile(req.user.profilePhoto));
});

export default router;
