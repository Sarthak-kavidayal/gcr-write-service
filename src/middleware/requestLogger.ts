import expressWinston from 'express-winston';
import type { Request, Response } from 'express';
import { logger } from '../config/logger.js';

export const requestLogger = expressWinston.logger({
  winstonInstance: logger,
  meta: true,
  msg: 'HTTP {{req.method}} {{req.url}}',
  expressFormat: true,
  colorize: process.env.NODE_ENV !== 'production',
  ignoreRoute: (_req: Request, _res: Response) => false
});

