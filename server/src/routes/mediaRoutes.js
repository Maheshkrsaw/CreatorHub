import { Router } from 'express';
import {
  downloadMediaJob,
  getMediaJob,
  getToolchainStatus,
  startVideoCompression,
  startVideoResize,
  startVideoToMp3,
  startAudioEnhancement,
  startAudioTranscription,
  uploadAudio,
  uploadVideo,
} from '../controllers/mediaController.js';
import { receiveVideoUpload } from '../middleware/uploadVideo.js';
import { receiveAudioUpload } from '../middleware/uploadAudio.js';
import { receiveTranscriptionUpload } from '../middleware/uploadTranscription.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/toolchain-status', getToolchainStatus);
router.post('/uploads', receiveVideoUpload, uploadVideo);
router.post('/audio/uploads', receiveAudioUpload, uploadAudio);
router.post('/audio/enhance', startAudioEnhancement);
router.post('/audio/transcriptions/uploads', receiveTranscriptionUpload, uploadAudio);
router.post('/audio/transcriptions', startAudioTranscription);
router.post('/compress', startVideoCompression);
router.post('/resize', startVideoResize);
router.post('/to-mp3', startVideoToMp3);
router.get('/jobs/:jobId', getMediaJob);
router.get('/jobs/:jobId/download', downloadMediaJob);

export default router;
