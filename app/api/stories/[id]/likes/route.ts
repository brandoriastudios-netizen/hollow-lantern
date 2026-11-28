import { getReaderSession } from "@/lib/server/readerSession";
import {
  getStoryLikeState,
  setReaderStoryLike,
  storyLikeErrorResponse,
} from "@/lib/server/storyLikes";
import {
  checkReaderAuthRateLimit,
  readerAuthRateLimitResponse,
} from "@/lib/server/authRateLimit";

type Context = { params: Promise<{ id: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;

export async function GET(_: Request, { params }: Context) {
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  try {
    const reader = await getReaderSession();
    const state = await getStoryLikeState(id, reader?.role === "reader" ? reader.userId : null);
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return storyLikeErrorResponse(error);
  }
}

async function updateLike(request: Request, context: Context, liked: boolean) {
  const { id } = await context.params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  try {
    const reader = await getReaderSession();
    if (!reader || reader.role !== "reader") {
      return new Response("Sign in as a reader to like stories.", { status: 401 });
    }

    const rateLimit = await checkReaderAuthRateLimit(request, "story-like", reader.userId);
    const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
    if (rateLimitResponse) return rateLimitResponse;

    const state = await setReaderStoryLike(id, reader.userId, liked);
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return storyLikeErrorResponse(error);
  }
}

export async function POST(request: Request, context: Context) {
  return updateLike(request, context, true);
}

export async function DELETE(request: Request, context: Context) {
  return updateLike(request, context, false);
}
