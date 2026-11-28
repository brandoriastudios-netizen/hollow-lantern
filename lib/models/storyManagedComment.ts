import mongoose, { Schema } from "mongoose";

export type StoryManagedCommentRecord = {
  story_id: string;
  author_name: string;
  avatar_url: string | null;
  content: string;
  display_order: number;
  created_at?: Date;
  updated_at?: Date;
};

const storyManagedCommentSchema = new Schema<StoryManagedCommentRecord>(
  {
    story_id: { type: String, required: true },
    author_name: { type: String, required: true, maxlength: 80 },
    avatar_url: { type: String, default: null, maxlength: 2048 },
    content: { type: String, required: true, maxlength: 1000 },
    display_order: { type: Number, required: true, min: 0, default: 0 },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "story_managed_comment",
  },
);

storyManagedCommentSchema.index({ story_id: 1, display_order: 1, created_at: 1 });

export const StoryManagedCommentModel =
  mongoose.models.StoryManagedComment ??
  mongoose.model<StoryManagedCommentRecord>("StoryManagedComment", storyManagedCommentSchema);
