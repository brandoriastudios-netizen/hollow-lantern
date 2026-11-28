import { isAdminRequest } from "@/lib/server/adminSession";
import {
  addStorySampleComment,
  storySampleEngagementErrorResponse,
} from "@/lib/server/storySampleEngagement";

type Context = { params: Promise<{ storyId: string }> };
const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request, { params }: Context) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });
  const { storyId } = await params;
  if (!STORY_ID.test(storyId)) return new Response("Not found.", { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    typeof body.author !== "string" ||
    typeof body.text !== "string" ||
    typeof body.relevanceNote !== "string"
  ) {
    return new Response("Provide an author, comment, and story relevance note.", { status: 400 });
  }

  try {
    const comment = await addStorySampleComment(storyId, body.author, body.text, body.relevanceNote);
    return Response.json(comment, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return storySampleEngagementErrorResponse(error);
  }
}
