import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/auth.js';
import providerRoutes from './routes/providers.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.set('trust proxy', 1);
const port = process.env.PORT || 5000;
const host = process.env.HOST || '0.0.0.0';
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in server/.env.');

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',').map((origin) => origin.trim().replace(/\/+$/, '')).filter(Boolean) || ['http://localhost:5173', 'http://localhost:5174'] }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'provider-portal-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => res.status(404).json({ message: 'The requested resource was not found.' }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
  if (error.name === 'MulterError') return res.status(400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Each file must be smaller than 5 MB.' : error.message });
  if (error.message?.startsWith('Only JPG')) return res.status(400).json({ message: error.message });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

connectDatabase().then(() => {
  app.listen(port, host, () => console.log(`API listening on http://${host}:${port}`));
}).catch((error) => {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
});
