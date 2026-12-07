import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true },
  originalName: { type: String, required: true },
  filename: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['provider', 'admin'], default: 'provider' },
  phone: { type: String, trim: true, maxlength: 25, default: '' },
  bio: { type: String, trim: true, maxlength: 600, default: '' },
  serviceCategories: { type: [String], default: [] },
  skills: { type: [String], default: [] },
  experience: { type: Number, min: 0, max: 60, default: 0 },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  profilePhoto: { type: String, default: '' },
  documents: { type: [documentSchema], default: [] },
  status: { type: String, enum: ['incomplete', 'pending', 'approved', 'rejected'], default: 'incomplete' },
  rejectionRemark: { type: String, trim: true, maxlength: 1000, default: '' },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

userSchema.index({ role: 1, status: 1, createdAt: -1 });
userSchema.index({ name: 'text', email: 'text', location: 'text' });

export default mongoose.model('User', userSchema);
