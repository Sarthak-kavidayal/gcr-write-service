import type { Model } from 'mongoose';
import type { IBaseDocument } from '../../models/baseDocumentModel.js';

export class CollectionService {
  constructor(private model: Model<IBaseDocument>) {}

  async findByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOne({ key }).lean();
  }

  async upsert(key: string, payload: Record<string, unknown>): Promise<IBaseDocument> {
    return this.model.findOneAndUpdate(
      { key },
      { key, payload },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  async deleteByKey(key: string): Promise<IBaseDocument | null> {
    return this.model.findOneAndDelete({ key });
  }

  async findAll(): Promise<IBaseDocument[]> {
    return this.model.find().sort({ createdAt: -1 }).lean();
  }
}

