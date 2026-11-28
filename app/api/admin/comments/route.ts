import { isAdminRequest } from "@/lib/server/adminSession";
import { commentErrorResponse, listCommentsForModeration } from "@/lib/server/comments";

const STORY_ID = /^[a-zA-Z0-9_-]{1,80}$/;

export async function GET(request: Request) {
  if (!await isAdminRequest()) return new Response("Unauthorized.", { status: 401 });

  const query = new URL(request.url).searchParams.get("storyIds");
  const storyIds = query ? [...new Set(query.split(",").filter(Boolean))] : undefined;
  if (storyIds && (storyIds.length > 100 || storyIds.some(id => !STORY_ID.test(id)))) {
    return new Response("Invalid story filter.", { status: 400 });
  }

  try {
    const comments = await listCommentsForModeration(storyIds);
    return Response.json(comments, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return commentErrorResponse(error);
  }
}
