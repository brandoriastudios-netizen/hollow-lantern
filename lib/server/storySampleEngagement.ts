import { randomUUID } from "crypto";
import { StoryModel } from "@/lib/models/story";
import { StorySampleCommentModel } from "@/lib/models/storySampleComment";
import { StorySampleEngagementModel } from "@/lib/models/storySampleEngagement";
import { connectToDatabase } from "@/lib/server/mongodb";

export class StorySampleEngagementError extends Error {
  constructor(readonly code: "story-not-found" | "comment-not-found") {
    super(code);
    this.name = "StorySampleEngagementError";
  }
}

export async function getStorySampleEngagement(storyId: string) {
  await connectToDatabase();
  const story = await StoryModel.findOne({ id: storyId })
    .select("id title category subcategory synopsis teaser bodyText")
    .lean();
  if (!story) throw new StorySampleEngagementError("story-not-found");

  const [engagement, comments] = await Promise.all([
    StorySampleEngagementModel.findOne({ storyId }).lean(),
    StorySampleCommentModel.find({ storyId }).sort({ createdAt: -1 }).lean(),
  ]);

  return {
    story: {
      id: story.id,
      title: story.title,
      category: story.category,
      subcategory: story.subcategory,
      context: story.synopsis || story.teaser || story.bodyText?.slice(0, 2000) || "",
    },
    sampleViews: engagement?.sampleViews ?? 0,
    sampleLikes: engagement?.sampleLikes ?? 0,
    comments: comments.map(comment => ({
      id: comment.id,
      author: comment.author,
      text: comment.text,
      relevanceNote: comment.relevanceNote,
      isSample: true as const,
      createdAt: comment.createdAt?.toISOString() ?? "",
    })),
  };
}

export async function setStorySampleEngagement(
  storyId: string,
  sampleViews: number,
  sampleLikes: number,
) {
  await connectToDatabase();
  const storyExists = await StoryModel.exists({ id: storyId });
  if (!storyExists) throw new StorySampleEngagementError("story-not-found");

  await StorySampleEngagementModel.findOneAndUpdate(
    { storyId },
    {
      $set: { sampleViews, sampleLikes, isSample: true },
      $setOnInsert: { storyId },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return getStorySampleEngagement(storyId);
}

function validateSampleComment(author: string, text: string, relevanceNote: string) {
  const cleanAuthor = author.trim();
  const cleanText = text.trim();
  const cleanRelevanceNote = relevanceNote.trim();
  if (!cleanAuthor || cleanAuthor.length > 80) throw new Error("Enter an author name of 1 to 80 characters.");
  if (!cleanText || cleanText.length > 1000) throw new Error("Comments must be between 1 and 1000 characters.");
  if (cleanRelevanceNote.length < 10 || cleanRelevanceNote.length > 300) {
    throw new Error("Explain how the comment fits the story in 10 to 300 characters.");
  }
  return { author: cleanAuthor, text: cleanText, relevanceNote: cleanRelevanceNote };
}

export async function addStorySampleComment(
  storyId: string,
  author: string,
  text: string,
  relevanceNote: string,
) {
  await connectToDatabase();
  const storyExists = await StoryModel.exists({ id: storyId });
  if (!storyExists) throw new StorySampleEngagementError("story-not-found");
  const fields = validateSampleComment(author, text, relevanceNote);
  const [comment] = await StorySampleCommentModel.create([{
    id: randomUUID(),
    storyId,
    ...fields,
    isSample: true,
  }]);

  return {
    id: comment.id,
    author: comment.author,
    text: comment.text,
    relevanceNote: comment.relevanceNote,
    isSample: true as const,
    createdAt: comment.createdAt?.toISOString() ?? "",
  };
}

export async function editStorySampleComment(
  storyId: string,
  commentId: string,
  author: string,
  text: string,
  relevanceNote: string,
) {
  await connectToDatabase();
  const fields = validateSampleComment(author, text, relevanceNote);
  const comment = await StorySampleCommentModel.findOneAndUpdate(
    { storyId, id: commentId, isSample: true },
    { $set: fields },
    { new: true, runValidators: true },
  );
  if (!comment) throw new StorySampleEngagementError("comment-not-found");

  return {
    id: comment.id,
    author: comment.author,
    text: comment.text,
    relevanceNote: comment.relevanceNote,
    isSample: true as const,
    createdAt: comment.createdAt?.toISOString() ?? "",
  };
}

export async function deleteStorySampleComment(storyId: string, commentId: string) {
  await connectToDatabase();
  const result = await StorySampleCommentModel.deleteOne({ storyId, id: commentId, isSample: true });
  if (result.deletedCount !== 1) throw new StorySampleEngagementError("comment-not-found");
}

export function storySampleEngagementErrorResponse(error: unknown) {
  if (error instanceof StorySampleEngagementError) {
    return new Response("Not found.", { status: 404 });
  }
  if (error instanceof Error && error.name === "Error") {
    return new Response(error.message, { status: 400 });
  }

  console.error("Sample engagement operation failed.", error instanceof Error ? error.name : "UnknownError");
  return new Response("Sample engagement is temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
