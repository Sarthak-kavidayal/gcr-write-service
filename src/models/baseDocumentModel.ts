import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IBaseDocument extends Document {
  key: string;
  payload: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

const createSchema = () =>
  new Schema<IBaseDocument>(
    {
      key: {
        type: String,
        required: true,
        unique: true,
        index: true
      },
      payload: {
        type: Schema.Types.Mixed,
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

