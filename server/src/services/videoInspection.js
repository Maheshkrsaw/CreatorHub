import { spawn } from 'node:child_process';
import { stat } from 'node:fs/promises';
import ffprobeStatic from 'ffprobe-static';

const ffprobePath = ffprobeStatic?.path;
const PROBE_TIMEOUT_MS = 20_000;
const MAX_OUTPUT_BYTES = 1024 * 1024;

function createProbeError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function inspectVideoFile(filePath) {
  if (!ffprobePath) {
    throw createProbeError('Video inspection is temporarily unavailable on this server.', 503);
  }

  const fileDetails = await stat(filePath);
  if (!fileDetails.isFile() || fileDetails.size === 0) {
    throw createProbeError('The uploaded file is empty or invalid.');
  }

  const result = await new Promise((resolve, reject) => {
    const child = spawn(
      ffprobePath,
      [
        '-v', 'error',
        '-show_entries',
        'format=format_name,duration,size:stream=codec_type,codec_name,width,height,duration',
        '-of', 'json',
        filePath,
      ],
      { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
    );

    let stdout = '';
    let stderr = '';
    let settled = false;

    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };

    const timer = setTimeout(() => {
      child.kill();
      finish(reject, createProbeError('Video inspection timed out. Try a different video file.', 422));
    }, PROBE_TIMEOUT_MS);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (Buffer.byteLength(stdout) > MAX_OUTPUT_BYTES) {
        child.kill();
        finish(reject, createProbeError('Video metadata is too large to inspect.', 422));
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < 8192) stderr += chunk.toString();
    });

    child.on('error', () => {
      finish(reject, createProbeError('Video inspection could not start on this server.', 503));
    });

    child.on('close', (code) => {
      if (settled) return;
      if (code !== 0) {
        return finish(reject, createProbeError('The uploaded file is not a valid or supported video.'));
      }

      try {
        finish(resolve, JSON.parse(stdout));
      } catch {
        finish(reject, createProbeError('The uploaded video metadata could not be read.'));
      }
    });
  });

  const videoStream = result.streams?.find((stream) => stream.codec_type === 'video');
  if (!videoStream) {
    throw createProbeError('The uploaded file does not contain a video stream.');
  }

  const duration = Number(result.format?.duration ?? videoStream.duration);
  const width = Number(videoStream.width);
  const height = Number(videoStream.height);

  if (!Number.isFinite(duration) || duration <= 0) {
    throw createProbeError('The video duration could not be determined.');
  }
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw createProbeError('The video resolution could not be determined.');
  }

  return {
    format: result.format?.format_name ?? null,
    durationSeconds: Math.round(duration * 100) / 100,
    width,
    height,
    videoCodec: videoStream.codec_name ?? null,
    audioCodec: result.streams?.find((stream) => stream.codec_type === 'audio')?.codec_name ?? null,
    sizeBytes: fileDetails.size,
  };
}
