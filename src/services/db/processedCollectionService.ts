import type { Model } from "mongoose";
import type { IBaseDocument } from "../../models/baseProcessedDocumentModel.js";

export interface ProcessedCollectionCompondKey {
  providerId: string;
  cityCode: string;
  domain: string;
  bap_id?: string;
  bpp_id: string;
}

export class CollectionService {
  constructor(private model: Model<IBaseDocument>) {}

  async findByKey(compoundKey: ProcessedCollectionCompondKey): Promise<IBaseDocument | null> {
    return this.model.findOne({ ...compoundKey }).lean();
  }

  async upsert(
    compoundKey: ProcessedCollectionCompondKey,
    data: Partial<IBaseDocument>
  ): Promise<IBaseDocument> {
    return this.model.findOneAndUpdate({ ...compoundKey }, data, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }
}
