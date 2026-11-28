import { Redis } from "@upstash/redis";
import { StoryModel } from "@/lib/models/story";
import { StoryLikeModel } from "@/lib/models/storyLike";
import { StoryEngagementPromotionModel } from "@/lib/models/storyEngagementPromotion";
import { StoryManagedCommentModel } from "@/lib/models/storyManagedComment";
import { StoryEngagementOverrideModel } from "@/lib/models/storyEngagementOverride";
import { Story } from "@/lib/types";
import { getChapters } from "@/lib/chapters";
import { connectToDatabase } from "@/lib/server/mongodb";
import { getStoryLikeCounts } from "@/lib/server/storyLikes";
import { getPublicManagedActivity } from "@/lib/server/managedEngagement";

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const KEY = "hl:stories";

function storageBackend(): "redis" | "mongodb" {
  const backend = process.env.STORY_STORAGE_BACKEND ?? "mongodb";
  if (backend !== "redis" && backend !== "mongodb") {
    throw new Error("STORY_STORAGE_BACKEND must be either redis or mongodb");
  }
  return backend;
}

function fromMongoDocument(document: {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  coverUrl?: string;
  body?: string;
  bodyText?: string;
  status?: Story["status"];
  featured?: boolean;
  latestChapter?: string;
  nextChapterDate?: string;
  releaseDate?: string;
  teaser?: string;
  synopsis?: string;
  chapterCount?: number;
  order?: number;
  views: number;
  likes: number;
  comments: number;
}): Story {
  return {
    id: document.id,
    title: document.title,
    category: document.category,
    subcategory: document.subcategory,
    coverUrl: document.coverUrl,
    body: document.body,
    bodyText: document.bodyText,
    status: document.status,
    featured: document.featured,
    latestChapter: document.latestChapter,
    nextChapterDate: document.nextChapterDate,
    releaseDate: document.releaseDate,
    teaser: document.teaser,
    synopsis: document.synopsis,
    chapterCount: document.chapterCount,
    order: document.order,
    views: document.views,
    likes: document.likes,
    comments: document.comments,
  };
}

function formatStories(all: Story[], includeDrafts: boolean, full: boolean): Story[] {
  return all
    .filter(story => includeDrafts || (story.status !== "draft" && story.status !== "soon"))
    .sort((a, b) => (b.order ?? 0) - (a.order ?? 0))
    .map(story => ({
      ...story,
      chapterCount: getChapters(story).length,
      ...(full ? {} : { body: undefined, bodyText: undefined }),
    }));
}

export async function listStories(includeDrafts = false, full = false): Promise<Story[]> {
  if (storageBackend() === "mongodb") {
    await connectToDatabase();
    const filter = includeDrafts ? {} : { status: { $nin: ["draft", "soon"] } };
    const documents = await StoryModel.find(filter).sort({ order: -1 }).lean();
    const storyIds = documents.map(document => document.id);
    const likeCounts = await getStoryLikeCounts(storyIds);
    const stories = documents.map(document => ({
      ...fromMongoDocument(document),
      likes: likeCounts.get(document.id) ?? 0,
    }));
    return formatStories(stories, includeDrafts, full);
  }

  if (!redis) return [];
  const all = Object.values((await redis.hgetall<Record<string, Story>>(KEY)) ?? {});
  return formatStories(all, includeDrafts, full);
}

export async function getPublicStories() {
  return applyPublicManagedActivity(await listStories());
}

export async function getPublicStory(id: string) {
  const story = (await listStories(false, true)).find(item => item.id === id);
  if (!story) return undefined;
  return (await applyPublicManagedActivity([story]))[0];
}

async function applyPublicManagedActivity(stories: Story[]) {
  const { overrides, commentCounts } = await getPublicManagedActivity(stories.map(story => story.id));
  return stories.map(story => {
    const override = overrides.get(story.id);
    const managedComments = commentCounts.get(story.id) ?? 0;
    return {
      ...story,
      likes: override?.likes ?? story.likes,
      views: override?.views ?? story.views,
      comments: story.comments + managedComments,
      hasManagedEngagement: !!override || managedComments > 0,
    };
  });
}

export async function saveStory(story: Story) {
  if (storageBackend() === "mongodb") {
    await connectToDatabase();
    await StoryModel.findOneAndUpdate(
      { id: story.id },
      { $set: story },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return;
  }
  if (!redis) throw new Error("Storage is not configured");
  await redis.hset(KEY, { [story.id]: story });
}

export async function removeStory(id: string) {
  if (storageBackend() === "mongodb") {
    const database = await connectToDatabase();
    const session = await database.startSession();
    try {
      await session.withTransaction(async () => {
        await StoryModel.deleteOne({ id }, { session });
        await StoryLikeModel.deleteMany({ storyId: id }, { session });
        await StoryEngagementPromotionModel.deleteOne({ storyId: id }, { session });
        await StoryEngagementOverrideModel.deleteOne({ story_id: id }, { session });
        await StoryManagedCommentModel.deleteMany({ story_id: id }, { session });
      });
    } finally {
      await session.endSession();
    }
    return;
  }
  if (redis) {
    await redis.hdel(KEY, id);
    await connectToDatabase();
    await StoryEngagementOverrideModel.deleteOne({ story_id: id });
    await StoryManagedCommentModel.deleteMany({ story_id: id });
  }
}

export async function listComingSoon() {
  return (await listStories(true)).filter(story => story.status === "soon");
}

export async function readRedisStorySnapshot(): Promise<Record<string, unknown>> {
  if (!redis) throw new Error("Redis story storage is not configured");
  return (await redis.hgetall<Record<string, unknown>>(KEY)) ?? {};
}
