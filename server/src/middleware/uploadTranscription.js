import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const tempRoot = path.resolve(process.cwd(), 'uploads', 'temp');
const MAX_TRANSCRIPTION_BYTES = 25 * 1024 * 1024;
const allowedExtensions = new Set(['.flac', '.mp3', '.mp4', '.mpeg', '.mpga', '.m4a', '.ogg', '.wav', '.webm']);
const allowedMimeTypes = new Set(['audio/flac', 'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm', 'video/mp4', 'video/webm', 'application/octet-stream']);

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
  limits: { fileSize: MAX_TRANSCRIPTION_BYTES, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Unsupported format. Use MP3, WAV, M4A, MP4, MPEG, OGG, FLAC or WEBM.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

export function receiveTranscriptionUpload(req, res, next) {
  upload.single('audio')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, message: 'Audio file must be 25 MB or smaller for transcription.' });
    }
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: 'Only one audio file can be uploaded at a time.' });
    }
    next(error);
  });
}
