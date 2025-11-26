# GCR Write Service

A TypeScript-based Node.js write service for GCR data store with proper middleware and logging setup.

## Features

- Express + TypeScript application
- Security middleware (Helmet)
- CORS configuration
- Request/response logging with Winston
- Error handling middleware
- Health check endpoint
- Environment variable configuration
- Graceful shutdown handling
- Structured logging with file rotation
- ts-node-dev for TypeScript hot-reload

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` file (copy from `env.sample`):
   ```bash
   cp env.sample .env
   ```

3. Configure environment variables in `.env`:
   ```env
   PORT=3000
   NODE_ENV=development
   CORS_ORIGIN=*
   LOG_LEVEL=info
   BASE_URL=http://localhost:3001
   ```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Build & Production Mode
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## API Endpoints

- `GET /` - Root endpoint with service information
- `GET /health` - Health check endpoint
- `POST /on_search` - Search acknowledgment endpoint

## Project Structure

```
GCR-read-service/
├── server.ts                 # Main server file
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── env.sample                # Environment variables template
├── .gitignore               # Git ignore rules
├── logs/                    # Log files directory (auto-created)
├── dist/                    # Compiled JavaScript output (generated)
└── src/
    ├── config/
    │   └── logger.ts        # Winston logger configuration
    ├── middleware/
    │   ├── requestLogger.ts # Request logging middleware
    │   └── errorHandler.ts  # Error handling middleware
    ├── routes/
    │   ├── health.ts        # Health check route
    │   └── onSearch.ts      # on_search route
    ├── services/
    │   ├── protocolService.ts # Protocol service for API calls
    │   └── messageStore.ts    # Message correlation store
    └── utils/
        ├── catalogPull.ts   # Catalog pull utility functions
        └── headerUtils.ts   # Authorization helpers
```

## Logging

Logs are written to:
- Console (with colors in development)
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

Log levels can be configured via `LOG_LEVEL` environment variable (debug, info, warn, error).

## Catalog Pull Functions

The service includes automated catalog pull functions that run on scheduled intervals:

- **Full Catalog Pull**: Runs every 75 seconds via cron job
- **Incremental Catalog Pull**: Runs every 60 seconds via cron job

Both functions use the `ProtocolService` to make API calls to `BASE_URL/search` endpoint with different payloads.

## Protocol Service

The `ProtocolService` provides two main functions:
- `fullCatalogSearch()` - Makes API call to `BASE_URL/search` with full catalog search payload
- `incrementalSearch()` - Makes API call to `BASE_URL/search` with incremental search payload

Both functions use static payloads for now and can be customized as needed.

## Development Test Server

For local testing, a standalone test server (`test-server.ts`) can send sample `/on_search` callbacks:

- Dev: `npm run test-server:dev`
- Production build: `npm run test-server`

