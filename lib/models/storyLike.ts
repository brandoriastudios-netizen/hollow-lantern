import mongoose, { Schema } from "mongoose";

export type StoryLikeRecord = {
  storyId: string;
  readerId: string;
  createdAt?: Date;
};

const storyLikeSchema = new Schema<StoryLikeRecord>(
  {
    storyId: { type: String, required: true },
    readerId: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

storyLikeSchema.index({ storyId: 1, readerId: 1 }, { unique: true });
storyLikeSchema.index({ storyId: 1, createdAt: -1 });
storyLikeSchema.index({ readerId: 1, createdAt: -1 });

export const StoryLikeModel =
  mongoose.models.StoryLike ?? mongoose.model<StoryLikeRecord>("StoryLike", storyLikeSchema);
