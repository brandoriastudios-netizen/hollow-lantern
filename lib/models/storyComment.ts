import mongoose, { Schema } from "mongoose";

export type StoryCommentRecord = {
  id: string;
  storyId: string;
  author: string;
  ownerId: string;
  email?: string;
  text: string;
  likedBy: string[];
  status: "published" | "hidden";
  createdAt?: Date;
  updatedAt?: Date;
};

const storyCommentSchema = new Schema<StoryCommentRecord>(
  {
    id: { type: String, required: true },
    storyId: { type: String, required: true },
    author: { type: String, required: true },
    ownerId: { type: String, required: true, select: false },
    email: { type: String, select: false },
    text: { type: String, required: true },
    likedBy: { type: [String], default: [], select: false },
    status: { type: String, enum: ["published", "hidden"], default: "published" },
  },
  { timestamps: true },
);

storyCommentSchema.index({ id: 1 });
storyCommentSchema.index({ storyId: 1, status: 1, createdAt: -1 });
storyCommentSchema.index({ ownerId: 1, createdAt: -1 });

export const StoryCommentModel =
  mongoose.models.StoryComment ?? mongoose.model<StoryCommentRecord>("StoryComment", storyCommentSchema);
