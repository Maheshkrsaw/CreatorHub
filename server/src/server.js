import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { cleanupExpiredUploads } from './services/tempUploadCleanup.js';
import { markInterruptedJobs } from './services/videoCompression.js';

async function startServer() {
  try {
    const databaseConnected = await connectDatabase();
    if (databaseConnected) {
      await markInterruptedJobs();
    }
    await cleanupExpiredUploads().catch((error) => {
      console.error('Initial temporary upload cleanup failed:', error.message);
    });
    const cleanupTimer = setInterval(() => {
      cleanupExpiredUploads().catch((error) => {
        console.error('Temporary upload cleanup failed:', error.message);
      });
    }, 6 * 60 * 60 * 1000);
    cleanupTimer.unref();
    app.listen(env.PORT, () => console.log(`CreatorHub API listening on http://localhost:${env.PORT}`));
  } catch (error) {
    console.error('Failed to start CreatorHub API:', error);
    process.exit(1);
  }
}
startServer();
