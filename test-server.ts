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
  context: {
    domain: string;
    action: string;
    version: string;
    bap_id: string;
    bap_uri: string;
    bpp_id: string;
    bpp_uri: string;
    transaction_id: string;
    message_id: string;
    timestamp: string;
  };
  message: {
    intent: {
      item: {
        descriptor: {
          name: string;
        };
      };
      fulfillment: {
        type: string;
      };
    };
  };
};

// Static payload 1 for full catalog search
const payload1: SearchPayload = {
  context: {
    domain: 'ONDC:RET10',
    action: 'on_search',
    version: '2.0.1',
    bap_id: 'buyer-app-1.com',
    bap_uri: 'https://buyer-app-1.com',
    bpp_id: 'seller-app-1.com',
    bpp_uri: 'https://seller-app-1.com',
    transaction_id: 'full-catalog-search',
    message_id: 'full-catalog-search-msg',
    timestamp: new Date().toISOString()
  },
  message: {
    intent: {
      item: {
        descriptor: {
          name: 'Full Catalog Search'
        }
      },
      fulfillment: {
        type: 'Delivery'
      }
    }
  }
};

// Static payload 2 for incremental search
const payload2: SearchPayload = {
  context: {
    domain: 'ONDC:RET10',
    action: 'on_search',
    version: '2.0.1',
    bap_id: 'buyer-app-2.com',
    bap_uri: 'https://buyer-app-2.com',
    bpp_id: 'seller-app-2.com',
    bpp_uri: 'https://seller-app-2.com',
    transaction_id: 'incremental-search',
    message_id: 'incremental-search-msg',
    timestamp: new Date().toISOString()
  },
  message: {
    intent: {
      item: {
        descriptor: {
          name: 'Incremental Search'
        }
      },
      fulfillment: {
        type: 'Delivery'
      }
    }
  }
};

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

  // Return ack immediately
  res.json({
    status: 'ack'
  });

  // After sending response, call read-service /on_search with both payloads
  // Using setTimeout to ensure response is sent first
  setTimeout(async () => {
    try {
      // Create payload 1 (full catalog) with dynamic message_id from request
      const dynamicPayload1: SearchPayload = {
        ...payload1,
        context: {
          ...payload1.context,
          message_id: incomingMessageId || payload1.context.message_id,
          timestamp: new Date().toISOString()
        }
      };

      // Call with payload 1 (full catalog)
      await callOnSearch(dynamicPayload1, 'full-catalog');

      // Wait a bit before second call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Create payload 2 (incremental) with dynamic message_id from request
      const incrementalMessageId = incomingMessageId || payload2.context.message_id;

      const dynamicPayload2: SearchPayload = {
        ...payload2,
        context: {
          ...payload2.context,
          message_id: incrementalMessageId,
          timestamp: new Date().toISOString()
        }
      };

      // Call with payload 2 (incremental)
      await callOnSearch(dynamicPayload2, 'incremental');

      console.log(`[${new Date().toISOString()}] Both /on_search calls completed`);
      console.log(`[${new Date().toISOString()}] Used message_id from request: ${incomingMessageId || 'none (used static)'}`);
    } catch (error) {
      const err = error as Error;
      console.error(`[${new Date().toISOString()}] Error in async /on_search calls:`, err.message);
    }
  }, 100);
});

/**
 * GET /search - For testing purposes
 */
app.get('/search', (_req: Request, res: Response) => {
  console.log(`[${new Date().toISOString()}] GET /search endpoint called`);

  res.json({
    status: 'ack',
    message: 'Use POST method to trigger /on_search calls'
  });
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

