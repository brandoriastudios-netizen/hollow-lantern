import { isAdminRequest } from "@/lib/server/adminSession";
import {
  addManagedComment,
  listManagedComments,
  managedEngagementErrorResponse,
  ManagedCommentInput,
} from "@/lib/server/managedEngagement";

type Context = { params: Promise<{ id: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseComment(body: unknown): ManagedCommentInput | null {
  if (
    !isRecord(body) ||
    typeof body.author_name !== "string" ||
    typeof body.content !== "string" ||
    typeof body.display_order !== "number" ||
    (body.avatar_url !== undefined && body.avatar_url !== null && typeof body.avatar_url !== "string") ||
    (body.created_at !== undefined && typeof body.created_at !== "string")
  ) {
    return null;
  }
  const created_at = typeof body.created_at === "string" ? new Date(body.created_at) : undefined;
  if (created_at && Number.isNaN(created_at.getTime())) return null;
  return {
    author_name: body.author_name,
    avatar_url: typeof body.avatar_url === "string" ? body.avatar_url : null,
    content: body.content,
    display_order: body.display_order,
    created_at,
  };
}

export async function GET(_: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  try {
    return Response.json(await listManagedComments(id), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return managedEngagementErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { id } = await params;
  if (!STORY_ID.test(id)) return new Response("Not found.", { status: 404 });

  const input = parseComment(await request.json().catch(() => null));
  if (!input) return new Response("Provide a display name, comment, display order, and valid timestamp.", { status: 400 });
  try {
    return Response.json(await addManagedComment(id, input), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return managedEngagementErrorResponse(error);
  }
}
