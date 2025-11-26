import axios from 'axios';
import { createAuthorizationHeader } from 'ondc-crypto-sdk-nodejs';
import { config } from '../config/regestryGatewayConfig.js';
import { logger } from '../config/logger.js';

type RegistryEnvironment = 'PRE-PRODUCTION' | 'STAGING' | 'PROD' | undefined;

interface SubscriberDetails {
  subscriberId: string;
  ukId: string;
}

interface RegistryResponse {
  signing_public_key: string;
  [key: string]: unknown;
}

/**
 * Creates the ONDC authorization header using the SDK.
 */
export const createAuthHeader = async (payload: any = {}): Promise<string> => {
  logger.info('Creating authorization header', { payload });

  try {
    const header = await createAuthorizationHeader({
      body: JSON.stringify(payload),
      privateKey: process.env.SIGN_PRIVATE_KEY || '',
      subscriberId: process.env.SUBSCRIBER_ID || '',
      subscriberUniqueKeyId: process.env.UKID || ''
    });

    logger.info('Authorization header created successfully');
    return header;
  } catch (error) {
    const err = error as Error;
    logger.error('Error while creating Authorization Header', { error: err.message });
    throw new Error('Error while creating Authorization Header');
  }
};

/**
 * Extracts subscriber details (subscriberId, ukId) from the signature header.
 */
const fetchSubscriberDetails = (header = ''): SubscriberDetails | null => {
  logger.info('Fetching subscriber details from header');

  const keyIds = extractSignatureKeyId(header);

  if (keyIds.length === 0) {
    logger.error('Key ID not found in header');
    return null;
  }

  const [subscriberId, ukId] = keyIds[0].split('|');

  logger.info('Extracted subscriber details', { subscriberId, ukId });
  return subscriberId && ukId ? { subscriberId, ukId } : null;
};

/**
 * Extracts the keyId value(s) from a signature header string.
 */
const extractSignatureKeyId = (input = ''): string[] => {
  logger.info('Extracting signature key ID');

  const keyIdRegex = /keyId=\\"([^\\"]+)\\"/g;
  const matches: string[] = [];
  let match = keyIdRegex.exec(input);

  while (match) {
    matches.push(match[1]);
    match = keyIdRegex.exec(input);
  }

  logger.info('Extracted signature key IDs', { matches });
  return matches;
};

/**
 * Looks up public keys for the subscriber referenced in the header.
 */
export const getPublicKeys = async (header: string, payload?: any, env?: RegistryEnvironment): Promise<string> => {
  logger.info('Fetching public keys for subscriber');

  try {
    const details = fetchSubscriberDetails(header);
    const subscriberId = details?.subscriberId;
    const ukId = details?.ukId;

    if (!subscriberId || !ukId) {
      logger.error('Subscriber ID or UKID not found', { subscriberId, ukId });
      throw new Error('Subscriber ID or UKID not found');
    }

    const response = await performLookup(subscriberId, ukId, env, payload);
    logger.info('Fetched public keys successfully');
    return response.signing_public_key;
  } catch (error) {
    const err = error as Error;
    logger.error('Error while getting public keys', { error: err.message });
    throw new Error('Error while getting public keys');
  }
};

/**
 * Performs lookup against the ONDC registry to fetch subscriber information.
 */
const performLookup = async (
  subId: string,
  ukId: string,
  env?: RegistryEnvironment,
  payload?: any
): Promise<RegistryResponse> => {
  logger.info('Performing subscriber lookup', { subId, ukId, env });

  const baseUrl = env === 'PRE-PRODUCTION' ? config.registry.PREPROD : config.registry.STAGING;
  const url = `${baseUrl}lookup`;
  const data = {
    subscriber_id: subId,
    ukId
  };

  const authorization = await createAuthHeader(payload ?? data);

  try {
    logger.info('Calling registry lookup endpoint', { url });

    const response = await axios.post<RegistryResponse[]>(url, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorization
      }
    });

    return response.data[0];
  } catch (error) {
    const err = error as Error;
    logger.error('Error while performing lookup', { error: err.message });
    throw new Error('Error while performing lookup');
  }
};

export default {
  getPublicKeys,
  createAuthHeader
};

