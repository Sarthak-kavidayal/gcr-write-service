import type { SearchPayload } from '../types/payloadTypes.js';

export const incrementalSearchPayload: SearchPayload = {
  context: {
    action: 'search',
    bap_id: 'dev-automation.ondc.org',
    bap_uri: 'https://7303b7007e3c.ngrok-free.app',
    domain: 'ONDC:RET10',
    city: 'std:080',
    country: 'IND',
    message_id: '',
    timestamp: new Date().toISOString(),
    transaction_id: '',
    core_version: '1.2.5',
    ttl: 'PT30S'
  },
  message: {
    "intent": {
      "payment": {
        "@ondc/org/buyer_app_finder_fee_type": "percent",
        "@ondc/org/buyer_app_finder_fee_amount": "3"
      },
      "tags": [
        {
          "code": "catalog_inc",
          "list": [
            {
              "code": "mode",
              "value": "start"
            }
          ]
        }
      ]
    }
  }
};

export const fullCatalogSearchPayload: SearchPayload = {
    context: {
      action: 'search',
      bap_id: 'dev-automation.ondc.org',
      bap_uri: 'https://7303b7007e3c.ngrok-free.app',
      domain: 'ONDC:RET10',
      city: 'std:080',
      country: 'IND',
      message_id: '',
      timestamp: new Date().toISOString(),
      transaction_id: '',
      core_version: '1.2.5',
      ttl: 'PT30S'
    },
    message: {
      intent: {
        payment: {
          '@ondc/org/buyer_app_finder_fee_type': 'percent',
          '@ondc/org/buyer_app_finder_fee_amount': '3'
        },
        tags: [
          {
            code: 'bap_terms',
            list: [
              {
                code: 'static_terms',
                value: ' https://github.com/ONDC-Official/NP-Static-Terms/buyerNP_BNP/0.9/tc.pdf'
              },
              {
                code: 'static_terms_new',
                value: 'https://github.com/ONDC-Official/NP-Static-Terms/buyerNP_BNP/1.0/tc.pdf'
              },
              {
                code: 'effective_date',
                value: '2025-12-06T05:16:19.296Z'
              }
            ]
          },
          {
            code: 'bap_features',
            list: [
              { code: '001', value: 'yes' },
              { code: '002', value: 'yes' }
            ]
          }
        ]
      }
    }
  };
  