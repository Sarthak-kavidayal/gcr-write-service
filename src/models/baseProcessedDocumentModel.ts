import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IBaseDocument {
  message: Record<string, unknown>;
  context: Record<string, unknown>;
  providerId: string;
  cityCode: string;
  domain: string;
  bap_id: string;
  bpp_id: string;
  contextTimestamp: string;
  bpp_uri: string;
  contextTimetamp: string;
  providerTimestamp: string;
  locationMaxTimestamp: string,
  itemMaxTimestamp: string,
  createdAt?: Date;
  updatedAt?: Date;
}

const createSchema = () =>
  new Schema<IBaseDocument>(
    {
      message: {
        type: Schema.Types.Mixed,
        required: true
      },
      context: {
        type: Schema.Types.Mixed,
        required: true
      },
      providerId: {
        type: String,
        default: ""
      },
      cityCode: {
        type: String,
        required: true
      },
      domain: {
        type: String,
        required: true
      },
      bap_id: {
        type: String,
        required: true
      },
      bpp_id: {
        type: String,
        required: true
      },
      contextTimestamp: {
        type: String,
        required: true
      },
      bpp_uri: {
        type: String,
        required: true
      },
      contextTimetamp: {
        type: String,
        required: true
      },
      providerTimestamp: {
        type: String,
        required: true
      },
      locationMaxTimestamp: {
        type: String,
        required: true
      },
      itemMaxTimestamp: {
        type: String,
        required: true
      }
    },
    {
      timestamps: true
    }
  );

export const createModel = (modelName: string, collection: string): Model<IBaseDocument> => {
  const schema = createSchema();
  schema.index({ key: 1 });
  schema.index({ updatedAt: -1 });
  return mongoose.models[modelName] || mongoose.model<IBaseDocument>(modelName, schema, collection);
};

