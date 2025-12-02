import { CollectionService } from './processedCollectionService.js';
import {
  ProcessedGenericFullModel,
  ProcessedGenericIncrementalModel,
  ProcessedBuyerSpecificModel
} from '../../models/processedModels.js';

export const processedGenericFullService = new CollectionService(ProcessedGenericFullModel);
export const processedGenericIncrementalService = new CollectionService(
  ProcessedGenericIncrementalModel
);
export const processedBuyerSpecificService = new CollectionService(ProcessedBuyerSpecificModel);

