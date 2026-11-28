import mongoose, { Schema } from "mongoose";

export type StoryEngagementAuditAction =
  | "promotionalViews"
  | "promotionalLikes"
  | "reconcileLikes";

export type StoryEngagementAuditRecord = {
  id: string;
  storyId: string;
  actor: "admin";
  action: StoryEngagementAuditAction;
  previousValue: number;
  newValue: number;
  reason: string;
  createdAt?: Date;
};

const storyEngagementAuditSchema = new Schema<StoryEngagementAuditRecord>(
  {
    id: { type: String, required: true },
    storyId: { type: String, required: true },
    actor: { type: String, enum: ["admin"], required: true },
    action: {
      type: String,
      enum: ["promotionalViews", "promotionalLikes", "reconcileLikes"],
      required: true,
    },
    previousValue: { type: Number, required: true },
    newValue: { type: Number, required: true },
    reason: { type: String, required: true, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

storyEngagementAuditSchema.index({ id: 1 }, { unique: true });
storyEngagementAuditSchema.index({ storyId: 1, createdAt: -1 });

export const StoryEngagementAuditModel =
  mongoose.models.StoryEngagementAudit ??
  mongoose.model<StoryEngagementAuditRecord>("StoryEngagementAudit", storyEngagementAuditSchema);
