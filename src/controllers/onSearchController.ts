import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";
import {
  getTransactionMetadata,
  type TransactionMetadata,
} from "../services/messageStore.js";
import {
  rawBuyerSpecificService,
  rawGenericService,
} from "../services/db/rawDataService.js";
import {
  processedBuyerSpecificService,
  processedGenericFullService,
  processedGenericIncrementalService,
} from "../services/db/processedDataService.js";
import type {
  CollectionService,
  ProcessedCollectionCompondKey,
} from "../services/db/processedCollectionService.js";
import {
  extractPayloadContext,
  flattenPayload,
  isBuyerSpecific,
  isTimestampGreater,
} from "../utils/modelHelpers.js";
import axios from "axios";
import { mergeGenericAndBuyerSpecific } from "../utils/helper.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      catalogType?: "full" | "incremental" | null;
      transactionId?: string;
      transactionMetaData?: TransactionMetadata | null;
    }
  }
}

/**
 * Middleware to short-circuit validation and return ack
 */
export const validateRequest = (
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.debug("validateRequest middleware called");
  res.json({ status: "ack" });
  next();
};

const SUBSCRIBER_ID = process.env.SUBSCRIBER_ID ?? "";

const pickProcessedFullService = (
  context: ReturnType<typeof extractPayloadContext>
): CollectionService => {
  return isBuyerSpecific(context, SUBSCRIBER_ID)
    ? processedBuyerSpecificService
    : processedGenericFullService;
};

// const pickProcessedIncrementalService = (
//   context: ReturnType<typeof extractPayloadContext>
// ): CollectionService => {
//   return isBuyerSpecific(context, SUBSCRIBER_ID)
//     ? processedBuyerSpecificService
//     : processedGenericIncrementalService;
// };

export const saveToRaw = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const payload = req.body as Record<string, unknown>;
  const context = extractPayloadContext(payload);

  if (!context) {
    logger.warn("Cannot save payload to raw collection: missing context data");
    next();
    return;
  }

  const service = isBuyerSpecific(context, SUBSCRIBER_ID)
    ? rawBuyerSpecificService
    : rawGenericService;

  try {
    await service.append({ payload });
    logger.info("Saved payload to raw collection", {
      bppId: context.bppId,
      domain: context.domain,
      bapId: context.bapId,
      buyerSpecific: isBuyerSpecific(context, SUBSCRIBER_ID),
    });
  } catch (error) {
    logger.error("Failed to save payload to raw collection", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }

  next();
};

/**
 * Middleware to identify the type of catalog request
 * Sets req.catalogType based on message_id lookup
 */
export const identifyRequest = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const transactionId: string | undefined = req.body?.context?.transaction_id;
  const requestBody = req.body;

  logger.info("on_search endpoint called - identifying request type", {
    transactionId,
    body: requestBody,
  });

  req.catalogType = null;
  req.transactionId = transactionId;
  req.transactionMetaData = null;

  if (transactionId) {
    const transactionMetaData = getTransactionMetadata(transactionId);
    if (transactionMetaData) {
      req.catalogType = transactionMetaData.type;
      req.transactionMetaData = transactionMetaData;

      logger.info("Identified message type from store", {
        transactionId,
        type: transactionMetaData.type,
      });
    } else {
      logger.warn("Message ID not found in store", {
        transactionId,
      });
    }
  } else {
    logger.warn("No message_id found in request body");
  }

  next();
};

/**
 * Middleware to handle full catalog requests
 */
export const handleFullCatalog = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.catalogType !== "full") {
    next();
    return;
  }

  const payload = req.body as Record<string, unknown>;
  const extracted = extractPayloadContext(payload);

  if (!extracted) {
    logger.warn(
      "Full catalog payload missing bpp_id or domain. Skipping processed storage."
    );
    next();
    return;
  }
  const buyerSpecific: boolean = isBuyerSpecific(extracted, SUBSCRIBER_ID);
  const fullService = pickProcessedFullService(extracted);

  const flatPayloads = flattenPayload(payload);

  flatPayloads.forEach(async (flatPayload: any) => {
    const compoundKey = {
      providerId: flatPayload.providerId,
      cityCode: flatPayload.cityCode,
      domain: flatPayload.domain,
      bpp_id: flatPayload.bpp_id,
      bap_id: flatPayload.bap_id,
    };

    // if buyer specific merge with generic
    if (buyerSpecific) {
      const genericPayload = await processedGenericFullService.findByKey(compoundKey)

      if(genericPayload?.message) {
        flatPayload.message =  mergeGenericAndBuyerSpecific(flatPayload.message, genericPayload.message);
      }
    }

    fullService
      .upsert(compoundKey, flatPayload)
      .then(() => {
        logger.info("Processed full record updated", {
          ...extracted,
          buyerSpecific: buyerSpecific,
        });
        const notiyType = buyerSpecific ? "buyer-full" : "generic-full";
        notifyProjectionBuilder(notiyType, compoundKey);
      })
      .catch((error) =>
        logger.error("Error updating processed full record", {
          error: error instanceof Error ? error.message : "Unknown error",
        })
      );
  });

  next();
};

