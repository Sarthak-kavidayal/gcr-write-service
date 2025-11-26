import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';

type AppError = Error & {
  statusCode?: number;
  status?: number;
};

export const errorHandler = (err: AppError, req: Request, res: Response, _next: NextFunction): void => {
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    body: req.body
  });

  if (res.headersSent) {
    return;
  }

  const statusCode = err.statusCode || err.status || 500;

  res.status(statusCode).json({
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

