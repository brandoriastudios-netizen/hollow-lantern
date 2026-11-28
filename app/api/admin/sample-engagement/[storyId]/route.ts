import { isAdminRequest } from "@/lib/server/adminSession";
import {
  getStorySampleEngagement,
  setStorySampleEngagement,
  storySampleEngagementErrorResponse,
} from "@/lib/server/storySampleEngagement";

type Context = { params: Promise<{ storyId: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;
const MAX_SAMPLE_VALUE = 1_000_000_000;

export async function GET(_: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { storyId } = await params;
  if (!STORY_ID.test(storyId)) return new Response("Not found.", { status: 404 });

  try {
    const data = await getStorySampleEngagement(storyId);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return storySampleEngagementErrorResponse(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { storyId } = await params;
  if (!STORY_ID.test(storyId)) return new Response("Not found.", { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    !("sampleViews" in body) ||
    !("sampleLikes" in body) ||
    typeof body.sampleViews !== "number" ||
    !Number.isSafeInteger(body.sampleViews) ||
    body.sampleViews < 0 ||
    body.sampleViews > MAX_SAMPLE_VALUE ||
    typeof body.sampleLikes !== "number" ||
    !Number.isSafeInteger(body.sampleLikes) ||
    body.sampleLikes < 0 ||
    body.sampleLikes > MAX_SAMPLE_VALUE
  ) {
    return new Response("Provide valid non-negative sample counts.", { status: 400 });
  }

  try {
    const data = await setStorySampleEngagement(storyId, body.sampleViews, body.sampleLikes);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return storySampleEngagementErrorResponse(error);
  }
}
