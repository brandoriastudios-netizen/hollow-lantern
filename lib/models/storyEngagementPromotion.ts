import mongoose, { Schema } from "mongoose";

export type StoryEngagementPromotionRecord = {
  storyId: string;
  promotionalViews: number;
  promotionalLikes: number;
  createdAt?: Date;
  updatedAt?: Date;
};

const storyEngagementPromotionSchema = new Schema<StoryEngagementPromotionRecord>(
  {
    storyId: { type: String, required: true },
    promotionalViews: { type: Number, min: 0, required: true, default: 0 },
    promotionalLikes: { type: Number, min: 0, required: true, default: 0 },
  },
  { timestamps: true },
);

storyEngagementPromotionSchema.index({ storyId: 1 }, { unique: true });

export const StoryEngagementPromotionModel =
  mongoose.models.StoryEngagementPromotion ??
  mongoose.model<StoryEngagementPromotionRecord>("StoryEngagementPromotion", storyEngagementPromotionSchema);
