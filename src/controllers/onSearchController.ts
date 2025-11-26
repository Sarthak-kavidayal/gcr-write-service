import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';
import { getMessageMetadata, type MessageMetadata } from '../services/messageStore.js';
import { rawGenericService } from '../services/db/rawDataService.js';
import {
  processedGenericFullService,
  processedGenericIncrementalService
} from '../services/db/processedDataService.js';
import { extractBppIdAndDomain, generateKey } from '../utils/modelHelpers.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      catalogType?: 'full' | 'incremental' | null;
      messageId?: string;
      messageMetadata?: MessageMetadata | null;
    }
  }
}

/**
 * Middleware to short-circuit validation and return ack
 */
export const validateRequest = (_req: Request, res: Response, next: NextFunction): void => {
  logger.debug('validateRequest middleware called');
  res.json({ status: 'ack' });
  next();
};

export const saveToRaw = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const payload = req.body as Record<string, unknown>;
  const extracted = extractBppIdAndDomain(payload);

  if (!extracted) {
    logger.warn('Cannot save payload to raw collection: bpp_id or domain missing');
    next();
    return;
  }

  const key = generateKey(extracted.bppId, extracted.domain);

  try {
    await rawGenericService.upsert(key, payload);
    logger.info('Saved payload to raw Generic collection', {
      key,
      bppId: extracted.bppId,
      domain: extracted.domain
    });
  } catch (error) {
    logger.error('Failed to save payload to raw collection', {
      key,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  next();
};

/**
 * Middleware to identify the type of catalog request
 * Sets req.catalogType based on message_id lookup
 */
export const identifyRequest = (req: Request, _res: Response, next: NextFunction): void => {
  const messageId: string | undefined = req.body?.context?.message_id;
  const requestBody = req.body;

  logger.info('on_search endpoint called - identifying request type', {
    messageId,
    body: requestBody
  });

  req.catalogType = null;
  req.messageId = messageId;
  req.messageMetadata = null;

  if (messageId) {
    const messageMetadata = getMessageMetadata(messageId);
    if (messageMetadata) {
      req.catalogType = messageMetadata.type;
      req.messageMetadata = messageMetadata;

      logger.info('Identified message type from store', {
        messageId,
        type: messageMetadata.type,
        transactionId: messageMetadata.transactionId
      });
    } else {
      logger.warn('Message ID not found in store', {
        messageId
      });
    }
  } else {
    logger.warn('No message_id found in request body');
  }

  next();
};

/**
 * Middleware to handle full catalog requests
 */
export const handleFullCatalog = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.catalogType !== 'full') {
    next();
    return;
  }

  const payload = req.body as Record<string, unknown>;
  const extracted = extractBppIdAndDomain(payload);

  if (!extracted) {
    logger.warn('Full catalog payload missing bpp_id or domain. Skipping processed storage.');
    next();
    return;
  }

  const key = generateKey(extracted.bppId, extracted.domain);

  processedGenericFullService
    .upsert(key, payload)
    .then(() =>
      logger.info('Processed generic full record updated', {
        key,
        bppId: extracted.bppId,
        domain: extracted.domain
      })
    )
    .catch((error) =>
      logger.error('Error updating processed generic full record', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );

  next();
};

/**
 * Middleware to handle incremental catalog requests
 */
export const handleIncrementalCatalog = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.catalogType !== 'incremental') {
    next();
    return;
  }

  const payload = req.body as Record<string, unknown>;
  const extracted = extractBppIdAndDomain(payload);

  if (!extracted) {
    logger.warn('Incremental payload missing bpp_id or domain. Skipping processed storage.');
    next();
    return;
  }

  const key = generateKey(extracted.bppId, extracted.domain);

  processedGenericIncrementalService
    .upsert(key, payload)
    .then(() =>
      logger.info('Processed generic incremental record updated', {
        key,
        bppId: extracted.bppId,
        domain: extracted.domain
      })
    )
    .catch((error) =>
      logger.error('Error updating processed generic incremental record', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );

  next();
};

/**
 * Fallback handler for unknown catalog types
 */
export const handleUnknownType = (req: Request, _res: Response, next: NextFunction): void => {
  logger.warn('Unknown or missing catalog type, sending default response', {
    messageId: req.messageId,
    catalogType: req.catalogType
  });

  next();
};

