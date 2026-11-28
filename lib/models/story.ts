import mongoose, { Schema } from "mongoose";
import type { Story } from "@/lib/types";

type StoryRecord = Story & { createdAt?: Date; updatedAt?: Date };

const storySchema = new Schema<StoryRecord>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    subcategory: { type: String, required: true },
    coverUrl: String,
    body: String,
    bodyText: String,
    status: { type: String, enum: ["draft", "published", "soon"] },
    featured: Boolean,
    latestChapter: String,
    nextChapterDate: String,
    releaseDate: String,
    teaser: String,
    synopsis: String,
    chapterCount: Number,
    order: Number,
    views: { type: Number, required: true },
    likes: { type: Number, required: true },
    comments: { type: Number, required: true },
  },
  { timestamps: true },
);

storySchema.index({ id: 1 }, { unique: true });
storySchema.index({ order: -1 });
storySchema.index({ status: 1 });
storySchema.index({ category: 1, subcategory: 1 });
storySchema.index({ views: -1 });

export const StoryModel = mongoose.models.Story ?? mongoose.model<StoryRecord>("Story", storySchema);