/**
 * Middleware to handle incremental catalog requests
 */
export const handleIncrementalCatalog = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.catalogType !== "incremental") {
    next();
    return;
  }

  const payload = req.body as Record<string, any>;
  const extracted = extractPayloadContext(payload);

  if (!extracted) {
    logger.warn(
      "Incremental payload missing bpp_id or domain. Skipping processed storage."
    );
    next();
    return;
  }

  const fullServiceForUpdate = pickProcessedFullService(extracted);

  const compoundKey: ProcessedCollectionCompondKey = {
    providerId: payload.message.catalog["bpp/providers"][0].id,
    cityCode: payload.context.city,
    domain: payload.context.domain,
    bpp_id: payload.context.bpp_id,
    bap_id: payload.context.bap_id,
  };

  const incrementUpdate = processedGenericIncrementalService.upsert(
    compoundKey,
    {
      ...compoundKey,
      contextTimestamp: payload.context.timestamp,
      message: payload.message,
      context: payload.context,
    }
  );

  const fullGenericUpdate = updateFullCatalogItemsIfNeeded(
    payload,
    compoundKey,
    fullServiceForUpdate
  );

  const promises = [incrementUpdate, fullGenericUpdate];
  const buyerSpecific = isBuyerSpecific(payload.context, SUBSCRIBER_ID);

  if (!buyerSpecific) {
    const fullBuyerSpcificcUpdate = updateFullCatalogItemsIfNeeded(
      payload,
      {
        providerId: payload.message.catalog["bpp/providers"][0].id,
        cityCode: payload.context.city,
        domain: payload.context.domain,
        bpp_id: payload.context.bpp_id,
      },
      processedBuyerSpecificService
    );

    promises.push(fullBuyerSpcificcUpdate);
  }

  notifyProjectionBuilder(
    buyerSpecific ? "buyer-inc" : "generic-inc",
    compoundKey
  );

  Promise.all(promises).finally(() => next());
};

/**
 * Fallback handler for unknown catalog types
 */
export const handleUnknownType = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  logger.warn("Unknown or missing catalog type, sending default response", {
    messageId: req.transactionId,
    catalogType: req.catalogType,
  });

  next();
};

type ProviderUpdate = {
  id: string;
  time?: Record<string, unknown>;
  items?: Record<string, unknown>[];
  locations?: Record<string, unknown>[];
  offers?: Record<string, unknown>[];
};

const extractProviders = (
  payload: Record<string, unknown>
): ProviderUpdate[] | null => {
  const message = payload.message as Record<string, unknown> | undefined;
  const catalog = message?.catalog as Record<string, unknown> | undefined;
  const providers = catalog?.["bpp/providers"] as ProviderUpdate[] | undefined;
  if (!Array.isArray(providers)) {
    return null;
  }
  return providers;
};

