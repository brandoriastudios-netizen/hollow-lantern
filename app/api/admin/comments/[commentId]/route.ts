import { isAdminRequest } from "@/lib/server/adminSession";
import {
  commentErrorResponse,
  deleteModeratedComment,
  moderateComment,
} from "@/lib/server/comments";

type Context = { params: Promise<{ commentId: string }> };
const COMMENT_ID = /^[a-zA-Z0-9_-]{1,80}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function PATCH(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { commentId } = await params;
  if (!COMMENT_ID.test(commentId)) return new Response("Not found.", { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    (body.status !== "published" && body.status !== "hidden")
  ) {
    return new Response("Choose published or hidden status.", { status: 400 });
  }

  try {
    const comment = await moderateComment(commentId, body.status);
    return Response.json(comment, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}

export async function DELETE(_: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { commentId } = await params;
  if (!COMMENT_ID.test(commentId)) return new Response("Not found.", { status: 404 });

  try {
    await deleteModeratedComment(commentId);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}
