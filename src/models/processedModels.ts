import { createModel, type IBaseDocument } from './baseProcessedDocumentModel.js';

export const ProcessedGenericFullModel = createModel('ProcessedGenericFull', 'processed.generic_full');
export const ProcessedGenericIncrementalModel = createModel(
  'ProcessedGenericIncremental',
  'processed.generic_incremental'
);
export const ProcessedBuyerSpecificModel = createModel('ProcessedBuyerSpecific', 'processed.buyer_specific');

