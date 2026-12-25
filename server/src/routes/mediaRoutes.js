import { Router } from 'express';
import { getToolchainStatus, uploadVideo } from '../controllers/mediaController.js';
import { receiveVideoUpload } from '../middleware/uploadVideo.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/toolchain-status', getToolchainStatus);
router.post('/uploads', receiveVideoUpload, uploadVideo);

export default router;
