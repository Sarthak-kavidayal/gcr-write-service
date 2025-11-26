export interface SearchContext {
  domain: string;
  action: string;
  core_version: string;
  bap_id: string;
  bap_uri: string;
  transaction_id: string;
  message_id: string;
  timestamp: string;
  city?: string;
  country?: string;
  ttl?: string;
}

export interface SearchPayload {
  context: SearchContext;
  message: Record<string, unknown>;
}

