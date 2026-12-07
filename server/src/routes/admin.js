import { Router } from 'express';
import User from '../models/User.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { publicUser } from '../utils/serializers.js';
import { uploadedFile } from '../middleware/upload.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [total, pending, approved, rejected, incomplete] = await Promise.all([
      User.countDocuments({ role: 'provider' }),
      User.countDocuments({ role: 'provider', status: 'pending' }),
      User.countDocuments({ role: 'provider', status: 'approved' }),
      User.countDocuments({ role: 'provider', status: 'rejected' }),
      User.countDocuments({ role: 'provider', status: 'incomplete' })
    ]);
    res.json({ total, pending, approved, rejected, incomplete });
  } catch (error) { next(error); }
});

router.get('/providers', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const filter = { role: 'provider' };
    if (['pending', 'approved', 'rejected', 'incomplete'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.category) filter.serviceCategories = req.query.category;
    if (req.query.search?.trim()) {
      const term = req.query.search.trim().slice(0, 80);
      filter.$or = ['name', 'email', 'location'].map((key) => ({ [key]: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }));
    }
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter)
    ]);
    res.json({ items: items.map(publicUser), page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
});

router.get('/providers/:id', async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'provider' });
    if (!user) return res.status(404).json({ message: 'Provider not found.' });
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

router.patch('/providers/:id/review', async (req, res, next) => {
  try {
    const { decision, remark = '' } = req.body || {};
    if (!['approved', 'rejected'].includes(decision)) return res.status(400).json({ message: 'Decision must be approved or rejected.' });
    if (decision === 'rejected' && (typeof remark !== 'string' || !remark.trim())) return res.status(400).json({ message: 'Add a short remark when rejecting an application.' });
    const user = await User.findOne({ _id: req.params.id, role: 'provider' });
    if (!user) return res.status(404).json({ message: 'Provider not found.' });
    if (user.status !== 'pending') return res.status(409).json({ message: 'Only submitted applications can be reviewed.' });
    user.status = decision;
    user.rejectionRemark = decision === 'rejected' ? String(remark).trim().slice(0, 1000) : '';
    user.reviewedAt = new Date();
    await user.save();
    res.json({ user: publicUser(user), message: `Application ${decision}.` });
  } catch (error) { next(error); }
});

router.get('/providers/:id/documents/:documentId/file', async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'provider' });
    if (!user) return res.status(404).json({ message: 'Provider not found.' });
    const document = user.documents.id(req.params.documentId);
    if (!document) return res.status(404).json({ message: 'Document not found.' });
    res.download(uploadedFile(document.filename), document.originalName);
  } catch (error) { next(error); }
});

router.get('/providers/:id/photo', async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'provider' });
    if (!user) return res.status(404).json({ message: 'Provider not found.' });
    if (!user.profilePhoto) return res.status(404).json({ message: 'Profile photo not found.' });
    res.sendFile(uploadedFile(user.profilePhoto));
  } catch (error) { next(error); }
});

export default router;
