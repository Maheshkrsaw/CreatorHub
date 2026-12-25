import { Router } from 'express';
import { getToolchainStatus } from '../controllers/mediaController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/toolchain-status', getToolchainStatus);

export default router;
