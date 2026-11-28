import { randomUUID } from "crypto";
import { StoryEngagementAuditModel, StoryEngagementAuditAction } from "@/lib/models/storyEngagementAudit";
import { StoryEngagementPromotionModel } from "@/lib/models/storyEngagementPromotion";
import { StoryLikeModel } from "@/lib/models/storyLike";
import { StoryModel } from "@/lib/models/story";
import { connectToDatabase } from "@/lib/server/mongodb";

export class StoryEngagementAdminError extends Error {
  constructor(readonly code: "story-not-found") {
    super(code);
    this.name = "StoryEngagementAdminError";
  }
}

export async function getAdminStoryEngagement(storyId: string) {
  await connectToDatabase();
  const story = await StoryModel.findOne({ id: storyId }).select("id title likes").lean();
  if (!story) throw new StoryEngagementAdminError("story-not-found");

  const [genuineLikes, promotion, audit] = await Promise.all([
    StoryLikeModel.countDocuments({ storyId }),
    StoryEngagementPromotionModel.findOne({ storyId }).lean(),
    StoryEngagementAuditModel.find({ storyId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  return {
    storyId,
    title: story.title,
    genuineLikes,
    storedLikes: story.likes,
    promotionalViews: promotion?.promotionalViews ?? 0,
    promotionalLikes: promotion?.promotionalLikes ?? 0,
    audit: audit.map(item => ({
      actor: item.actor,
      action: item.action,
      previousValue: item.previousValue,
      newValue: item.newValue,
      reason: item.reason,
      createdAt: item.createdAt?.toISOString() ?? "",
    })),
  };
}

export async function updateAdminStoryEngagement(
  storyId: string,
  action: "setPromotional" | "reconcileLikes",
  values: { promotionalViews?: number; promotionalLikes?: number },
  reason: string,
) {
  const database = await connectToDatabase();
  const session = await database.startSession();

  try {
    await session.withTransaction(async () => {
      const story = await StoryModel.findOne({ id: storyId }).select("id likes").session(session).lean();
      if (!story) throw new StoryEngagementAdminError("story-not-found");

      if (action === "reconcileLikes") {
        const genuineLikes = await StoryLikeModel.countDocuments({ storyId }).session(session);
        if (story.likes !== genuineLikes) {
          await StoryModel.updateOne({ id: storyId }, { $set: { likes: genuineLikes } }, { session });
          await StoryEngagementAuditModel.create(
            [
              {
                id: randomUUID(),
                storyId,
                actor: "admin",
                action: "reconcileLikes",
                previousValue: story.likes,
                newValue: genuineLikes,
                reason,
              },
            ],
            { session },
          );
        }
        return;
      }

      const promotion = await StoryEngagementPromotionModel.findOne({ storyId }).session(session).lean();
      const previousViews = promotion?.promotionalViews ?? 0;
      const previousLikes = promotion?.promotionalLikes ?? 0;
      const promotionalViews = values.promotionalViews ?? previousViews;
      const promotionalLikes = values.promotionalLikes ?? previousLikes;

      if (promotionalViews !== previousViews || promotionalLikes !== previousLikes) {
        await StoryEngagementPromotionModel.updateOne(
          { storyId },
          { $set: { promotionalViews, promotionalLikes }, $setOnInsert: { storyId } },
          { upsert: true, session, setDefaultsOnInsert: true },
        );

        const changes: Array<{
          id: string;
          storyId: string;
          actor: "admin";
          action: StoryEngagementAuditAction;
          previousValue: number;
          newValue: number;
          reason: string;
        }> = [];
        if (promotionalViews !== previousViews) {
          changes.push({
            id: randomUUID(),
            storyId,
            actor: "admin",
            action: "promotionalViews",
            previousValue: previousViews,
            newValue: promotionalViews,
            reason,
          });
        }
        if (promotionalLikes !== previousLikes) {
          changes.push({
            id: randomUUID(),
            storyId,
            actor: "admin",
            action: "promotionalLikes",
            previousValue: previousLikes,
            newValue: promotionalLikes,
            reason,
          });
        }
        if (changes.length > 0) await StoryEngagementAuditModel.create(changes, { session });
      }
    });
  } finally {
    await session.endSession();
  }

  return getAdminStoryEngagement(storyId);
}
