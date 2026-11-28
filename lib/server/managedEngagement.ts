import mongoose from "mongoose";
import { StoryEngagementOverrideModel } from "@/lib/models/storyEngagementOverride";
import { StoryManagedCommentModel } from "@/lib/models/storyManagedComment";
import { StoryModel } from "@/lib/models/story";
import { connectToDatabase } from "@/lib/server/mongodb";

const MAX_COUNT = 1_000_000_000;

export type ManagedCommentInput = {
  author_name: string;
  avatar_url: string | null;
  content: string;
  display_order: number;
  created_at?: Date;
};

export type ManagedCommentPatch = Partial<ManagedCommentInput>;

export class ManagedEngagementError extends Error {
  constructor(readonly code: "story-not-found" | "comment-not-found") {
    super(code);
    this.name = "ManagedEngagementError";
  }
}

function serializeComment(comment: {
  _id: mongoose.Types.ObjectId;
  author_name: string;
  avatar_url: string | null;
  content: string;
  display_order: number;
  created_at?: Date;
  updated_at?: Date;
}) {
  return {
    id: comment._id.toString(),
    author_name: comment.author_name,
    avatar_url: comment.avatar_url,
    content: comment.content,
    display_order: comment.display_order,
    created_at: comment.created_at?.toISOString() ?? "",
    updated_at: comment.updated_at?.toISOString() ?? "",
  };
}

export async function getManagedEngagement(storyId: string) {
  await connectToDatabase();
  const story = await StoryModel.findOne({ id: storyId }).select("id likes views").lean();
  if (!story) throw new ManagedEngagementError("story-not-found");
  const override = await StoryEngagementOverrideModel.findOne({ story_id: storyId }).lean();
  return {
    story_id: storyId,
    likes: override?.likes ?? story.likes,
    views: override?.views ?? story.views,
    updated_at: override?.updated_at?.toISOString() ?? null,
    has_override: !!override,
  };
}

export async function setManagedEngagement(storyId: string, likes: number, views: number) {
  await connectToDatabase();
  const storyExists = await StoryModel.exists({ id: storyId });
  if (!storyExists) throw new ManagedEngagementError("story-not-found");
  await StoryEngagementOverrideModel.findOneAndUpdate(
    { story_id: storyId },
    { $set: { likes, views }, $setOnInsert: { story_id: storyId } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return getManagedEngagement(storyId);
}

export async function listManagedComments(storyId: string) {
  await connectToDatabase();
  const storyExists = await StoryModel.exists({ id: storyId });
  if (!storyExists) throw new ManagedEngagementError("story-not-found");
  const comments = await StoryManagedCommentModel.find({ story_id: storyId })
    .sort({ display_order: 1, created_at: 1, _id: 1 })
    .lean();
  return comments.map(serializeComment);
}

function validateComment(input: ManagedCommentInput): ManagedCommentInput {
  const author_name = input.author_name.trim();
  const content = input.content.trim();
  const avatar_url = input.avatar_url?.trim() || null;
  if (!author_name || author_name.length > 80) throw new Error("Display names must be between 1 and 80 characters.");
  if (!content || content.length > 1000) throw new Error("Comments must be between 1 and 1000 characters.");
  if (
    !Number.isSafeInteger(input.display_order) ||
    input.display_order < 0 ||
    input.display_order > MAX_COUNT
  ) {
    throw new Error("Display order must be a non-negative whole number.");
  }
  if (avatar_url) {
    let parsed: URL;
    try {
      parsed = new URL(avatar_url);
    } catch {
      throw new Error("Avatar URL must be a valid HTTP or HTTPS URL.");
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Avatar URL must be a valid HTTP or HTTPS URL.");
    }
  }
  if (input.created_at && Number.isNaN(input.created_at.getTime())) {
    throw new Error("Provide a valid comment timestamp.");
  }
  return { author_name, avatar_url, content, display_order: input.display_order, created_at: input.created_at };
}

export async function addManagedComment(storyId: string, input: ManagedCommentInput) {
  await connectToDatabase();
  const storyExists = await StoryModel.exists({ id: storyId });
  if (!storyExists) throw new ManagedEngagementError("story-not-found");
  const fields = validateComment(input);
  const comment = await StoryManagedCommentModel.create({ story_id: storyId, ...fields });
  return serializeComment(comment.toObject());
}

export async function editManagedComment(
  storyId: string,
  commentId: string,
  patch: ManagedCommentPatch,
) {
  await connectToDatabase();
  const current = await StoryManagedCommentModel.findOne({ _id: commentId, story_id: storyId });
  if (!current) throw new ManagedEngagementError("comment-not-found");
  const merged: ManagedCommentInput = {
    author_name: patch.author_name ?? current.author_name,
    avatar_url: patch.avatar_url === undefined ? current.avatar_url : patch.avatar_url,
    content: patch.content ?? current.content,
    display_order: patch.display_order ?? current.display_order,
    created_at: patch.created_at ?? current.created_at,
  };
  const fields = validateComment(merged);
  const updated = await StoryManagedCommentModel.findOneAndUpdate(
    { _id: commentId, story_id: storyId },
    { $set: { ...fields, updated_at: new Date() } },
    { new: true, runValidators: true, timestamps: false, overwriteImmutable: true },
  );
  if (!updated) throw new ManagedEngagementError("comment-not-found");
  return serializeComment(updated.toObject());
}

export async function deleteManagedComment(storyId: string, commentId: string) {
  await connectToDatabase();
  const result = await StoryManagedCommentModel.deleteOne({ _id: commentId, story_id: storyId });
  if (result.deletedCount !== 1) throw new ManagedEngagementError("comment-not-found");
}

export async function getPublicManagedActivity(storyIds: string[]) {
  if (storyIds.length === 0) return { overrides: new Map<string, { likes: number; views: number }>(), commentCounts: new Map<string, number>() };
  await connectToDatabase();
  const [overrides, commentGroups] = await Promise.all([
    StoryEngagementOverrideModel.find({ story_id: { $in: storyIds } }).select("story_id likes views").lean(),
    StoryManagedCommentModel.aggregate<{ _id: string; count: number }>([
      { $match: { story_id: { $in: storyIds } } },
      { $group: { _id: "$story_id", count: { $sum: 1 } } },
    ]),
  ]);
  return {
    overrides: new Map(overrides.map(item => [item.story_id, { likes: item.likes, views: item.views }])),
    commentCounts: new Map(commentGroups.map(item => [item._id, item.count])),
  };
}

export async function listPublicManagedComments(storyId: string) {
  await connectToDatabase();
  const comments = await StoryManagedCommentModel.find({ story_id: storyId })
    .sort({ display_order: 1, created_at: 1, _id: 1 })
    .lean();
  return comments.map(comment => ({
    id: comment._id.toString(),
    storyId,
    author: comment.author_name,
    avatarUrl: comment.avatar_url,
    text: comment.content,
    likes: 0,
    likedByMe: false,
    canDelete: false,
    createdAt: comment.created_at?.toISOString() ?? "",
    displayOrder: comment.display_order,
    isManaged: true as const,
  }));
}

export function managedEngagementErrorResponse(error: unknown) {
  if (error instanceof ManagedEngagementError) {
    return new Response(error.code === "story-not-found" ? "Story not found." : "Comment not found.", {
      status: 404,
    });
  }
  if (error instanceof Error && error.name === "Error") {
    return new Response(error.message, { status: 400 });
  }
  console.error("Managed engagement operation failed.", error instanceof Error ? error.name : "UnknownError");
  return new Response("Managed engagement is temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
