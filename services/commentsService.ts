import { ModeratedStoryComment, PublicStoryComment } from "@/lib/types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  if (!response.ok) {
    const message = (await response.text()).trim();
    throw new Error(message || "The comment request failed.");
  }
  return response.json() as Promise<T>;
}

function jsonBody(value: unknown): Pick<RequestInit, "headers" | "body"> {
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  };
}

export function getComments(storyId: string): Promise<PublicStoryComment[]> {
  return request(`/api/stories/${encodeURIComponent(storyId)}/comments`);
}

export function addComment(storyId: string, text: string): Promise<PublicStoryComment> {
  return request(`/api/stories/${encodeURIComponent(storyId)}/comments`, {
    method: "POST",
    ...jsonBody({ text }),
  });
}

export function setCommentLike(storyId: string, commentId: string, liked: boolean): Promise<PublicStoryComment> {
  return request(
    `/api/stories/${encodeURIComponent(storyId)}/comments/${encodeURIComponent(commentId)}/like`,
    { method: "POST", ...jsonBody({ liked }) },
  );
}

export function deleteOwnComment(storyId: string, commentId: string): Promise<{ ok: true }> {
  return request(
    `/api/stories/${encodeURIComponent(storyId)}/comments/${encodeURIComponent(commentId)}`,
    { method: "DELETE" },
  );
}

export function getModeratedComments(storyIds: string[]): Promise<ModeratedStoryComment[]> {
  const query = storyIds.length
    ? `?storyIds=${encodeURIComponent(storyIds.join(","))}`
    : "";
  return request(`/api/admin/comments${query}`);
}

export function setCommentVisibility(
  commentId: string,
  status: "published" | "hidden",
): Promise<ModeratedStoryComment> {
  return request(`/api/admin/comments/${encodeURIComponent(commentId)}`, {
    method: "PATCH",
    ...jsonBody({ status }),
  });
}

export function deleteModeratedComment(commentId: string): Promise<{ ok: true }> {
  return request(`/api/admin/comments/${encodeURIComponent(commentId)}`, { method: "DELETE" });
}
