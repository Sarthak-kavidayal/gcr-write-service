import { logger } from '../config/logger.js';

/**
 * Generate key from bpp_id and domain
 * @param bppId - BPP ID from the payload
 * @param domain - Domain from the payload
 * @returns Combined key string
 */
export interface PayloadContext {
  bppId: string;
  domain: string;
  bapId?: string;
}

export const generateKey = ({ bppId, domain, bapId }: PayloadContext): string => {
  const normalizedBapId = bapId ? `_${bapId}` : '';
  return `${bppId}_${domain}${normalizedBapId}`;
};

export const extractPayloadContext = (payload: Record<string, unknown>): PayloadContext | null => {
  try {
    const context = payload.context as Record<string, unknown> | undefined;
    if (!context) {
      return null;
    }

    const bppId = context.bpp_id as string | undefined;
    const domain = context.domain as string | undefined;
    const bapId = context.bap_id as string | undefined;

    if (!bppId || !domain) {
      return null;
    }

    return { bppId, domain, bapId };
  } catch (error) {
    logger.error('Error extracting catalog context', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    return null;
  }
};

export const isBuyerSpecific = (context: PayloadContext | null, subscriberId?: string): boolean => {
  if (!context || !context.bapId || !subscriberId) {
    return false;
  }
  return context.bapId !== subscriberId;
};

