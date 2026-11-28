import { StoryLikeState } from "@/lib/types";

async function requestLikeState(storyId: string, init?: RequestInit): Promise<StoryLikeState> {
  const response = await fetch(
    `/api/stories/${encodeURIComponent(storyId)}/likes`,
    { cache: "no-store", ...init },
  );
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update story likes.");
  }
  return response.json();
}

export function getStoryLikeState(storyId: string) {
  return requestLikeState(storyId);
}

export function setStoryLiked(storyId: string, liked: boolean) {
  return requestLikeState(storyId, { method: liked ? "POST" : "DELETE" });
}
