import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const uploadDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  }
});

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const documentTypes = new Set([...imageTypes, 'application/pdf']);
const createUpload = (allowedTypes) => multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6, fields: 12, parts: 20, fieldNameSize: 100, fieldSize: 16 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedTypes.has(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG, WEBP, and PDF files are supported.'));
  }
});

export const uploadPhoto = createUpload(imageTypes);
export const uploadDocuments = createUpload(documentTypes);
export const uploadedFile = (filename) => path.join(uploadDir, path.basename(filename));
export const removeUploadedFile = (filename) => {
  if (!filename) return;
  fs.promises.unlink(uploadedFile(filename)).catch((error) => {
    if (error.code !== 'ENOENT') console.error('Could not remove uploaded file:', error.message);
  });
};
