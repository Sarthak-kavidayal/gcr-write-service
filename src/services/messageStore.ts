import NodeCache from "node-cache";
import { logger } from "../config/logger.js";

export type CatalogType = "full" | "incremental";

export interface TransactionMetadata {
  type: CatalogType;
  transactionId: string;
  timestamp: Date;
  createdAt: number;
}

// Create a cache with TTL if needed (0 = no TTL)
const transactionCache = new NodeCache({
  stdTTL: 0,             // keep forever unless manually deleted
  checkperiod: 120       // cleanup interval (seconds)
});

/**
 * Store a transactionId with metadata
 */
export const storeTransactionId = (
  transactionId: string,
  type: CatalogType
): void => {
  const metadata: TransactionMetadata = {
    type,
    transactionId,
    timestamp: new Date(),
    createdAt: Date.now()
  };

  const TTL = {
    full: 3600,          // 1 hour
    incremental: 600     // 10 minutes
  };
  
  transactionCache.set(transactionId, metadata, TTL[type]);

  logger.info("Transaction ID stored", {
    transactionId,
    type
  });
};

/**
 * Retrieve transaction metadata by transactionId
 */
export const getTransactionMetadata = (
  transactionId: string
): TransactionMetadata | null => {
  const metadata = transactionCache.get<TransactionMetadata>(transactionId);

  if (metadata) {
    logger.debug("Transaction ID found", {
      transactionId,
      metadata
    });
    return metadata;
  }

  logger.warn("Transaction ID not found", {
    transactionId
  });

  return null;
};

/**
 * Optionally: delete a transactionId (cleanup)
 */
export const removeTransactionId = (transactionId: string): void => {
  transactionCache.del(transactionId);

  logger.info("Transaction ID removed", { transactionId });
};
