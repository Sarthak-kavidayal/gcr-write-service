import type { Model } from "mongoose";
import type { IBaseDocument } from "../../models/baseRawDocumentModal.js";

export class CollectionService {
  constructor(private model: Model<IBaseDocument>) {}

  async findByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOne({ key }).lean();
  }

  async append(data: Partial<IBaseDocument>): Promise<IBaseDocument> {
    return this.model.create(data);
  }
  

  async deleteByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOneAndDelete({ key });
  }

  async findAll(): Promise<IBaseDocument[]> {
    return this.model.find().sort({ createdAt: -1 }).lean();
  }
}
