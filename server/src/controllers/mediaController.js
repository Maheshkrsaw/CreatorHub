import { getMediaToolchainStatus } from '../services/mediaToolchain.js';

export async function getToolchainStatus(req, res, next) {
  try {
    const status = await getMediaToolchainStatus();
    if (!status.ready) {
      return res.status(503).json({
        success: false,
        message: 'Media processing tools are not ready on this server.',
        data: status,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Media processing tools are ready.',
      data: status,
    });
  } catch (error) {
    next(error);
  }
}
