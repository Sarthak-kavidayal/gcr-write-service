import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../config/logger.js';
import { storeMessageId, type CatalogType } from './messageStore.js';
import { config } from '../config/regestryGatewayConfig.js';
import type { SearchContext, SearchPayload } from '../types/payloadTypes.js';
import { incrementalSearchPayload, fullCatalogSearchPayload } from '../payloads/index.js';
import { createAuthHeader } from '../utils/headerUtils.js';

const ENV = process.env.NODE_ENV || 'development';
let GATEWAY_URL = '';

type SearchResponse<T = unknown> = T;

const createPayload = (basePayload: SearchPayload, messageId: string): SearchPayload => ({
  ...basePayload,
  context: {
    ...basePayload.context,
    message_id: messageId,
    transaction_id: uuidv4(),
    timestamp: new Date().toISOString()
  }
});

const logAndStoreMessageId = (messageId: string, type: CatalogType, transactionId: string): void => {
  storeMessageId(messageId, type, transactionId);
};

const performSearch = async <T>(
  basePayload: SearchPayload,
  type: CatalogType
): Promise<SearchResponse<T>> => {
  
  if (ENV === 'development') {
    if(!basePayload.context.domain || !basePayload.context.core_version) {
      throw new Error('Domain or Version is required');
    }
    GATEWAY_URL = config.gateway.STAGING + basePayload.context.domain + '/' + basePayload.context.core_version + "/seller";
  } else {
    GATEWAY_URL = config.gateway.PROD;
  }
  const url = `${GATEWAY_URL}/search`;
  const messageId = uuidv4();
  const payload = createPayload(basePayload, messageId);

  logAndStoreMessageId(messageId, type, payload.context.transaction_id);

  logger.info(`Making ${type} catalog search API call`, {
    url,
    payload
  });

  const header = await createAuthHeader(payload);


  console.log("url:::::::::", url, process.env.GATEWAY_STAGING);
  try {
    const response = await axios.post<T>(url, payload, {
      headers: {
        Authorization: header,
      },
    });

    logger.info(`${type} catalog search API call successful`, {
      status: response.status,
      data: response.data,
      messageId
    });

    return response.data;
  } catch (error) {
    const err = error as { message?: string; stack?: string; response?: { data?: unknown; status?: number } };
    logger.error(`Error in ${type} catalog search API call`, {
      error: err.message,
      stack: err.stack,
      response: err.response?.data,
      status: err.response?.status
    });
    throw error;
  }
};

export const fullCatalogSearch = async (city: string): Promise<SearchResponse> => {
  const mergedPayload: SearchPayload = {
    ...fullCatalogSearchPayload,
    context: {
      ...fullCatalogSearchPayload.context,
     city: city
    }
  } as SearchPayload;

  return performSearch(mergedPayload, 'full');
};

export const incrementalSearch = async (city: string): Promise<SearchResponse> => {
  const mergedPayload: SearchPayload = {
    ...incrementalSearchPayload,
    context: {
      ...incrementalSearchPayload.context,
      city: city
    }
  } as SearchPayload;

  return performSearch(mergedPayload, 'incremental');
};

