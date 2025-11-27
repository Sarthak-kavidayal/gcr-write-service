import './src/loadEnv.js';
import express, { type Request, type Response } from 'express';
import axios from 'axios';

const app = express();
const PORT = Number(process.env.TEST_SERVER_PORT) || 3001;
const READ_SERVICE_URL = process.env.READ_SERVICE_URL || 'http://localhost:3000';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

type SearchPayload = {
  context: any;
  message: any;
};

// Static payload 1 for full catalog search
const payload1: SearchPayload = {
  context: {
    domain: 'ONDC:RET10',
    action: 'on_search',
    core_version: '2.0.1',
    bap_id: 'buyer-app-1.com',
    bap_uri: 'https://buyer-app-1.com',
    bpp_id: 'seller-app-1.com',
    bpp_uri: 'https://seller-app-1.com',
    transaction_id: 'full-catalog-search',
    message_id: 'full-catalog-search-msg',
    timestamp: new Date().toISOString()
  },
  message: {
    "catalog": {
      "bpp/fulfillments": [
        {
          "id": "ful-001",
          "type": "Delivery"
        },
        {
          "id": "ful-002",
          "type": "Self-Pickup"
        }
      ],
      "bpp/descriptor": {
        "name": "Automation BPP 1",
        "symbol": "https://example.com/logo1.png",
        "short_desc": "This is Automation BPP 1",
        "long_desc": "This BPP is used for automation testing purposes 1",
        "images": [
          "https://example.com/image1.png"
        ],
        "tags": [
          {
            "code": "bpp_terms",
            "list": [
              {
                "code": "np_type",
                "value": "MSN"
              }
            ]
          }
        ]
      },
      "bpp/providers": [
        {
          "id": "NSUyMzUlMjM1",
          "time": {
            "label": "enable",
            "timestamp": "2025-11-26T14:22:44.789Z"
          },
          "rating": "1",
          "ttl": "P1D",
          "descriptor": {
            "name": "Mock Store 0",
            "symbol": "https://example.com/store-logo_0.png",
            "short_desc": "This is Mock Store number 0",
            "long_desc": "This store is used for automation testing purposes. Store number: 0",
            "images": [
              "https://example.com/store-image_0.png"
            ]
          },
          "fulfillments": [
            {
              "id": "ful-001",
              "type": "Delivery",
              "contact": {
                "phone": "0094663700",
                "email": "mockstore0@example.com"
              }
            },
            {
              "id": "ful-002",
              "type": "Self-Pickup",
              "contact": {
                "phone": "0094663900",
                "email": "mockstore0@example.com"
              }
            }
          ],
          "locations": [
            {
              "id": "loc-155",
              "time": {
                "label": "enable",
                "timestamp": "2025-11-26T14:22:44.789Z",
                "days": "1,2,3,4,5,6,7",
                "schedule": {
                  "holidays": []
                },
                "range": {
                  "start": "0000",
                  "end": "2359"
                }
              },
              "gps": "10.129076,27.825803",
              "address": {
                "street": "1 & 2,AMAR JYOTI CHS.BLDG.,OPP.NAND KRIPA HALL",
                "locality": "ANDHERI FOUR BUNGLOW AMAR JYOTI CHS",
                "city": "mock-seller-city",
                "state": "mock-state",
                "area_code": "160043"
              },
              "circle": {
                "gps": "10.129076,27.825803",
                "radius": {
                  "unit": "km",
                  "value": "3"
                }
              }
            }
          ],
          "items": [
            {
              "id": "item-148",
              "descriptor": {
                "name": "Mock Item 0:0",
                "short_desc": "This is Mock Item 0 from Store 0",
                "code": "1:978020137148",
                "long_desc": "This item is used for automation testing purposes. Item number: 0 from Store 0",
                "images": [
                  "https://example.com/item-image_0_0.png"
                ],
                "symbol": "https://example.com/item-logo_0.png"
              },
              "price": {
                "currency": "INR",
                "value": "148.00",
                "maximum_value": "148.00"
              },
              "quantity": {
                "unitized": {
                  "measure": {
                    "unit": "kilogram",
                    "value": "4"
                  }
                },
                "available": {
                  "count": "99"
                },
                "maximum": {
                  "count": "99"
                }
              },
              "category_id": "Fruits and Vegetables",
              "rating": "1",
              "fulfillment_id": "ful-001",
              "location_id": "loc-155",
              "@ondc/org/returnable": false,
              "@ondc/org/cancellable": false,
              "@ondc/org/return_window": "P1D",
              "@ondc/org/seller_pickup_return": false,
              "@ondc/org/time_to_ship": "PT5M",
              "@ondc/org/available_on_cod": true,
              "@ondc/org/contact_details_consumer_care": "Ramesh,ramesh@abc.com,18004254444",
              "time": {
                "label": "enable",
                "timestamp": "2025-11-26T14:22:44.789Z"
              },
              "tags": [
                {
                  "code": "origin",
                  "list": [
                    {
                      "code": "country",
                      "value": "IND"
                    }
                  ]
                },
                {
                  "code": "timing",
                  "list": [
                    {
                      "code": "day_from",
                      "value": "1"
                    },
                    {
                      "code": "day_to",
                      "value": "7"
                    },
                    {
                      "code": "time_from",
                      "value": "0000"
                    },
                    {
                      "code": "time_to",
                      "value": "2359"
                    }
                  ]
                }
              ]
            },
            {
              "id": "item-149",
              "descriptor": {
                "name": "Mock Item 0:1",
                "short_desc": "This is Mock Item 1 from Store 0",
                "code": "1:978020137149",
                "long_desc": "This item is used for automation testing purposes. Item number: 1 from Store 0",
                "images": [
                  "https://example.com/item-image_0_1.png"
                ],
                "symbol": "https://example.com/item-logo_0.png"
              },
              "price": {
                "currency": "INR",
                "value": "149.00",
                "maximum_value": "149.00"
              },
              "quantity": {
                "unitized": {
                  "measure": {
                    "unit": "kilogram",
                    "value": "5"
                  }
                },
                "available": {
                  "count": "99"
                },
                "maximum": {
                  "count": "99"
                }
              },
              "category_id": "Fruits and Vegetables",
              "rating": "1",
              "fulfillment_id": "ful-001",
              "location_id": "loc-155",
              "@ondc/org/returnable": false,
              "@ondc/org/cancellable": false,
              "@ondc/org/return_window": "P1D",
              "@ondc/org/seller_pickup_return": false,
              "@ondc/org/time_to_ship": "PT5M",
              "@ondc/org/available_on_cod": true,
              "@ondc/org/contact_details_consumer_care": "Ramesh,ramesh@abc.com,18004254444",
              "time": {
                "label": "enable",
                "timestamp": "2025-11-26T14:22:44.789Z"
              },
              "tags": [
                {
                  "code": "origin",
                  "list": [
                    {
                      "code": "country",
                      "value": "IND"
                    }
                  ]
                },
                {
                  "code": "timing",
                  "list": [
                    {
                      "code": "day_from",
                      "value": "1"
                    },
                    {
                      "code": "day_to",
                      "value": "7"
                    },
                    {
                      "code": "time_from",
                      "value": "0000"
                    },
                    {
                      "code": "time_to",
                      "value": "2359"
                    }
                  ]
                }
              ]
            },
            {
              "id": "item-150",
              "descriptor": {
                "name": "Mock Item 0:2",
                "short_desc": "This is Mock Item 2 from Store 0",
                "code": "1:978020137150",
                "long_desc": "This item is used for automation testing purposes. Item number: 2 from Store 0",
                "images": [
                  "https://example.com/item-image_0_2.png"
                ],
                "symbol": "https://example.com/item-logo_0.png"
              },
              "price": {
                "currency": "INR",
                "value": "150.00",
                "maximum_value": "150.00"
              },
              "quantity": {
                "unitized": {
                  "measure": {
                    "unit": "kilogram",
                    "value": "5"
                  }
                },
                "available": {
                  "count": "99"
                },
                "maximum": {
                  "count": "99"
                }
              },
              "category_id": "Fruits and Vegetables",
              "rating": "1",
              "fulfillment_id": "ful-001",
              "location_id": "loc-155",
              "@ondc/org/returnable": false,
              "@ondc/org/cancellable": false,
              "@ondc/org/return_window": "P1D",
              "@ondc/org/seller_pickup_return": false,
              "@ondc/org/time_to_ship": "PT5M",
              "@ondc/org/available_on_cod": true,
              "@ondc/org/contact_details_consumer_care": "Ramesh,ramesh@abc.com,18004254444",
              "time": {
                "label": "enable",
                "timestamp": "2025-11-26T14:22:44.789Z"
              },
              "tags": [
                {
                  "code": "origin",
                  "list": [
                    {
                      "code": "country",
                      "value": "IND"
                    }
                  ]
                },
                {
                  "code": "timing",
                  "list": [
                    {
                      "code": "day_from",
                      "value": "1"
                    },
                    {
                      "code": "day_to",
                      "value": "7"
                    },
                    {
                      "code": "time_from",
                      "value": "0000"
                    },
                    {
                      "code": "time_to",
                      "value": "2359"
                    }
                  ]
                }
              ]
            }
          ],
          "tags": [
            {
              "code": "timing",
              "list": [
                {
                  "code": "type",
                  "value": "All"
                },
                {
                  "code": "location",
                  "value": "loc-155"
                },
                {
                  "code": "day_from",
                  "value": "1"
                },
                {
                  "code": "day_to",
                  "value": "7"
                },
                {
                  "code": "time_from",
                  "value": "0000"
                },
                {
                  "code": "time_to",
                  "value": "2359"
                }
              ]
            },
            {
              "code": "serviceability",
              "list": [
                {
                  "code": "location",
                  "value": "loc-155"
                },
                {
                  "code": "category",
                  "value": "Fruits and Vegetables"
                },
                {
                  "code": "type",
                  "value": "10"
                },
                {
                  "code": "val",
                  "value": "3"
                },
                {
                  "code": "unit",
                  "value": "km"
                }
              ]
            }
          ]
        }
      ]
    }
  }
};

