import mongoose from 'mongoose';
import { unlink, stat } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import MediaJob from '../models/MediaJob.js';
import { getTempUploadRoot } from '../middleware/uploadVideo.js';
import { getMediaToolchainStatus } from '../services/mediaToolchain.js';
import { inspectVideoFile } from '../services/videoInspection.js';
import { createAudioEnhancementJob, createAudioExtractionJob, createCompressionJob, createResizeJob } from '../services/videoCompression.js';
import { inspectAudioFile } from '../services/audioInspection.js';

const compressionSchema = z.object({
  uploadId: z.string().min(1).max(100),
  originalName: z.string().max(255).optional(),
  preset: z.enum(['balanced', 'smaller']),
});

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
    return res.status(200).json({ success: true, message: 'Media processing tools are ready.', data: status });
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

export async function uploadAudio(req, res, next) {
  if (!req.file) return res.status(400).json({ success: false, message: 'Select an audio file to upload.' });
  try {
    const audio = await inspectAudioFile(req.file.path);
    return res.status(201).json({
      success: true,
      message: 'Audio uploaded and validated successfully.',
      data: {
        uploadId: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        uploadedAt: new Date().toISOString(),
        expiresAfterHours: 24,
        audio,
      },
    });
  } catch (error) {
    await unlink(req.file.path).catch(() => {});
    next(error);
  }
}

async function enforceGuestUsage(req) {
  if (req.user) return;
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentJobs = await MediaJob.countDocuments({ ownerId: req.ownerId, createdAt: { $gte: since } });
  if (recentJobs >= 3) {
    const error = new Error('Guest limit reached. Sign in to continue and keep your processing history.');
    error.statusCode = 429;
    throw error;
  }
}

export async function startVideoCompression(req, res, next) {
  try {
    const parsed = compressionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Provide a valid uploadId and compression preset.' });
    }
    await enforceGuestUsage(req);
    const job = await createCompressionJob({
      userId: req.user?._id,
      ownerId: req.ownerId,
      guestId: req.guestId,
      uploadId: parsed.data.uploadId,
      originalName: parsed.data.originalName,
      preset: parsed.data.preset,
    });
    return res.status(202).json({
      success: true,
      message: 'Video compression has been queued.',
      data: {
        jobId: job._id,
        status: job.status,
        preset: job.preset,
        statusUrl: `/api/media/jobs/${job._id}`,
      },
    });
  } catch (error) {
    next(error);
  }
}


