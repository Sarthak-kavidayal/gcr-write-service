import express, { type Request, type Response } from 'express';
import { logger } from '../config/logger.js';

const router = express.Router();

router.get('/', (_req: Request, res: Response) => {
  logger.debug('Health check requested');
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'gcr-write-service'
  });
});

export default router;

