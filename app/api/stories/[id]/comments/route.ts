import { getReaderSession } from "@/lib/server/readerSession";
import {
  commentErrorResponse,
  createReaderComment,
  listPublishedComments,
} from "@/lib/server/comments";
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
    const comments = await listPublishedComments(id, reader?.role === "reader" ? reader.userId : null);
    return Response.json(comments, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  try {
    const reader = await getReaderSession();
    if (!reader || reader.role !== "reader") return new Response("Sign in as a reader to comment.", { status: 401 });

    const rateLimit = await checkReaderAuthRateLimit(request, "comment", reader.userId);
    const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json().catch(() => null);
    const text =
      typeof body === "object" && body !== null && !Array.isArray(body) && "text" in body &&
      typeof body.text === "string"
        ? body.text.trim()
        : "";
    if (!text || text.length > 600) {
      return new Response("Comments must be between 1 and 600 characters.", { status: 400 });
    }

    const comment = await createReaderComment(id, reader.userId, reader.name, text);
    return Response.json(comment, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return commentErrorResponse(error);
  }
}
