import mongoose from 'mongoose';

const mediaJobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
  ownerId: { type: String, required: true, index: true },
  guestId: { type: String, default: null, index: true },
  type: { type: String, enum: ['video_compression', 'video_resizing', 'video_to_mp3', 'audio_enhancement'], required: true },
  status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued', index: true },
  sourceUploadId: { type: String, required: true },
  originalName: { type: String, required: true },
  preset: { type: String, enum: ['balanced', 'smaller', 'portrait', 'square', 'landscape', 'mp3', 'clean_voice'], required: true },
  inputMetadata: {
    durationSeconds: Number,
    width: Number,
    height: Number,
    sizeBytes: Number,
    audioCodec: String,
    sampleRate: Number,
    channels: Number,
  },
  outputFilename: String,
  outputSizeBytes: Number,
  errorMessage: String,
  startedAt: Date,
  completedAt: Date,
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

const MediaJob = mongoose.model('MediaJob', mediaJobSchema);
export default MediaJob;
