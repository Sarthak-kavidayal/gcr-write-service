import e from "express";
import { logger } from "../config/logger.js";
export interface PayloadContext {
  bppId: string;
  domain: string;
  bapId?: string;
}

export const isTimestampGreater = (a: string, b: string): boolean => {
  return new Date(a).getTime() > new Date(b).getTime();
};

export const extractPayloadContext = (
  payload: Record<string, unknown>
): PayloadContext | null => {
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
    logger.error("Error extracting catalog context", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return null;
  }
};

export const isBuyerSpecific = (
  context: PayloadContext | null,
  subscriberId?: string
): boolean => {
  if (!context || !context.bapId || !subscriberId) {
    return false;
  }
  return context.bapId !== subscriberId;
};

export const flattenPayload = (payload: any) => {
  const cityCode = payload.context.city;
  const domain = payload.context.domain;
  const bap_id = payload.context.bap_id;
  const bpp_id = payload.context.bpp_id;
  const contextTimetamp = payload.context.timestamp;
  const bpp_uri = payload.context.bpp_uri;
  const context = payload.context

  return payload.message.catalog["bpp/providers"].map((provider: any) => {
    const message = {
      catalog: {
        "bpp/fulfillments": payload.message.catalog["bpp/fulfillments"],
        "bpp/descriptor": payload.message.catalog["bpp/descriptor"],
        ["bpp/providers"]: [provider],
      },
    };

    let maxLocationTimestamp: string | null = null;
    let maxItemTimestamp: string | null = null;

    provider.locations.forEach((location: any) => {
      if (!maxLocationTimestamp) {
        maxLocationTimestamp = location.time.timestamp;
      } else if (
        isTimestampGreater(location.time.timestamp, maxLocationTimestamp)
      ) {
        maxLocationTimestamp = location.time.timestamp;
      }
    });

    provider.items.forEach((item: any) => {
      if (!maxItemTimestamp) {
        maxItemTimestamp = item.time.timestamp;
      } else if (
        isTimestampGreater(item.time.timestamp, maxItemTimestamp)
      ) {
        maxItemTimestamp = item.time.timestamp;
      }
    });

    return {
      message,
      context,
      providerId: provider?.id || "",
      cityCode,
      domain,
      bap_id,
      bpp_id,
      bpp_uri,
      contextTimetamp,
      providerTimestamp: provider.time.timestamp,
      locationMaxTimestamp: maxLocationTimestamp,
      itemMaxTimestamp: maxItemTimestamp,
    };
  });
};
