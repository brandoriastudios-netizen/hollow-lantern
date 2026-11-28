import mongoose, { Schema } from "mongoose";

export type StoryEngagementOverrideRecord = {
  story_id: string;
  likes: number;
  views: number;
  updated_at?: Date;
};

const storyEngagementOverrideSchema = new Schema<StoryEngagementOverrideRecord>(
  {
    story_id: { type: String, required: true },
    likes: { type: Number, min: 0, max: 1_000_000_000, required: true },
    views: { type: Number, min: 0, max: 1_000_000_000, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: "updated_at" }, collection: "story_engagement_override" },
);

storyEngagementOverrideSchema.index({ story_id: 1 }, { unique: true });

export const StoryEngagementOverrideModel =
  mongoose.models.StoryEngagementOverride ??
  mongoose.model<StoryEngagementOverrideRecord>("StoryEngagementOverride", storyEngagementOverrideSchema);
