import { logger } from '../config/logger.js';

export type CatalogType = 'full' | 'incremental';

export interface MessageMetadata {
  type: CatalogType;
  transactionId: string;
  timestamp: Date;
  createdAt: number;
}

// In-memory store for message IDs
const messageStore = new Map<string, MessageMetadata>();

// Cleanup old entries after 1 hour
const MESSAGE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds

/**
 * Store a message_id with metadata
 */
export const storeMessageId = (messageId: string, type: CatalogType, transactionId: string): void => {
  messageStore.set(messageId, {
    type,
    transactionId,
    timestamp: new Date(),
    createdAt: Date.now()
  });

  logger.info('Message ID stored', {
    messageId,
    type,
    transactionId
  });

  // Cleanup old entries periodically
  cleanupOldEntries();
};

/**
 * Retrieve message metadata by message_id
 */
export const getMessageMetadata = (messageId: string): MessageMetadata | null => {
  const metadata = messageStore.get(messageId);

  if (metadata) {
    logger.debug('Message ID found', {
      messageId,
      metadata
    });
    return metadata;
  }

  logger.warn('Message ID not found', {
    messageId
  });
  return null;
};

/**
 * Check if message_id exists and return its type
 */
export const getMessageType = (messageId: string): CatalogType | null => {
  const metadata = getMessageMetadata(messageId);
  return metadata ? metadata.type : null;
};

/**
 * Remove a message_id from store
 */
export const removeMessageId = (messageId: string): boolean => {
  const deleted = messageStore.delete(messageId);
  if (deleted) {
    logger.info('Message ID removed', { messageId });
  }
  return deleted;
};

/**
 * Cleanup old entries that are older than TTL
 */
const cleanupOldEntries = (): void => {
  const now = Date.now();
  let cleanedCount = 0;

  for (const [messageId, metadata] of messageStore.entries()) {
    if (now - metadata.createdAt > MESSAGE_TTL) {
      messageStore.delete(messageId);
      cleanedCount++;
    }
  }

  if (cleanedCount > 0) {
    logger.info('Cleaned up old message IDs', { cleanedCount });
  }
};

/**
 * Get all stored message IDs (for debugging)
 */
export const getAllMessages = (): Array<{ messageId: string } & MessageMetadata> => {
  return Array.from(messageStore.entries()).map(([messageId, metadata]) => ({
    messageId,
    ...metadata
  }));
};

export interface MessageStoreStats {
  totalMessages: number;
  fullCatalog: number;
  incremental: number;
}

/**
 * Get store statistics
 */
export const getStoreStats = (): MessageStoreStats => {
  const values = Array.from(messageStore.values());
  return {
    totalMessages: messageStore.size,
    fullCatalog: values.filter((m) => m.type === 'full').length,
    incremental: values.filter((m) => m.type === 'incremental').length
  };
};

