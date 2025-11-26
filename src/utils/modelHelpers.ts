import { logger } from '../config/logger.js';

/**
 * Generate key from bpp_id and domain
 * @param bppId - BPP ID from the payload
 * @param domain - Domain from the payload
 * @returns Combined key string
 */
export const generateKey = (bppId: string, domain: string): string => {
  return `${bppId}_${domain}`;
};

/**
 * Extract bpp_id and domain from payload
 * @param payload - The complete payload object
 * @returns Object with bppId and domain, or null if not found
 */
export const extractBppIdAndDomain = (
  payload: Record<string, unknown>
): { bppId: string; domain: string } | null => {
  try {
    const context = payload.context as Record<string, unknown> | undefined;
    if (!context) {
      return null;
    }

    const bppId = context.bpp_id as string | undefined;
    const domain = context.domain as string | undefined;

    if (!bppId || !domain) {
      return null;
    }

    return { bppId, domain };
  } catch (error) {
    logger.error('Error extracting bpp_id and domain', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    return null;
  }
};

