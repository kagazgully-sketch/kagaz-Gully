import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

const PORT = Number(process.env.PORT) || 5000;
let server;

async function startServer() {
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_API_KEY) {
    console.error('[Security] ADMIN_API_KEY must be set in production.');
    process.exit(1);
  }

  configureCloudinary();
  await connectDB();

  server = app.listen(PORT, () => {
    console.log(`[Server] Kagaz Gully backend running on http://localhost:${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`[Server] ${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Rejection:', reason);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('[Process] Uncaught Exception:', error);
  process.exit(1);
});

startServer();
