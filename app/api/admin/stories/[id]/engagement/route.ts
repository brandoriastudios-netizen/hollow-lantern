import { isAdminRequest } from "@/lib/server/adminSession";
import {
  getAdminStoryEngagement,
  StoryEngagementAdminError,
  updateAdminStoryEngagement,
} from "@/lib/server/storyEngagementAdmin";
import {
  getManagedEngagement,
  managedEngagementErrorResponse,
  setManagedEngagement,
} from "@/lib/server/managedEngagement";

type Context = { params: Promise<{ id: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;
const MAX_PROMOTIONAL_VALUE = 1_000_000_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function adminEngagementErrorResponse(error: unknown) {
  if (error instanceof StoryEngagementAdminError) {
    return new Response("Story not found.", { status: 404 });
  }

  console.error("Admin story engagement operation failed.", error instanceof Error ? error.name : "UnknownError");
  return new Response("Story engagement is temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(_: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  try {
    const [engagement, managed] = await Promise.all([
      getAdminStoryEngagement(id),
      getManagedEngagement(id),
    ]);
    return Response.json({ ...engagement, ...managed }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof StoryEngagementAdminError) return adminEngagementErrorResponse(error);
    return managedEngagementErrorResponse(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    typeof body.likes !== "number" ||
    !Number.isSafeInteger(body.likes) ||
    body.likes < 0 ||
    body.likes > MAX_PROMOTIONAL_VALUE ||
    typeof body.views !== "number" ||
    !Number.isSafeInteger(body.views) ||
    body.views < 0 ||
    body.views > MAX_PROMOTIONAL_VALUE
  ) {
    return new Response("Provide non-negative whole-number likes and views up to 1,000,000,000.", {
      status: 400,
    });
  }

  try {
    const engagement = await setManagedEngagement(id, body.likes, body.views);
    return Response.json(engagement, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return managedEngagementErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || typeof body.reason !== "string") {
    return new Response("Provide a reason for the adjustment.", { status: 400 });
  }
  const reason = body.reason.trim();
  if (reason.length < 3 || reason.length > 300) {
    return new Response("The reason must be between 3 and 300 characters.", { status: 400 });
  }

  try {
    if (body.action === "reconcileLikes") {
      const engagement = await updateAdminStoryEngagement(id, "reconcileLikes", {}, reason);
      return Response.json(engagement, { headers: { "Cache-Control": "no-store" } });
    }

    if (
      body.action !== "setPromotional" ||
      typeof body.promotionalViews !== "number" ||
      !Number.isSafeInteger(body.promotionalViews) ||
      body.promotionalViews < 0 ||
      body.promotionalViews > MAX_PROMOTIONAL_VALUE ||
      typeof body.promotionalLikes !== "number" ||
      !Number.isSafeInteger(body.promotionalLikes) ||
      body.promotionalLikes < 0 ||
      body.promotionalLikes > MAX_PROMOTIONAL_VALUE
    ) {
      return new Response("Provide valid promotional view and like figures.", { status: 400 });
    }

    const engagement = await updateAdminStoryEngagement(
      id,
      "setPromotional",
      {
        promotionalViews: body.promotionalViews,
        promotionalLikes: body.promotionalLikes,
      },
      reason,
    );
    return Response.json(engagement, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return adminEngagementErrorResponse(error);
  }
}
