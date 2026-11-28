import { isAdminRequest } from "@/lib/server/adminSession";
import {
  deleteManagedComment,
  editManagedComment,
  managedEngagementErrorResponse,
  ManagedCommentPatch,
} from "@/lib/server/managedEngagement";

type Context = { params: Promise<{ id: string; commentId: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;
const COMMENT_ID = /^[a-f\d]{24}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePatch(body: unknown): ManagedCommentPatch | null {
  if (!isRecord(body)) return null;
  const patch: ManagedCommentPatch = {};
  if ("author_name" in body) {
    if (typeof body.author_name !== "string") return null;
    patch.author_name = body.author_name;
  }
  if ("content" in body) {
    if (typeof body.content !== "string") return null;
    patch.content = body.content;
  }
  if ("avatar_url" in body) {
    if (body.avatar_url !== null && typeof body.avatar_url !== "string") return null;
    patch.avatar_url = body.avatar_url;
  }
  if ("display_order" in body) {
    if (typeof body.display_order !== "number") return null;
    patch.display_order = body.display_order;
  }
  if ("created_at" in body) {
    if (typeof body.created_at !== "string") return null;
    patch.created_at = new Date(body.created_at);
    if (Number.isNaN(patch.created_at.getTime())) return null;
  }
  return Object.keys(patch).length > 0 ? patch : null;
}

export async function PATCH(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id, commentId } = await params;
  if (!STORY_ID.test(id) || !COMMENT_ID.test(commentId)) return new Response("Not found.", { status: 404 });

  const patch = parsePatch(await request.json().catch(() => null));
  if (!patch) return new Response("Provide at least one valid comment field.", { status: 400 });
  try {
    return Response.json(await editManagedComment(id, commentId, patch), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return managedEngagementErrorResponse(error);
  }
}

export async function DELETE(_: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id, commentId } = await params;
  if (!STORY_ID.test(id) || !COMMENT_ID.test(commentId)) return new Response("Not found.", { status: 404 });

  try {
    await deleteManagedComment(id, commentId);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return managedEngagementErrorResponse(error);
  }
}