export async function startVideoResize(req, res, next) {
  try {
    const parsed = z.object({
      uploadId: z.string().min(1).max(100),
      originalName: z.string().max(255).optional(),
      preset: z.enum(['portrait', 'square', 'landscape']),
    }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Provide a valid uploadId and output aspect ratio.' });
    }
    await enforceGuestUsage(req);
    const job = await createResizeJob({
      userId: req.user?._id,
      ownerId: req.ownerId,
      guestId: req.guestId,
      uploadId: parsed.data.uploadId,
      originalName: parsed.data.originalName,
      preset: parsed.data.preset,
    });
    return res.status(202).json({
      success: true,
      message: 'Video resize has been queued.',
      data: {
        jobId: job._id,
        status: job.status,
        preset: job.preset,
        statusUrl: `/api/media/jobs/${job._id}`,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function startVideoToMp3(req, res, next) {
  try {
    const parsed = z.object({
      uploadId: z.string().min(1).max(100),
      originalName: z.string().max(255).optional(),
    }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Provide a valid uploaded video reference.' });
    }
    await enforceGuestUsage(req);
    const job = await createAudioExtractionJob({
      userId: req.user?._id,
      ownerId: req.ownerId,
      guestId: req.guestId,
      uploadId: parsed.data.uploadId,
      originalName: parsed.data.originalName,
    });
    return res.status(202).json({
      success: true,
      message: 'MP3 audio extraction has been queued.',
      data: {
        jobId: job._id,
        status: job.status,
        preset: job.preset,
        statusUrl: `/api/media/jobs/${job._id}`,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function startAudioEnhancement(req, res, next) {
  try {
    const parsed = z.object({
      uploadId: z.string().min(1).max(120),
      originalName: z.string().max(255).optional(),
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Provide a valid uploaded audio reference.' });
    await enforceGuestUsage(req);
    const job = await createAudioEnhancementJob({
      userId: req.user?._id,
      ownerId: req.ownerId,
      guestId: req.guestId,
      uploadId: parsed.data.uploadId,
      originalName: parsed.data.originalName,
    });
    return res.status(202).json({
      success: true,
      message: 'Audio enhancement has been queued.',
      data: { jobId: job._id, status: job.status, preset: job.preset, statusUrl: `/api/media/jobs/${job._id}` },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMediaJobHistory(req, res, next) {
  try {
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(50, Number.parseInt(req.query.limit, 10) || 10));
    const allowedStatuses = ['queued', 'processing', 'completed', 'failed'];
    const allowedTypes = ['video_compression', 'video_resizing', 'video_to_mp3', 'audio_enhancement'];
    const filter = { user: req.user._id };
    if (req.query.status && allowedStatuses.includes(req.query.status)) filter.status = req.query.status;
    if (req.query.type && allowedTypes.includes(req.query.type)) filter.type = req.query.type;
    const [jobs, total, aggregate] = await Promise.all([
      MediaJob.find(filter).select('type status preset originalName inputMetadata outputSizeBytes errorMessage createdAt startedAt completedAt expiresAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      MediaJob.countDocuments(filter),
      MediaJob.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: null, totalJobs: { $sum: 1 }, completedJobs: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }, failedJobs: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } }, activeJobs: { $sum: { $cond: [{ $in: ['$status', ['queued', 'processing']] }, 1, 0] } }, outputBytes: { $sum: { $ifNull: ['$outputSizeBytes', 0] } } } }]),
    ]);
    const summary = aggregate[0] || { totalJobs: 0, completedJobs: 0, failedJobs: 0, activeJobs: 0, outputBytes: 0 };
    return res.status(200).json({ success: true, data: {
      jobs: jobs.map((job) => ({ jobId: job._id, type: job.type, status: job.status, preset: job.preset, originalName: job.originalName, input: job.inputMetadata, outputSizeBytes: job.outputSizeBytes ?? null, errorMessage: job.errorMessage ?? null, createdAt: job.createdAt, completedAt: job.completedAt ?? null, expiresAt: job.expiresAt, downloadUrl: job.status === 'completed' ? `/media/jobs/${job._id}/download` : null })),
      summary, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    } });
  } catch (error) { next(error); }
}

export async function getMediaJob(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid processing job ID.' });
    }
    const job = await MediaJob.findOne({ _id: req.params.jobId, $or: [{ ownerId: req.ownerId }, ...(req.user?._id ? [{ user: req.user._id, ownerId: { $exists: false } }] : [])] }).lean();
    if (!job) return res.status(404).json({ success: false, message: 'Processing job not found.' });

    return res.status(200).json({
      success: true,
      data: {
        jobId: job._id,
        type: job.type,
        status: job.status,
        preset: job.preset,
        originalName: job.originalName,
        input: job.inputMetadata,
        output: job.status === 'completed' ? { sizeBytes: job.outputSizeBytes, downloadUrl: `/api/media/jobs/${job._id}/download` } : null,
        errorMessage: job.errorMessage ?? null,
        createdAt: job.createdAt,
        startedAt: job.startedAt ?? null,
        completedAt: job.completedAt ?? null,
        expiresAt: job.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function downloadMediaJob(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid processing job ID.' });
    }
    const job = await MediaJob.findOne({ _id: req.params.jobId, $or: [{ ownerId: req.ownerId }, ...(req.user?._id ? [{ user: req.user._id, ownerId: { $exists: false } }] : [])] }).lean();
    if (!job) return res.status(404).json({ success: false, message: 'Processing job not found.' });
    if (job.status !== 'completed' || !job.outputFilename) {
      return res.status(409).json({ success: false, message: 'The processed media is not ready to download.' });
    }

    const userDirectory = path.join(getTempUploadRoot(), String(job.ownerId || `user-${job.user}`));
    const outputPath = path.join(userDirectory, job.outputFilename);
    try {
      const details = await stat(outputPath);
      if (!details.isFile()) throw new Error('not-file');
    } catch {
      return res.status(410).json({ success: false, message: 'The processed file has expired. Please submit it again.' });
    }

    const safeBaseName = path.parse(job.originalName || 'video').name.replace(/[^a-z0-9-_]/gi, '-').slice(0, 80) || 'video';
    const isAudio = ['video_to_mp3', 'audio_enhancement'].includes(job.type);
    const suffix = job.type === 'audio_enhancement' ? 'enhanced' : isAudio ? 'audio' : job.type === 'video_resizing' ? 'resized' : 'compressed';
    const extension = isAudio ? 'mp3' : 'mp4';
    return res.download(outputPath, `${safeBaseName}-${suffix}.${extension}`, (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    next(error);
  }
}
