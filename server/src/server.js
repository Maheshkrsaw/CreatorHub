import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';

async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.PORT, () => console.log(`CreatorHub API listening on http://localhost:${env.PORT}`));
  } catch (error) {
    console.error('Failed to start CreatorHub API:', error);
    process.exit(1);
  }
}
startServer();
