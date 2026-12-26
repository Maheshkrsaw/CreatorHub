import { spawn } from 'node:child_process';
import { stat } from 'node:fs/promises';
import ffprobeStatic from 'ffprobe-static';

const ffprobePath = ffprobeStatic?.path;

export async function inspectAudioFile(filePath) {
  if (!ffprobePath) {
    const error = new Error('Audio inspection is temporarily unavailable on this server.');
    error.statusCode = 503;
    throw error;
  }
  const details = await stat(filePath);
  if (!details.isFile() || details.size === 0) {
    const error = new Error('The uploaded audio file is empty or invalid.');
    error.statusCode = 400;
    throw error;
  }
  const metadata = await new Promise((resolve, reject) => {
    const child = spawn(ffprobePath, [
      '-v', 'error',
      '-show_entries', 'format=format_name,duration:stream=codec_type,codec_name,sample_rate,channels,duration',
      '-of', 'json', filePath,
    ], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      const error = new Error('Audio inspection timed out.');
      error.statusCode = 422;
      reject(error);
    }, 20000);
    child.stdout.on('data', chunk => {
      stdout += chunk.toString();
      if (stdout.length > 1024 * 1024) child.kill('SIGKILL');
    });
    child.stderr.on('data', chunk => { if (stderr.length < 4096) stderr += chunk.toString(); });
    child.on('error', () => {
      clearTimeout(timer);
      const error = new Error('Audio inspection could not start.');
      error.statusCode = 503;
      reject(error);
    });
    child.on('close', code => {
      clearTimeout(timer);
      if (code !== 0) {
        const error = new Error('The uploaded file is not a valid supported audio file.');
        error.statusCode = 400;
        return reject(error);
      }
      try {
        const parsed = JSON.parse(stdout);
        const stream = parsed.streams?.find(item => item.codec_type === 'audio');
        const duration = Number(parsed.format?.duration ?? stream?.duration);
        if (!stream || !Number.isFinite(duration) || duration <= 0) {
          const error = new Error('No valid audio track or duration was found in this file.');
          error.statusCode = 422;
          return reject(error);
        }
        resolve({
          format: parsed.format?.format_name ?? null,
          durationSeconds: Math.round(duration * 100) / 100,
          audioCodec: stream.codec_name ?? null,
          sampleRate: Number(stream.sample_rate) || null,
          channels: Number(stream.channels) || null,
          sizeBytes: details.size,
        });
      } catch (error) {
        reject(error);
      }
    });
  });
  return metadata;
}
