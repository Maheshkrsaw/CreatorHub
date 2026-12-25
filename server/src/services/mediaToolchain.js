import { spawn } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

const ffprobePath = ffprobeStatic?.path;

function readVersion(binaryPath) {
  return new Promise((resolve) => {
    if (!binaryPath) return resolve({ available: false, version: null });

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const child = spawn(binaryPath, ['-version'], { windowsHide: true });
    let output = '';
    const timer = setTimeout(() => {
      child.kill();
      finish({ available: false, version: null });
    }, 8000);

    child.stdout.on('data', (chunk) => {
      if (output.length < 4096) output += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      if (output.length < 4096) output += chunk.toString();
    });
    child.on('error', () => finish({ available: false, version: null }));
    child.on('close', (code) => {
      const version = output.split(/\r?\n/)[0]?.trim() || null;
      finish({ available: code === 0 && Boolean(version), version: code === 0 ? version : null });
    });
  });
}

export async function getMediaToolchainStatus() {
  const [ffmpeg, ffprobe] = await Promise.all([
    readVersion(ffmpegPath),
    readVersion(ffprobePath),
  ]);

  return {
    ready: ffmpeg.available && ffprobe.available,
    ffmpeg,
    ffprobe,
  };
}
