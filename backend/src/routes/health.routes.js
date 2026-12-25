import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    service: 'kagaz-gully-backend',
    status: 'ok',
    database: isConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

export default router;
