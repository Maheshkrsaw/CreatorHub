import { readdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { getTempUploadRoot } from '../middleware/uploadVideo.js';
import { isUploadBeingProcessed } from './videoCompression.js';

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export async function cleanupExpiredUploads() {
  const root = getTempUploadRoot();
  let userDirectories = [];

  try {
    userDirectories = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }

  const cutoff = Date.now() - MAX_AGE_MS;
  for (const directory of userDirectories) {
    if (!directory.isDirectory()) continue;
    const userPath = path.join(root, directory.name);
    const files = await readdir(userPath, { withFileTypes: true });

    for (const file of files) {
      if (!file.isFile() || isUploadBeingProcessed(file.name)) continue;
      const filePath = path.join(userPath, file.name);
      try {
        const details = await stat(filePath);
        if (details.mtimeMs < cutoff) await unlink(filePath);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
}
