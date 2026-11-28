import { getReaderSession } from "@/lib/server/readerSession";
import { commentErrorResponse, setCommentLike } from "@/lib/server/comments";
import {
  checkReaderAuthRateLimit,
  readerAuthRateLimitResponse,
} from "@/lib/server/authRateLimit";

type Context = { params: Promise<{ id: string; commentId: string }> };
const ID = /^[a-zA-Z0-9_-]{1,80}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request, { params }: Context) {
  const { id, commentId } = await params;
  if (!ID.test(id) || !ID.test(commentId)) return new Response("Not found.", { status: 404 });

  try {
    const reader = await getReaderSession();
    if (!reader || reader.role !== "reader") return new Response("Sign in as a reader to like comments.", { status: 401 });

    const rateLimit = await checkReaderAuthRateLimit(request, "comment", reader.userId);
    const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json().catch(() => null);
    if (!isRecord(body) || typeof body.liked !== "boolean") {
      return new Response("Choose whether the comment is liked.", { status: 400 });
    }

    const comment = await setCommentLike(id, commentId, reader.userId, body.liked);
    return Response.json(comment, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}
