import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';

if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file first.');
}

await connectDatabase();
const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
const existing = await User.findOne({ email });
if (existing && existing.role !== 'admin') {
  throw new Error('ADMIN_EMAIL belongs to a provider account. Choose a separate email for the admin account.');
}
const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
if (existing) {
  existing.name = process.env.ADMIN_NAME || 'Portal Admin';
  existing.password = password;
  existing.role = 'admin';
  await existing.save();
  console.log(`Admin account updated: ${email}`);
} else {
  await User.create({ name: process.env.ADMIN_NAME || 'Portal Admin', email, password, role: 'admin' });
  console.log(`Admin account created: ${email}`);
}
process.exit(0);
