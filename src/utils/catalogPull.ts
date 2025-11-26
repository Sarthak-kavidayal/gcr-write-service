import { logger } from '../config/logger.js';
import { fullCatalogSearch, incrementalSearch } from '../services/protocolService.js';

const cities = ['std:080'];

/**
 * Full catalog pull function - runs every 75 seconds
 * This function calls the ProtocolService to perform full catalog search
 */
export const fullCatalogPull = async (): Promise<void> => {
  try {
    logger.info('Starting full catalog pull', {
      timestamp: new Date().toISOString(),
      type: 'full'
    });

    for (const city of cities) {
      await fullCatalogSearch(city as string);
    }

    logger.info('Full catalog pull completed successfully', {
      timestamp: new Date().toISOString(),
      type: 'full'
    });
  } catch (error) {
    const err = error as Error;
    logger.error('Error in full catalog pull', {
      error: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString(),
      type: 'full'
    });
  }
};

/**
 * Incremental catalog pull function - runs every 60 seconds
 * This function calls the ProtocolService to perform incremental search
 */
export const incrementalCatalogPull = async (): Promise<void> => {
  try {
    logger.info('Starting incremental catalog pull', {
      timestamp: new Date().toISOString(),
      type: 'incremental'
    });

    for (const city of cities) {
      await incrementalSearch(city as string);
    }

    logger.info('Incremental catalog pull completed successfully', {
      timestamp: new Date().toISOString(),
      type: 'incremental'
    });
  } catch (error) {
    const err = error as Error;
    logger.error('Error in incremental catalog pull', {
      error: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString(),
      type: 'incremental'
    });
  }
};

