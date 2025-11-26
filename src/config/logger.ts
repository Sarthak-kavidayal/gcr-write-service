import winston from 'winston';
import type { TransformableInfo } from 'logform';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logLevel = process.env.LOG_LEVEL || 'info';
const nodeEnv = process.env.NODE_ENV || 'development';

// Create logs directory if it doesn't exist
const logsDir = join(__dirname, '../../logs');
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }: TransformableInfo) => {
    let msg = `${timestamp as string} [${level}]: ${String(message)}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create transports
const transports: winston.transport[] = [
  new winston.transports.Console({
    format: nodeEnv === 'production' ? logFormat : consoleFormat,
    level: logLevel
  }),
  new winston.transports.File({
    filename: join(logsDir, 'error.log'),
    level: 'error',
    format: logFormat,
    maxsize: 5 * 1024 * 1024, // 5MB
    maxFiles: 5
  }),
  new winston.transports.File({
    filename: join(logsDir, 'combined.log'),
    format: logFormat,
    maxsize: 5 * 1024 * 1024, // 5MB
    maxFiles: 5
  })
];

// Create logger instance
export const logger = winston.createLogger({
  level: logLevel,
  format: logFormat,
  defaultMeta: { service: 'gcr-write-service' },
  transports,
  exitOnError: false
});

export type Logger = typeof logger;

