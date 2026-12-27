import { spawn } from 'node:child_process';
import { mkdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import MediaJob from '../models/MediaJob.js';
import { getTempUploadRoot } from '../middleware/uploadVideo.js';
import { inspectAudioFile } from './audioInspection.js';
import { inspectVideoFile } from './videoInspection.js';

const PRESETS = {
  balanced: { crf: '28', label: 'Balanced' },
  smaller: { crf: '32', label: 'Smaller file' },
};
const RESIZE_PRESETS = {
  portrait: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  landscape: { width: 1920, height: 1080 },
};
const MAX_PROCESSING_MS = 2 * 60 * 60 * 1000;
const MAX_CONCURRENT_JOBS = 2;
const activeUploadIds = new Set();
const activeJobIds = new Set();

function getOwnerDirectory(ownerId) {
  return path.join(getTempUploadRoot(), String(ownerId));
}

function isSafeUploadId(uploadId) {
  return typeof uploadId === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp4|mov|m4v|webm|mkv|avi|mpeg|mpg|3gp|mp3|wav|m4a|aac|ogg|flac|wma|aiff)$/i.test(uploadId);
}

function runFfmpeg(inputPath, outputPath, job) {
  return new Promise((resolve, reject) => {
    if (!ffmpegPath) {
      const error = new Error('Media processing is unavailable on this server.');
      error.statusCode = 503;
      return reject(error);
    }

    const isAudioExtraction = job.type === 'video_to_mp3';
    const isAudioEnhancement = job.type === 'audio_enhancement';
    const args = [
      '-hide_banner', '-nostdin', '-y',
      '-i', inputPath,
      ...(isAudioExtraction || isAudioEnhancement ? [
        '-map', '0:a:0',
        '-vn',
        ...(isAudioEnhancement ? ['-af', 'highpass=f=80,lowpass=f=12000,afftdn=nf=-25,loudnorm=I=-16:TP=-1.5:LRA=11'] : []),
        '-c:a', 'libmp3lame',
        '-b:a', '192k',
        '-threads', '2',
        '-f', 'mp3',
      ] : [
        '-map', '0:v:0',
        '-map', '0:a?',
        ...(job.type === 'video_resizing' ? [
          '-vf', (() => { const { width, height } = RESIZE_PRESETS[job.preset]; return `scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black`; })(),
        ] : []),
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', job.type === 'video_resizing' ? '23' : PRESETS[job.preset].crf,
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        '-threads', '2',
        '-f', 'mp4',
      ]),
      outputPath,
    ];

    const child = spawn(ffmpegPath, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      const error = new Error('Media processing exceeded the two-hour processing limit.');
      error.statusCode = 422;
      finish(reject, error);
    }, MAX_PROCESSING_MS);

    child.stderr.on('data', (chunk) => {
      if (stderr.length < 12000) stderr += chunk.toString();
    });
    child.on('error', () => {
      const error = new Error('The media processing process could not start.');
      error.statusCode = 503;
      finish(reject, error);
    });
    child.on('close', (code) => {
      if (code === 0) return finish(resolve);
      const error = new Error(isAudioEnhancement ? 'Audio enhancement failed. Try another audio file.' : isAudioExtraction ? 'Audio extraction failed. Try another video.' : 'Video processing failed. Try another video or preset.');
      error.statusCode = 422;
      error.cause = stderr.slice(-2000);
      finish(reject, error);
    });
  });
}

async function processJob(job) {
  const userDirectory = getOwnerDirectory(job.ownerId || `user-${job.user}`);
  const inputPath = path.join(userDirectory, job.sourceUploadId);
  const outputExtension = ['video_to_mp3', 'audio_enhancement'].includes(job.type) ? 'mp3' : 'mp4';
  const outputFilename = `${job._id}.${outputExtension}`;
  const outputPath = path.join(userDirectory, outputFilename);
  activeUploadIds.add(job.sourceUploadId);
  activeJobIds.add(String(job._id));

  try {
    await mkdir(userDirectory, { recursive: true });
    await stat(inputPath);
    if (job.type === 'audio_enhancement') await inspectAudioFile(inputPath);
    await MediaJob.updateOne({ _id: job._id }, { $set: { status: 'processing', startedAt: new Date() } });
    await runFfmpeg(inputPath, outputPath, job);
    const outputDetails = await stat(outputPath);
    if (!outputDetails.isFile() || outputDetails.size === 0) throw new Error('The processed output is empty.');

    await MediaJob.updateOne(
      { _id: job._id },
      { $set: {
        status: 'completed',
        outputFilename,
        outputSizeBytes: outputDetails.size,
        completedAt: new Date(),
        errorMessage: null,
      } },
    );
  } catch (error) {
    await unlink(outputPath).catch(() => {});
    await MediaJob.updateOne(
      { _id: job._id },
      { $set: { status: 'failed', errorMessage: error.statusCode === 503 ? error.message : job.type === 'audio_enhancement' ? 'Audio enhancement failed. Please try another audio file.' : job.type === 'video_to_mp3' ? 'Audio extraction failed. Please try again with a video that contains an audio track.' : 'Video processing failed. Please try again with a supported video.' } },
    ).catch(() => {});
  } finally {
    activeUploadIds.delete(job.sourceUploadId);
    activeJobIds.delete(String(job._id));
  }
}

