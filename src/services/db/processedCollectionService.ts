import type { Model } from "mongoose";
import type { IBaseDocument } from "../../models/baseProcessedDocumentModel.js";

export class CollectionService {
  constructor(private model: Model<IBaseDocument>) {}

  async findByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOne({ key }).lean();
  }

  async upsert(
    compoundKey: {
      providerId: string;
      cityCode: string;
      domain: string;
      bap_id: string;
      bpp_id: string;
    },
    data: Partial<IBaseDocument>
  ): Promise<IBaseDocument> {
    return this.model.findOneAndUpdate({ ...compoundKey }, data, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }

  async deleteByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOneAndDelete({ key });
  }

  async findAll(): Promise<IBaseDocument[]> {
    return this.model.find().sort({ createdAt: -1 }).lean();
  }
}
