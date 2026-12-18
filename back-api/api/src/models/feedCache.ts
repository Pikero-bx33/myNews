import { model, Schema, type Types } from "mongoose";

export interface FeedCache {
  _id: string;
  articleIds: Types.ObjectId[];
  page: number;
  hasMore: boolean;
  fetchedAt: Date;
  expiresAt: Date;
}

const feedCacheSchema = new Schema<FeedCache>(
  {
    _id: { type: String, required: true },
    articleIds: { type: [Schema.Types.ObjectId], required: true },
    page: { type: Number, required: true },
    hasMore: { type: Boolean, required: true },
    fetchedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "feedCache" },
);

feedCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const FeedCacheModel = model<FeedCache>("FeedCache", feedCacheSchema);
