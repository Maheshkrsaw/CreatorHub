import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import MediaJob from '../models/MediaJob.js';
import { env } from '../config/env.js';
import { getTempUploadRoot } from '../middleware/uploadVideo.js';
import { inspectAudioFile } from './audioInspection.js';

const MAX_CONCURRENT_TRANSCRIPTIONS = 2;
const activeUploads = new Set();

function getUserDirectory(userId) {
  return path.join(getTempUploadRoot(), String(userId));
}

function safeErrorMessage(status, providerMessage) {
  if (status === 401 || status === 403) return 'The transcription API key is invalid or does not have access. Check OPENAI_API_KEY.';
  if (status === 429) return 'The transcription provider rate limit or billing limit was reached. Check your API usage and billing.';
  if (status === 413) return 'This audio file is too large for the transcription provider. Use a smaller file (maximum 25 MB).';
  if (status >= 500) return 'The transcription provider is temporarily unavailable. Please try again.';
  return providerMessage || 'Transcription failed. Please try another audio file.';
}

async function processTranscription(job, inputPath, language, prompt) {
  try {
    const fileBuffer = await readFile(inputPath);
    const form = new FormData();
    const extension = path.extname(job.originalName).toLowerCase();
    const mimeType = ({ '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.mp4': 'audio/mp4', '.mpeg': 'audio/mpeg', '.mpga': 'audio/mpeg', '.ogg': 'audio/ogg', '.flac': 'audio/flac', '.webm': 'audio/webm' })[extension] || 'application/octet-stream';
    form.append('file', new Blob([fileBuffer], { type: mimeType }), job.originalName);
    form.append('model', 'gpt-transcribe');
    form.append('response_format', 'json');
    if (language && language !== 'auto') form.append('languages[]', language);
    if (prompt) form.append('prompt', prompt);

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(10 * 60 * 1000),
    });

    if (!response.ok) {
      let providerMessage = '';
      try {
        const body = await response.json();
        providerMessage = body.error?.message || '';
      } catch {}
      throw Object.assign(new Error(safeErrorMessage(response.status, providerMessage)), { statusCode: response.status });
    }

    const result = await response.json();
    const transcript = typeof result.text === 'string' ? result.text.trim() : '';
    if (!transcript) throw new Error('No speech could be transcribed from this audio. Try a clearer recording.');

    await MediaJob.updateOne(
      { _id: job._id },
      { $set: { status: 'completed', transcript, detectedLanguage: result.languages?.[0]?.code || null, completedAt: new Date(), errorMessage: null } },
    );
  } catch (error) {
    const message = error.name === 'TimeoutError'
      ? 'Transcription took too long. Try a shorter audio file.'
      : error.message || 'Transcription failed. Please try again.';
    await MediaJob.updateOne(
      { _id: job._id },
      { $set: { status: 'failed', errorMessage: message.slice(0, 300) } },
    ).catch(() => {});
  } finally {
    activeUploads.delete(job.sourceUploadId);
  }
}

export async function createAudioTranscriptionJob({ userId, uploadId, originalName, language, prompt }) {
  if (!env.OPENAI_API_KEY) {
    const error = new Error('Audio to Text needs an OpenAI API key. Add OPENAI_API_KEY to server/.env and restart the server.');
    error.statusCode = 503;
    throw error;
  }
  if (typeof uploadId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(flac|mp3|mp4|mpeg|mpga|m4a|ogg|wav|webm)$/i.test(uploadId)) {
    const error = new Error('The uploaded audio reference is invalid. Upload the file again.');
    error.statusCode = 400;
    throw error;
  }
  if (activeUploads.size >= MAX_CONCURRENT_TRANSCRIPTIONS) {
    const error = new Error('The transcription service is busy. Please try again shortly.');
    error.statusCode = 429;
    throw error;
  }
  if (activeUploads.has(uploadId)) {
    const error = new Error('This audio upload is already being transcribed.');
    error.statusCode = 409;
    throw error;
  }

  const inputPath = path.join(getUserDirectory(userId), uploadId);
  let details;
  try {
    details = await stat(inputPath);
    if (!details.isFile() || details.size === 0 || details.size > 25 * 1024 * 1024) throw new Error('invalid');
  } catch {
    const error = new Error('The uploaded audio was not found, is empty, or exceeds 25 MB. Upload it again.');
    error.statusCode = 400;
    throw error;
  }

  const metadata = await inspectAudioFile(inputPath);
  activeUploads.add(uploadId);
  try {
    const job = await MediaJob.create({
      user: userId,
      type: 'audio_transcription',
      sourceUploadId: uploadId,
      originalName: path.basename(originalName || 'audio'),
      preset: 'transcribe',
      inputMetadata: { durationSeconds: metadata.durationSeconds, sizeBytes: details.size, audioCodec: metadata.audioCodec, sampleRate: metadata.sampleRate, channels: metadata.channels },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'processing',
      startedAt: new Date(),
    });
    void processTranscription(job, inputPath, language, prompt);
    return job;
  } catch (error) {
    activeUploads.delete(uploadId);
    throw error;
  }
}
