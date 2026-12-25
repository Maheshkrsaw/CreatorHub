import { unlink } from 'node:fs/promises';
import { getMediaToolchainStatus } from '../services/mediaToolchain.js';
import { inspectVideoFile } from '../services/videoInspection.js';

export async function getToolchainStatus(req, res, next) {
  try {
    const status = await getMediaToolchainStatus();
    if (!status.ready) {
      return res.status(503).json({
        success: false,
        message: 'Media processing tools are not ready on this server.',
        data: status,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Media processing tools are ready.',
      data: status,
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadVideo(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Select a video file to upload.' });
  }

  try {
    const video = await inspectVideoFile(req.file.path);

    return res.status(201).json({
      success: true,
      message: 'Video uploaded and validated successfully. It is stored temporarily for processing.',
      data: {
        uploadId: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        uploadedAt: new Date().toISOString(),
        expiresAfterHours: 24,
        video,
      },
    });
  } catch (error) {
    await unlink(req.file.path).catch(() => {});
    next(error);
  }
}
