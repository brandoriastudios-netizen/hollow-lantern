import mongoose, { Schema } from "mongoose";

export type StorySampleEngagementRecord = {
  storyId: string;
  sampleViews: number;
  sampleLikes: number;
  isSample: true;
  createdAt?: Date;
  updatedAt?: Date;
};

const storySampleEngagementSchema = new Schema<StorySampleEngagementRecord>(
  {
    storyId: { type: String, required: true },
    sampleViews: { type: Number, min: 0, required: true, default: 0 },
    sampleLikes: { type: Number, min: 0, required: true, default: 0 },
    isSample: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

storySampleEngagementSchema.index({ storyId: 1 }, { unique: true });

export const StorySampleEngagementModel =
  mongoose.models.StorySampleEngagement ??
  mongoose.model<StorySampleEngagementRecord>("StorySampleEngagement", storySampleEngagementSchema);
