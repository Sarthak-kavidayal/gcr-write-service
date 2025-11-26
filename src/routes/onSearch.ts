import express from 'express';
import {
  validateRequest,
  saveToRaw,
  identifyRequest,
  handleFullCatalog,
  handleIncrementalCatalog,
  handleUnknownType
} from '../controllers/onSearchController.js';
import { logger } from '../config/logger.js';

const router = express.Router();

// POST /on_search - handles search requests with middleware chain
router.post(
  '/',
  validateRequest,
  saveToRaw,
  identifyRequest,
  handleFullCatalog,
  handleIncrementalCatalog,
//   handleUnknownType, 
  () => {logger.info('Request processed successfully');}
);

export default router;

