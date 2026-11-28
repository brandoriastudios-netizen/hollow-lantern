import mongoose, { Schema } from "mongoose";

export type StorySampleCommentRecord = {
  id: string;
  storyId: string;
  author: string;
  text: string;
  relevanceNote: string;
  isSample: true;
  createdAt?: Date;
  updatedAt?: Date;
};

const storySampleCommentSchema = new Schema<StorySampleCommentRecord>(
  {
    id: { type: String, required: true },
    storyId: { type: String, required: true },
    author: { type: String, required: true, maxlength: 80 },
    text: { type: String, required: true, maxlength: 1000 },
    relevanceNote: { type: String, required: true, maxlength: 300 },
    isSample: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

storySampleCommentSchema.index({ id: 1 }, { unique: true });
storySampleCommentSchema.index({ storyId: 1, createdAt: -1 });

export const StorySampleCommentModel =
  mongoose.models.StorySampleComment ??
  mongoose.model<StorySampleCommentRecord>("StorySampleComment", storySampleCommentSchema);