// Static payload 2 for incremental search
const inc_itemChange: SearchPayload = {
  "context":
  {
    "domain":"ONDC:RET10",
    "action":"on_search",
    "country":"IND",
    "city":"*",
    "core_version":"1.2.5",
    "bap_id":"bnp.com",
    "bap_uri":"https://bnp.com/ondc",
    "bpp_id":"snp.com",
    "bpp_uri":"https://snp.com/ondc",
    "transaction_id":"T1",
    "message_id":"M2",
    "timestamp":"2025-01-08T08:30:00.000Z",
    "ttl":"PT30S"
  },
  "message":
  {
    "catalog":
    {
      "bpp/providers":
      [
        {
          "id":"P1",
          "items":
          [
            {
              "id":"I1",
              "time":
              {
                "label":"enable",
                "timestamp":"2025-01-08T07:30:00.000Z"
              },
              "parent_item_id":"V1",
              "descriptor":
              {
                "name":"Plain Atta",
                "code":"1:XXXXXXXXXXXXX",
                "symbol":"https://snp.com/images/i1.png",
                "short_desc":"Plain Atta",
                "long_desc":"Plain Atta",
                "images":
                [
                  "https://snp.com/images/i1.png"
                ]
              },
              "quantity":
              {
                "unitized":
                {
                  "measure":
                  {
                    "unit":"kilogram",
                    "value":"1"
                  }
                },
                "available":
                {
                  "count":"99"
                },
                "maximum":
                {
                  "count":"99"
                }
              },
              "price":
              {
                "currency":"INR",
                "value":"65.00",
                "maximum_value":"65.00"
              },
              "category_id":"Atta, Flours and Sooji",
              "fulfillment_id":"F1",
              "location_id":"L1",
              "@ondc/org/returnable":true,
              "@ondc/org/cancellable":true,
              "@ondc/org/return_window":"PT1H",
              "@ondc/org/seller_pickup_return":true,
              "@ondc/org/time_to_ship":"PT45M",
              "@ondc/org/available_on_cod":false,
              "@ondc/org/contact_details_consumer_care": "Ramesh,ramesh@abc.com,18004254444",
              "@ondc/org/statutory_reqs_packaged_commodities":
              {
                "manufacturer_or_packer_name":"ITC",
                "manufacturer_or_packer_address":"ITC Quality Care Cell,P.O Box No.592,Bangalore-560005",
                "common_or_generic_name_of_commodity":"Ashirwad Atta",
                "net_quantity_or_measure_of_commodity_in_pkg":"1kg",
                "month_year_of_manufacture_packing_import":"01/2025"
              },
              "@ondc/org/statutory_reqs_prepackaged_food":
              {
                "nutritional_info":"Energy(KCal)-(per 100kg) 420,(per serving 50g)250;Protein(g)-(per 100kg) 12,(per serving 50g) 6",
                "additives_info":"Preservatives,Artificial Colours",
                "brand_owner_FSSAI_license_no":"12345678901234",
                "other_FSSAI_license_no":"12345678901234",
                "importer_FSSAI_license_no":"12345678901234"
              },
              "tags":
              [
                {
                  "code":"origin",
                  "list":
                  [
                    {
                      "code":"country",
                      "value":"IND"
                    }
                  ]
                },
                {
                  "code":"image",
                  "list":
                  [
                    {
                      "code":"type",
                      "value":"back_image"
                    },
                    {
                      "code":"url",
                      "value":"https://snp.com/images/i1_back_image.png"
                    }
                  ]
                },
                {
                  "code":"veg_nonveg",
                  "list":
                  [
                    {
                      "code":"veg",
                      "value":"yes"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  }
}

/**
 * Helper function to call read-service /on_search endpoint
 */
const callOnSearch = async <T = unknown>(payload: SearchPayload, payloadName: string): Promise<T> => {
  try {
    const url = `${READ_SERVICE_URL}/on_search`;
    console.log(`[${new Date().toISOString()}] Calling ${url} with ${payloadName} payload`);

    const response = await axios.post<T>(url, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10_000 // 10 seconds timeout
    });

    console.log(`[${new Date().toISOString()}] Successfully called /on_search with ${payloadName}:`, {
      status: response.status,
      data: response.data
    });

    return response.data;
  } catch (error) {
    const err = error as { message?: string; response?: { data?: unknown; status?: number } };
    console.error(`[${new Date().toISOString()}] Error calling /on_search with ${payloadName}:`, {
      error: err.message,
      response: err.response?.data,
      status: err.response?.status
    });
    throw error;
  }
};

/**
 * POST /search - Test endpoint that returns ack and then calls read-service /on_search
 */
app.post('/search', async (req: Request, res: Response) => {
  console.log(`[${new Date().toISOString()}] /search endpoint called`);
  console.log(`[${new Date().toISOString()}] Request body:`, JSON.stringify(req.body, null, 2));

  // Extract message_id from incoming request
  const incomingMessageId: string | undefined = req.body?.context?.message_id;

  console.log("incomingMessageId:::::::::", incomingMessageId);

  // Return ack immediately
  res.json({
    status: 'ack'
  });

  // After sending response, call read-service /on_search with both payloads
  // Using setTimeout to ensure response is sent first
  // setTimeout(async () => {
  //   try {
  //     // Create payload 1 (full catalog) with dynamic message_id from request
  //     const dynamicPayload1: SearchPayload = {
  //       ...payload1,
  //       context: {
  //         ...payload1.context,
  //         message_id: incomingMessageId || payload1.context.message_id,
  //         timestamp: new Date().toISOString()
  //       }
  //     };

  //     // Call with payload 1 (full catalog)
  //     await callOnSearch(dynamicPayload1, 'full-catalog');

  //     // Wait a bit before second call
  //     await new Promise((resolve) => setTimeout(resolve, 500));

  //     // Create payload 2 (incremental) with dynamic message_id from request
  //     const incrementalMessageId = incomingMessageId || payload2.context.message_id;

  //     const dynamicPayload2: SearchPayload = {
  //       ...payload2,
  //       context: {
  //         ...payload2.context,
  //         message_id: incrementalMessageId,
  //         timestamp: new Date().toISOString()
  //       }
  //     };

  //     // Call with payload 2 (incremental)
  //     await callOnSearch(dynamicPayload2, 'incremental');

  //     console.log(`[${new Date().toISOString()}] Both /on_search calls completed`);
  //     console.log(`[${new Date().toISOString()}] Used message_id from request: ${incomingMessageId || 'none (used static)'}`);
  //   } catch (error) {
  //     const err = error as Error;
  //     console.error(`[${new Date().toISOString()}] Error in async /on_search calls:`, err.message);
  //   }
  // }, 100);
});

/**
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'test-server',
    timestamp: new Date().toISOString()
  });
});

/**
 * Root endpoint
 */
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'Test Server for GCR Read Service',
    version: '1.0.0',
    endpoints: {
      'POST /search': 'Returns ack and calls read-service /on_search with 2 payloads',
      'GET /search': 'Test endpoint',
      'GET /health': 'Health check'
    },
    readServiceUrl: READ_SERVICE_URL
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Test server running on port ${PORT}`);
  console.log(`[${new Date().toISOString()}] Read service URL: ${READ_SERVICE_URL}`);
  console.log(`[${new Date().toISOString()}] Test endpoint: http://localhost:${PORT}/search`);
});

// Graceful shutdown
const shutdownHandler = (signal: NodeJS.Signals) => {
  console.log(`[${new Date().toISOString()}] ${signal} received, shutting down gracefully`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGTERM', shutdownHandler);
process.on('SIGINT', shutdownHandler);

