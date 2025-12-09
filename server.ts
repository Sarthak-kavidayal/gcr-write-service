import './src/loadEnv.js';
import cron, { type ScheduledTask } from 'node-cron';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { logger } from './src/config/logger.js';
import { connectDatabase, disconnectDatabase } from './src/config/database.js';
import { requestLogger } from './src/middleware/requestLogger.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import healthRoutes from './src/routes/health.js';
import onSearchRoutes from './src/routes/onSearch.js';
import { fullCatalogPull, incrementalCatalogPull } from './src/utils/catalogPull.js';

interface CronJobMap {
  fullCatalog: ScheduledTask;
  incrementalCatalog: ScheduledTask;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Locals {
      cronJobs?: CronJobMap;
    }
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// CORS configuration
app.use(
  cors({
    origin: '*',
    credentials: true
  })
);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use(requestLogger);

// Health check route
app.use('/health', healthRoutes);

// on_search route
app.use('/on_search', onSearchRoutes);

app.get("/full",  (_req: Request, res: Response) => {
    fullCatalogPull()
    res.json({
      message: 'Full catalog pull executed!',
    });
})

app.get("/inc", (_req: Request, res: Response) => {
  incrementalCatalogPull()
  res.json({
    message: 'Incremental catalog pull executed!',
  });
});

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'GCR Write Service API',
    version: '1.0.0',
    status: 'running'
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const server = app.listen(PORT, async () => {
  logger.info(`Server running on port ${PORT}`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development'
  });

  // Connect to MongoDB
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Failed to connect to MongoDB, continuing without database', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Start catalog pull cron jobs
  logger.info('Starting catalog pull cron jobs', {
    fullCatalogPullSchedule: 'Every 75 seconds (*/75 * * * * *)',
    incrementalCatalogPullSchedule: 'Every 60 seconds (*/60 * * * * *)'
  });


  // // Full catalog pull - runs every 75 seconds
  // const fullCatalogCron = cron.schedule('*/75 * * * * *', () => {
  //   void fullCatalogPull();
  // }, {
  //   timezone: 'UTC'
  // });

  // // Incremental catalog pull - runs every 60 seconds
  // const incrementalCatalogCron = cron.schedule('*/60 * * * * *', () => {
  //   void incrementalCatalogPull();
  // }, {
  //   timezone: 'UTC'
  // });

  // Store cron jobs for cleanup
  // app.locals.cronJobs = {
  //   fullCatalog: fullCatalogCron,
  //   incrementalCatalog: incrementalCatalogCron
  // };

  // Run initial pulls
  // void fullCatalogPull();
  // void incrementalCatalogPull();
});

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutdown signal received, stopping services');

  // Stop cron jobs
  const cronJobs = app.locals.cronJobs;
  if (cronJobs) {
    cronJobs.fullCatalog.stop();
    cronJobs.incrementalCatalog.stop();
    logger.info('Cron jobs stopped');
  }

  // Disconnect from MongoDB
  try {
    await disconnectDatabase();
  } catch (error) {
    logger.error('Error disconnecting from MongoDB', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  server.close(() => {
    process.exit(0);
  });
};

const shutdownHandler = (signal: NodeJS.Signals) => {
  logger.info(`${signal} received, shutting down gracefully`);
  void gracefulShutdown();
};

process.on('SIGTERM', shutdownHandler);
process.on('SIGINT', shutdownHandler);

// Handle unexpected errors
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  void gracefulShutdown();
});

process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled rejection', { reason });
  void gracefulShutdown();
});

