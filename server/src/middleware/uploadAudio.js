import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const tempRoot = path.resolve(process.cwd(), 'uploads', 'temp');
const allowedExtensions = new Set(['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.wma', '.aiff']);
const allowedMimeTypes = new Set([
  'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave',
  'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/flac',
  'audio/x-flac', 'audio/x-ms-wma', 'audio/aiff', 'application/octet-stream',
]);

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const userDirectory = path.join(tempRoot, String(req.user._id));
    mkdir(userDirectory, { recursive: true }).then(() => callback(null, userDirectory)).catch(callback);
  },
  filename(req, file, callback) {
    callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Unsupported audio format. Upload MP3, WAV, M4A, AAC, OGG or FLAC.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

export function receiveAudioUpload(req, res, next) {
  upload.single('audio')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, message: `Audio exceeds the ${env.MAX_FILE_SIZE_MB} MB upload limit.` });
    }
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: 'Only one audio file can be uploaded at a time.' });
    }
    next(error);
  });
}