export async function createCompressionJob({ userId, ownerId, guestId, uploadId, originalName, preset }) {
  if (!PRESETS[preset]) {
    const error = new Error('Choose a supported compression preset.');
    error.statusCode = 400;
    throw error;
  }
  if (!isSafeUploadId(uploadId)) {
    const error = new Error('The uploaded video reference is invalid. Upload the video again.');
    error.statusCode = 400;
    throw error;
  }
  if (activeJobIds.size >= MAX_CONCURRENT_JOBS) {
    const error = new Error('The server is busy processing other videos. Please try again shortly.');
    error.statusCode = 429;
    throw error;
  }
  if (activeUploadIds.has(uploadId)) {
    const error = new Error('This upload is already being processed.');
    error.statusCode = 409;
    throw error;
  }

  const reservationId = `pending:${uploadId}`;
  activeUploadIds.add(uploadId);
  activeJobIds.add(reservationId);
  try {
    const inputPath = path.join(getOwnerDirectory(ownerId), uploadId);
    let fileDetails;
    try {
      fileDetails = await stat(inputPath);
      if (!fileDetails.isFile() || fileDetails.size === 0) throw new Error('empty');
    } catch {
      const error = new Error('The uploaded video was not found or has expired. Upload it again.');
      error.statusCode = 404;
      throw error;
    }

    const inputMetadata = await inspectVideoFile(inputPath);
    const job = await MediaJob.create({
      user: userId || undefined,
      ownerId,
      guestId: guestId || null,
      type: 'video_compression',
      sourceUploadId: uploadId,
      originalName: path.basename(originalName || 'video'),
      preset,
      inputMetadata: {
        durationSeconds: inputMetadata.durationSeconds,
        width: inputMetadata.width,
        height: inputMetadata.height,
        sizeBytes: fileDetails.size,
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    activeJobIds.delete(reservationId);
    void processJob(job);
    return job;
  } catch (error) {
    activeUploadIds.delete(uploadId);
    throw error;
  } finally {
    activeJobIds.delete(reservationId);
  }
}

export async function createResizeJob({ userId, ownerId, guestId, uploadId, originalName, preset }) {
  if (!RESIZE_PRESETS[preset]) {
    const error = new Error('Choose a supported output aspect ratio.');
    error.statusCode = 400;
    throw error;
  }
  if (!isSafeUploadId(uploadId)) {
    const error = new Error('The uploaded video reference is invalid. Upload the video again.');
    error.statusCode = 400;
    throw error;
  }
  if (activeJobIds.size >= MAX_CONCURRENT_JOBS) {
    const error = new Error('The server is busy processing other videos. Please try again shortly.');
    error.statusCode = 429;
    throw error;
  }
  if (activeUploadIds.has(uploadId)) {
    const error = new Error('This upload is already being processed.');
    error.statusCode = 409;
    throw error;
  }

  const reservationId = `pending:${uploadId}`;
  activeUploadIds.add(uploadId);
  activeJobIds.add(reservationId);
  try {
    const inputPath = path.join(getOwnerDirectory(ownerId), uploadId);
    let fileDetails;
    try {
      fileDetails = await stat(inputPath);
      if (!fileDetails.isFile() || fileDetails.size === 0) throw new Error('empty');
    } catch {
      const error = new Error('The uploaded video was not found or has expired. Upload it again.');
      error.statusCode = 404;
      throw error;
    }
    const inputMetadata = await inspectVideoFile(inputPath);
    const job = await MediaJob.create({
      user: userId || undefined,
      ownerId,
      guestId: guestId || null,
      type: 'video_resizing',
      sourceUploadId: uploadId,
      originalName: path.basename(originalName || 'video'),
      preset,
      inputMetadata: {
        durationSeconds: inputMetadata.durationSeconds,
        width: inputMetadata.width,
        height: inputMetadata.height,
        sizeBytes: fileDetails.size,
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    activeJobIds.delete(reservationId);
    void processJob(job);
    return job;
  } catch (error) {
    activeUploadIds.delete(uploadId);
    throw error;
  } finally {
    activeJobIds.delete(reservationId);
  }
}

export async function createAudioExtractionJob({ userId, ownerId, guestId, uploadId, originalName }) {
  if (!isSafeUploadId(uploadId)) {
    const error = new Error('The uploaded video reference is invalid. Upload the video again.');
    error.statusCode = 400;
    throw error;
  }
  if (activeJobIds.size >= MAX_CONCURRENT_JOBS) {
    const error = new Error('The server is busy processing other videos. Please try again shortly.');
    error.statusCode = 429;
    throw error;
  }
  if (activeUploadIds.has(uploadId)) {
    const error = new Error('This upload is already being processed.');
    error.statusCode = 409;
    throw error;
  }

  const reservationId = `pending:${uploadId}`;
  activeUploadIds.add(uploadId);
  activeJobIds.add(reservationId);
  try {
    const inputPath = path.join(getOwnerDirectory(ownerId), uploadId);
    let fileDetails;
    try {
      fileDetails = await stat(inputPath);
      if (!fileDetails.isFile() || fileDetails.size === 0) throw new Error('empty');
    } catch {
      const error = new Error('The uploaded video was not found or has expired. Upload it again.');
      error.statusCode = 404;
      throw error;
    }

    const inputMetadata = await inspectVideoFile(inputPath);
    if (!inputMetadata.audioCodec) {
      const error = new Error('This video does not contain an audio track to extract.');
      error.statusCode = 422;
      throw error;
    }

    const job = await MediaJob.create({
      user: userId || undefined,
      ownerId,
      guestId: guestId || null,
      type: 'video_to_mp3',
      sourceUploadId: uploadId,
      originalName: path.basename(originalName || 'video'),
      preset: 'mp3',
      inputMetadata: {
        durationSeconds: inputMetadata.durationSeconds,
        width: inputMetadata.width,
        height: inputMetadata.height,
        sizeBytes: fileDetails.size,
        audioCodec: inputMetadata.audioCodec,
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    activeJobIds.delete(reservationId);
    void processJob(job);
    return job;
  } catch (error) {
    activeUploadIds.delete(uploadId);
    throw error;
  } finally {
    activeJobIds.delete(reservationId);
  }
}

export async function createAudioEnhancementJob({ userId, ownerId, guestId, uploadId, originalName }) {
  if (!isSafeUploadId(uploadId)) {
    const error = new Error('The uploaded audio reference is invalid. Upload the audio again.');
    error.statusCode = 400;
    throw error;
  }
  if (activeJobIds.size >= MAX_CONCURRENT_JOBS) {
    const error = new Error('The server is busy processing other media. Please try again shortly.');
    error.statusCode = 429;
    throw error;
  }
  if (activeUploadIds.has(uploadId)) {
    const error = new Error('This upload is already being processed.');
    error.statusCode = 409;
    throw error;
  }

  const reservationId = `pending:${uploadId}`;
  activeUploadIds.add(uploadId);
  activeJobIds.add(reservationId);
  try {
    const inputPath = path.join(getOwnerDirectory(ownerId), uploadId);
    let fileDetails;
    try {
      fileDetails = await stat(inputPath);
      if (!fileDetails.isFile() || fileDetails.size === 0) throw new Error('empty');
    } catch {
      const error = new Error('The uploaded audio was not found or has expired. Upload it again.');
      error.statusCode = 404;
      throw error;
    }
    const metadata = await inspectAudioFile(inputPath);
    const job = await MediaJob.create({
      user: userId || undefined,
      ownerId,
      guestId: guestId || null,
      type: 'audio_enhancement',
      sourceUploadId: uploadId,
      originalName: path.basename(originalName || 'audio'),
      preset: 'clean_voice',
      inputMetadata: {
        durationSeconds: metadata.durationSeconds,
        sizeBytes: fileDetails.size,
        audioCodec: metadata.audioCodec,
        sampleRate: metadata.sampleRate,
        channels: metadata.channels,
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    activeJobIds.delete(reservationId);
    void processJob(job);
    return job;
  } catch (error) {
    activeUploadIds.delete(uploadId);
    throw error;
  } finally {
    activeJobIds.delete(reservationId);
  }
}

export function isUploadBeingProcessed(uploadId) {
  return activeUploadIds.has(uploadId);
}

export async function markInterruptedJobs() {
  await MediaJob.updateMany(
    { status: { $in: ['queued', 'processing'] } },
    { $set: { status: 'failed', errorMessage: 'The server restarted before this job finished. Please submit it again.' } },
  );
}

export function getCompressionPresetOptions() {
  return Object.entries(PRESETS).map(([value, preset]) => ({ value, label: preset.label }));
}
