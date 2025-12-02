import './src/loadEnv.js';
import express, { type Request, type Response } from 'express';

const app = express();
const PORT = Number(process.env.TEST_SERVER_PORT) || 3001;
const READ_SERVICE_URL = process.env.READ_SERVICE_URL || 'http://localhost:3000';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


/**
 * POST /search - Test endpoint that returns ack and then calls read-service /on_search
 */
app.post('/search', async (req: Request, res: Response) => {
  console.log(`[${new Date().toISOString()}] /search endpoint called`);
  console.log(`[${new Date().toISOString()}] Request body:`, JSON.stringify(req.body, null, 2));

  // Extract message_id from incoming request
  const incomingMessageId: string | undefined = req.body?.context?.message_id;
  const incomingTransactionId: string | undefined = req.body?.context?.transaction_id;

  console.log("incomingMessageId:::::::::", incomingMessageId);
  console.log("incomingTransactionId:::::::::", incomingTransactionId);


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

