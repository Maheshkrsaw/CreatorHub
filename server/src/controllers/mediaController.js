import { getMediaToolchainStatus } from '../services/mediaToolchain.js';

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
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Select a video file to upload.' });
    }

    return res.status(201).json({
      success: true,
      message: 'Video uploaded successfully. It is stored temporarily for processing.',
      data: {
        uploadId: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        uploadedAt: new Date().toISOString(),
        expiresAfterHours: 24,
      },
    });
  } catch (error) {
    next(error);
  }
}
