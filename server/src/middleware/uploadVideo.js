import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const tempRoot = path.resolve(process.cwd(), 'uploads', 'temp');
const allowedExtensions = new Set(['.mp4', '.mov', '.m4v', '.webm', '.mkv', '.avi', '.mpeg', '.mpg', '.3gp']);
const allowedMimeTypes = new Set([
  'video/mp4',
  'video/quicktime',
  'video/x-m4v',
  'video/webm',
  'video/x-matroska',
  'video/x-msvideo',
  'video/mpeg',
  'video/3gpp',
  'application/octet-stream',
]);

function createUploadError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const userDirectory = path.join(tempRoot, String(req.user._id));
    mkdir(userDirectory, { recursive: true })
      .then(() => callback(null, userDirectory))
      .catch(callback);
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.mimetype)) {
      return callback(createUploadError('Unsupported video format. Upload MP4, MOV, WEBM, MKV, AVI, MPEG or 3GP.'));
    }
    callback(null, true);
  },
});

export function receiveVideoUpload(req, res, next) {
  upload.single('video')(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: `Video exceeds the ${env.MAX_FILE_SIZE_MB} MB upload limit.`,
      });
    }

    if (error instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: 'Only one video file can be uploaded at a time.' });
    }

    return next(error);
  });
}

export function getTempUploadRoot() {
  return tempRoot;
}

export { createUploadError };
