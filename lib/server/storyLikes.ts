import { StoryLikeModel } from "@/lib/models/storyLike";
import { StoryModel } from "@/lib/models/story";
import { connectToDatabase } from "@/lib/server/mongodb";

export class StoryLikeError extends Error {
  constructor(readonly code: "story-not-found") {
    super(code);
    this.name = "StoryLikeError";
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export async function getStoryLikeCounts(storyIds: string[]) {
  if (storyIds.length === 0) return new Map<string, number>();

  const rows = await StoryLikeModel.aggregate<{ _id: string; count: number }>([
    { $match: { storyId: { $in: storyIds } } },
    { $group: { _id: "$storyId", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map(row => [row._id, row.count]));
}

export async function getStoryLikeState(storyId: string, readerId: string | null) {
  await connectToDatabase();
  const story = await StoryModel.exists({ id: storyId, status: "published" });
  if (!story) throw new StoryLikeError("story-not-found");

  const [likes, likedByMe] = await Promise.all([
    StoryLikeModel.countDocuments({ storyId }),
    readerId ? StoryLikeModel.exists({ storyId, readerId }) : Promise.resolve(null),
  ]);

  return { likes, likedByMe: !!likedByMe };
}

export async function setReaderStoryLike(storyId: string, readerId: string, liked: boolean) {
  const database = await connectToDatabase();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const session = await database.startSession();
    let result: { likes: number; likedByMe: boolean } | null = null;

    try {
      await session.withTransaction(async () => {
        const story = await StoryModel.findOne({ id: storyId, status: "published" })
          .select("id")
          .session(session)
          .lean();
        if (!story) throw new StoryLikeError("story-not-found");

        if (liked) {
          await StoryLikeModel.updateOne(
            { storyId, readerId },
            { $setOnInsert: { storyId, readerId } },
            { upsert: true, session, setDefaultsOnInsert: true },
          );
        } else {
          await StoryLikeModel.deleteOne({ storyId, readerId }, { session });
        }

        const likes = await StoryLikeModel.countDocuments({ storyId }).session(session);
        await StoryModel.updateOne({ id: storyId }, { $set: { likes } }, { session });
        result = { likes, likedByMe: liked };
      });

      if (!result) throw new Error("Story like update did not complete.");
      return result;
    } catch (error) {
      if (!(liked && attempt === 0 && isDuplicateKeyError(error))) throw error;
    } finally {
      await session.endSession();
    }
  }

  throw new Error("Story like update could not be completed.");
}

export function storyLikeErrorResponse(error: unknown) {
  if (error instanceof StoryLikeError) {
    return new Response("Story not found.", { status: 404 });
  }

  console.error("Story like operation failed.", error instanceof Error ? error.name : "UnknownError");
  return new Response("Story likes are temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