const updateFullCatalogItemsIfNeeded = async (
  payload: Record<string, any>,
  compoundKey: ProcessedCollectionCompondKey,
  fullService: CollectionService
): Promise<void> => {
  const providerUpdates = extractProviders(payload);
  if (!providerUpdates?.length) {
    return;
  }

  let toBeUpdatedProviderId = "";
  let toBeUpdatedProviderItems: Record<string, unknown>[] = [];
  let toBeUpdatedProviderLocations: Record<string, unknown>[] = [];
  let toBeUpdatedProviderOffers: Record<string, unknown>[] = [];
  let toBeUpdatedProviderTime: Record<string, unknown> = {};
  let typeOfUpdate:
    | "ITEMS_UPDATE"
    | "STORE_TIMINGS_UPDATE"
    | "PROVIDER_UPDATE"
    | "OFFERS_UPDATE"
    | null = null;

  providerUpdates.forEach((provider) => {
    toBeUpdatedProviderId = provider.id || "";

    if (provider?.time) {
      typeOfUpdate = "PROVIDER_UPDATE";
      toBeUpdatedProviderTime = provider.time;
    } else if (provider?.items && provider?.items?.length > 0) {
      typeOfUpdate = "ITEMS_UPDATE";
      toBeUpdatedProviderItems = provider.items;
    } else if (provider?.locations && provider?.locations?.length > 0) {
      typeOfUpdate = "STORE_TIMINGS_UPDATE";
      toBeUpdatedProviderLocations = provider.locations;
    } else if (provider?.offers && provider?.offers?.length > 0) {
      typeOfUpdate = "OFFERS_UPDATE";
      toBeUpdatedProviderOffers = provider.offers;
    }
  });

  try {
    const fullDoc = await fullService.findByKey(compoundKey);
    if (!fullDoc) {
      logger.warn(
        "Full catalog record not found while applying incremental items update",
        { compoundKey }
      );
      return;
    }

    const existingPayload: any = fullDoc;
    let newPayload = JSON.parse(JSON.stringify(existingPayload));
    let maxTimestampForIncCall = "";

    if (typeOfUpdate === "ITEMS_UPDATE") {
      payload.message.catalog["bpp/providers"].forEach((provider: any) => {
        if (provider.id === existingPayload.providerId) {
          provider.items.forEach((item: any) => {
            maxTimestampForIncCall = item.time.timestamp;
          });
        }
      });

      if (
        isTimestampGreater(
          existingPayload.itemMaxTimestamp,
          maxTimestampForIncCall
        )
      ) {
        logger.info(
          "Update request contains a timestamp older than the existing full catalog entry. Skipping document update."
        );
        return;
      }

      let newItems: Record<string, unknown>[] = [];
      existingPayload?.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            newItems = provider.items.map((old_item: any) => {
              if (
                toBeUpdatedProviderItems.find(
                  (new_item: any) => new_item.id === old_item.id
                )
              ) {
                old_item = toBeUpdatedProviderItems.find(
                  (new_item: any) => new_item.id === old_item.id
                );
              }
              return old_item;
            });

            const newOnes = toBeUpdatedProviderItems.filter(
              (new_item: any) =>
                !provider.items.some(
                  (old_item: any) => old_item.id === new_item.id
                )
            );

            newItems.push(...newOnes);
          }
        }
      );

      // update the newPayload with the newItems
      newPayload.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            provider.items = newItems;
          }
        }
      );
    } else if (typeOfUpdate === "STORE_TIMINGS_UPDATE") {
      payload.message.catalog["bpp/providers"].forEach((provider: any) => {
        if (provider.id === existingPayload.providerId) {
          provider.locations.forEach((location: any) => {
            maxTimestampForIncCall = location.time.timestamp;
          });
        }
      });

      if (
        isTimestampGreater(
          existingPayload.itemMaxTimestamp,
          maxTimestampForIncCall
        )
      ) {
        logger.info(
          "Update request contains a timestamp older than the existing full catalog entry. Skipping document update."
        );
        return;
      }

      newPayload?.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            provider.locations = (provider.locations ?? []).map(
              (location: any) => {
                const match = toBeUpdatedProviderLocations.find(
                  (newLocation: any) => newLocation.id === location.id
                );
                return match ? { ...location, ...match } : location;
              }
            );
          }
        }
      );
    } else if (typeOfUpdate === "PROVIDER_UPDATE") {
      payload.message.catalog["bpp/providers"].forEach((provider: any) => {
        if (provider.id === existingPayload.providerId) {
          maxTimestampForIncCall = provider.time.timestamp;
        }
      });

      if (
        isTimestampGreater(
          existingPayload.itemMaxTimestamp,
          maxTimestampForIncCall
        )
      ) {
        logger.info(
          "Update request contains a timestamp older than the existing full catalog entry. Skipping document update."
        );
        return;
      }

      newPayload?.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            provider.time = toBeUpdatedProviderTime;
          }
        }
      );
    } else if (typeOfUpdate === "OFFERS_UPDATE") {
      let newOffers: Record<string, unknown>[] = [];
      existingPayload?.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            if (!provider?.offers?.length) {
              provider.offers = [];
            }

            newOffers = provider.offers.map((old_offer: any) => {
              if (
                toBeUpdatedProviderOffers.find(
                  (new_offer: any) => new_offer.id === old_offer.id
                )
              ) {
                old_offer = toBeUpdatedProviderOffers.find(
                  (new_offer: any) => new_offer.id === old_offer.id
                );
              }

              return old_offer;
            });

            const newOnes = toBeUpdatedProviderOffers.filter(
              (new_offers: any) =>
                !provider.offers.some(
                  (old_offer: any) => old_offer.id === new_offers.id
                )
            );

            newOffers.push(...newOnes);
          }
        }
      );

      // update the newPayload with the newOffers
      newPayload.message?.catalog?.["bpp/providers"]?.forEach(
        (provider: any) => {
          if (provider.id === toBeUpdatedProviderId) {
            provider.offers = newOffers;
          }
        }
      );
    }

    await fullService.upsert(compoundKey, newPayload);
    logger.info("Full catalog payload updated with incremental items", {
      compoundKey,
    });
  } catch (error) {
    logger.error("Error updating full catalog with incremental items", {
      compoundKey,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const notifyProjectionBuilder = async (
  type: "generic-full" | "generic-inc" | "buyer-full" | "buyer-inc",
  compoundKey: ProcessedCollectionCompondKey
) => {
  try {
    await axios.post(`${process.env.PROJECTION_SERVICE}/pb/event`, {
      type,
      compoundKey,
    });

    logger.info("Projection service notified", { type, compoundKey });
  } catch (e) {
    logger.error("Error while notifying projection service", {
      error: e instanceof Error ? e.message : e,
      type,
      compoundKey,
    });
  }
};
