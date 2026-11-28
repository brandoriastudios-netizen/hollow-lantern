import mongoose, { ClientSession } from "mongoose";
import { ModeratedStoryComment, PublicStoryComment } from "@/lib/types";
import { StoryCommentModel, StoryCommentRecord } from "@/lib/models/storyComment";
import { StoryModel } from "@/lib/models/story";
import { listPublicManagedComments } from "@/lib/server/managedEngagement";
import { connectToDatabase } from "@/lib/server/mongodb";

type CommentStatus = "published" | "hidden";
type CommentRecord = StoryCommentRecord & { _id: mongoose.Types.ObjectId };

export class CommentStoreError extends Error {
  constructor(readonly code: "story-not-found" | "comment-not-found" | "not-owner") {
    super(code);
    this.name = "CommentStoreError";
  }
}

function publicComment(comment: CommentRecord, readerId: string | null): PublicStoryComment {
  const likedBy = comment.likedBy ?? [];
  return {
    id: comment.id,
    storyId: comment.storyId,
    author: comment.author,
    text: comment.text,
    likes: likedBy.length,
    likedByMe: !!readerId && likedBy.includes(readerId),
    canDelete: !!readerId && comment.ownerId === readerId,
    createdAt: comment.createdAt?.toISOString() ?? "",
  };
}

function moderatedComment(comment: CommentRecord): ModeratedStoryComment {
  return {
    ...publicComment(comment, null),
    status: comment.status ?? "published",
  };
}

async function recountPublishedComments(storyId: string, session: ClientSession) {
  const comments = await StoryCommentModel.countDocuments({
    storyId,
    status: { $ne: "hidden" },
  }).session(session);
  const result = await StoryModel.updateOne({ id: storyId }, { $set: { comments } }, { session });
  if (result.matchedCount !== 1) throw new CommentStoreError("story-not-found");
}

export async function listPublishedComments(storyId: string, readerId: string | null) {
  await connectToDatabase();
  const story = await StoryModel.exists({ id: storyId, status: "published" });
  if (!story) throw new CommentStoreError("story-not-found");

  const comments = await StoryCommentModel.find({
    storyId,
    status: { $ne: "hidden" },
  })
    .select("+ownerId +likedBy")
    .sort({ createdAt: 1 })
    .lean();

  const managedComments = await listPublicManagedComments(storyId);
  return [
    ...managedComments,
    ...comments.map(comment => publicComment(comment as CommentRecord, readerId)),
  ];
}

export async function createReaderComment(
  storyId: string,
  readerId: string,
  author: string,
  text: string,
) {
  const database = await connectToDatabase();
  const session = await database.startSession();
  let created: PublicStoryComment | null = null;

  try {
    await session.withTransaction(async () => {
      const story = await StoryModel.findOne({ id: storyId, status: "published" })
        .select("id")
        .session(session)
        .lean();
      if (!story) throw new CommentStoreError("story-not-found");

      const [comment] = await StoryCommentModel.create(
        [
          {
            id: crypto.randomUUID(),
            storyId,
            author: author.trim(),
            ownerId: readerId,
            text,
            likedBy: [],
            status: "published",
          }],
        { session },
      );
      await recountPublishedComments(storyId, session);
      created = publicComment(comment.toObject() as CommentRecord, readerId);
    });
  } finally {
    await session.endSession();
  }

  if (!created) throw new Error("Comment creation did not complete.");
  return created;
}

export async function setCommentLike(
  storyId: string,
  commentId: string,
  readerId: string,
  liked: boolean,
) {
  await connectToDatabase();
  const story = await StoryModel.exists({ id: storyId, status: "published" });
  if (!story) throw new CommentStoreError("story-not-found");

  const comment = await StoryCommentModel.findOneAndUpdate(
    { id: commentId, storyId, status: { $ne: "hidden" } },
    liked ? { $addToSet: { likedBy: readerId } } : { $pull: { likedBy: readerId } },
    { new: true },
  )
    .select("+ownerId +likedBy")
    .lean();
  if (!comment) throw new CommentStoreError("comment-not-found");
  return publicComment(comment as CommentRecord, readerId);
}

async function deleteComment(
  commentId: string,
  session: ClientSession,
  storyId?: string,
  ownerId?: string,
) {
  const filter = storyId ? { id: commentId, storyId } : { id: commentId };
  const comment = await StoryCommentModel.findOne(filter)
    .select("+ownerId +likedBy")
    .session(session)
    .lean();
  if (!comment) throw new CommentStoreError("comment-not-found");
  if (ownerId && comment.ownerId !== ownerId) throw new CommentStoreError("not-owner");

  const removed = await StoryCommentModel.deleteOne({ _id: comment._id }, { session });
  if (removed.deletedCount !== 1) throw new CommentStoreError("comment-not-found");
  if (comment.status !== "hidden") await recountPublishedComments(comment.storyId, session);
}

export async function deleteOwnComment(storyId: string, commentId: string, readerId: string) {
  const database = await connectToDatabase();
  const session = await database.startSession();
  try {
    await session.withTransaction(() => deleteComment(commentId, session, storyId, readerId));
  } finally {
    await session.endSession();
  }
}

export async function listCommentsForModeration(storyIds?: string[]) {
  await connectToDatabase();
  const filter = storyIds?.length ? { storyId: { $in: storyIds } } : {};
  const comments = await StoryCommentModel.find(filter)
    .select("+likedBy")
    .sort({ createdAt: -1 })
    .lean();
  return comments.map(comment => moderatedComment(comment as CommentRecord));
}

export async function moderateComment(commentId: string, status: CommentStatus) {
  const database = await connectToDatabase();
  const session = await database.startSession();
  let result: ModeratedStoryComment | null = null;

  try {
    await session.withTransaction(async () => {
      const comment = await StoryCommentModel.findOne({ id: commentId })
        .select("+likedBy")
        .session(session)
        .lean();
      if (!comment) throw new CommentStoreError("comment-not-found");

      const previousStatus = comment.status ?? "published";
      if (previousStatus !== status) {
        await StoryCommentModel.updateOne({ _id: comment._id }, { $set: { status } }, { session });
        await recountPublishedComments(comment.storyId, session);
      }

      result = moderatedComment({ ...comment, status } as CommentRecord);
    });
  } finally {
    await session.endSession();
  }

  if (!result) throw new Error("Comment moderation did not complete.");
  return result;
}

export async function deleteModeratedComment(commentId: string) {
  const database = await connectToDatabase();
  const session = await database.startSession();
  try {
    await session.withTransaction(() => deleteComment(commentId, session));
  } finally {
    await session.endSession();
  }
}

export function commentErrorResponse(error: unknown) {
  if (error instanceof CommentStoreError) {
    if (error.code === "story-not-found" || error.code === "comment-not-found") {
      return new Response("Not found.", { status: 404 });
    }
    return new Response("You can only delete your own comments.", { status: 403 });
  }

  console.error("Comment database operation failed.", error instanceof Error ? error.name : "UnknownError");
  return new Response("Comments are temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
