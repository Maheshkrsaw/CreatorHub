import { Router } from 'express';
import {
  downloadMediaJob,
  getMediaJob,
  getMediaJobHistory,
  getToolchainStatus,
  startVideoCompression,
  startVideoResize,
  startVideoToMp3,
  startAudioEnhancement,
  uploadAudio,
  uploadVideo,
} from '../controllers/mediaController.js';
import { receiveVideoUpload } from '../middleware/uploadVideo.js';
import { receiveAudioUpload } from '../middleware/uploadAudio.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { optionalAuth } from '../middleware/optionalAuth.js';

const router = Router();

router.use(optionalAuth);
router.get('/toolchain-status', getToolchainStatus);
router.post('/uploads', receiveVideoUpload, uploadVideo);
router.post('/audio/uploads', receiveAudioUpload, uploadAudio);
router.post('/audio/enhance', startAudioEnhancement);
router.post('/compress', startVideoCompression);
router.post('/resize', startVideoResize);
router.post('/to-mp3', startVideoToMp3);
router.get('/jobs', requireAuth, getMediaJobHistory);
router.get('/jobs/:jobId', getMediaJob);
router.get('/jobs/:jobId/download', downloadMediaJob);

export default router;
