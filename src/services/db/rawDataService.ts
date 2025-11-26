import { CollectionService } from './collectionService.js';
import { RawGenericModel, RawBuyerSpecificModel } from '../../models/rawModels.js';

export const rawGenericService = new CollectionService(RawGenericModel);
export const rawBuyerSpecificService = new CollectionService(RawBuyerSpecificModel);

