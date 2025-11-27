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

  const saveIncremental = processedGenericIncrementalService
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

  const itemsUpdate = updateFullCatalogItemsIfNeeded(payload, key);

  void Promise.all([saveIncremental, itemsUpdate]).finally(() => next());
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

type ProviderUpdate = {
  id: string;
  time?: Record<string, unknown>;
  items?: Record<string, unknown>[];
  locations?: Record<string, unknown>[];
};

const extractProviders = (payload: Record<string, unknown>): ProviderUpdate[] | null => {
  const message = payload.message as Record<string, unknown> | undefined;
  const catalog = message?.catalog as Record<string, unknown> | undefined;
  const providers = catalog?.['bpp/providers'] as ProviderUpdate[] | undefined;
  if (!Array.isArray(providers)) {
    return null;
  }
  return providers;
};

const updateFullCatalogItemsIfNeeded = async (
  payload: Record<string, unknown>,
  key: string
): Promise<void> => {
  const providerUpdates = extractProviders(payload);
  if (!providerUpdates?.length) {
    return;
  }

  let toBeUpdatedProviderId = ""
  let toBeUpdatedProviderItems: Record<string, unknown>[] = []
  let toBeUpdatedProviderLocations: Record<string, unknown>[] = []
  let toBeUpdatedProviderTime: Record<string, unknown> = {}
  let typeOfUpdate : "ITEMS_UPDATE" | "STORE_TIMINGS_UPDATE" | "PROVIDER_UPDATE" | null = null


  providerUpdates.forEach(provider => {
    toBeUpdatedProviderId = provider.id || "";

    if(provider?.time) {
      typeOfUpdate = "PROVIDER_UPDATE";
      toBeUpdatedProviderTime = provider.time;
    } else if(provider?.items && provider?.items?.length > 0) {
      typeOfUpdate = "ITEMS_UPDATE";
      toBeUpdatedProviderItems = provider.items;
    } else if(provider?.locations && provider?.locations?.length > 0) {
      typeOfUpdate = "STORE_TIMINGS_UPDATE";
      toBeUpdatedProviderLocations = provider.locations;
    }

  })

  try {
    const fullDoc = await processedGenericFullService.findByKey(key);
    if (!fullDoc) {
      logger.warn('Full catalog record not found while applying incremental items update', { key });
      return;
    }

    const existingPayload = fullDoc.payload as Record<string, any>;
    let newPayload = JSON.parse(JSON.stringify(existingPayload));

    if(typeOfUpdate === "ITEMS_UPDATE") {
      let newItems: Record<string, unknown>[] = [];
      existingPayload.message?.catalog?.['bpp/providers']?.forEach((provider: any) => {
        if(provider.id === toBeUpdatedProviderId) {
             newItems = provider.items.map((old_item: any) => {
              if(toBeUpdatedProviderItems.find((new_item: any) => new_item.id === old_item.id)) {
                old_item = toBeUpdatedProviderItems.find((new_item: any) => new_item.id === old_item.id);
              }
              return old_item;
            });

        }
      });

      // update the newPayload with the newItems
      newPayload.message?.catalog?.['bpp/providers']?.forEach((provider: any) => {
        if(provider.id === toBeUpdatedProviderId) {
          provider.items = newItems;
        }
      });
      
    } else if(typeOfUpdate === "STORE_TIMINGS_UPDATE") {
      newPayload?.message?.catalog?.['bpp/providers']?.forEach((provider: any) => {
        if(provider.id === toBeUpdatedProviderId) {
         provider.locations.forEach((location: any) => {
            toBeUpdatedProviderLocations.forEach((new_location: any) => {
              if(location.id === new_location.id) {
                location.time = new_location.time;
              }
            });
         });
        }
      });
    } else if(typeOfUpdate === "PROVIDER_UPDATE") {
      newPayload?.message?.catalog?.['bpp/providers']?.forEach((provider: any) => {
        if(provider.id === toBeUpdatedProviderId) {
          provider.time = toBeUpdatedProviderTime;
        }
      });
    }
   
    await processedGenericFullService.upsert(key, newPayload);
    logger.info('Full catalog payload updated with incremental items', { key });
  } catch (error) {
    logger.error('Error updating full catalog with incremental items', {
      key,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

