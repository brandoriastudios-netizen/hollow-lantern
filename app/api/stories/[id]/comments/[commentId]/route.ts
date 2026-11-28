import { getReaderSession } from "@/lib/server/readerSession";
import { commentErrorResponse, deleteOwnComment } from "@/lib/server/comments";
import {
  checkReaderAuthRateLimit,
  readerAuthRateLimitResponse,
} from "@/lib/server/authRateLimit";

type Context = { params: Promise<{ id: string; commentId: string }> };
const ID = /^[a-zA-Z0-9_-]{1,80}$/;

export async function DELETE(request: Request, { params }: Context) {
  const { id, commentId } = await params;
  if (!ID.test(id) || !ID.test(commentId)) return new Response("Not found.", { status: 404 });

  try {
    const reader = await getReaderSession();
    if (!reader || reader.role !== "reader") return new Response("Sign in as a reader to delete comments.", { status: 401 });

    const rateLimit = await checkReaderAuthRateLimit(request, "comment", reader.userId);
    const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
    if (rateLimitResponse) return rateLimitResponse;

    await deleteOwnComment(id, commentId, reader.userId);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}
