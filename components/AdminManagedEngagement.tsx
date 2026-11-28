"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Story } from "@/lib/types";
import EngagementStats from "./EngagementStats";

type Engagement = {
  story_id: string;
  likes: number;
  views: number;
  updated_at: string | null;
  has_override: boolean;
};

type ManagedComment = {
  id: string;
  author_name: string;
  avatar_url: string | null;
  content: string;
  display_order: number;
  created_at: string;
  updated_at: string;
};

const MAX_COUNT = 1_000_000_000;

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  if (!response.ok) {
    const message = (await response.text()).trim();
    throw new Error(message || "The managed engagement request failed.");
  }
  return response.json() as Promise<T>;
}

function localDateTime(value?: string) {
  const date = value ? new Date(value) : new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}

export default function AdminManagedEngagement({ stories }: { stories: Story[] }) {
  const [storyId, setStoryId] = useState(stories[0]?.id ?? "");
  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [comments, setComments] = useState<ManagedComment[]>([]);
  const [likes, setLikes] = useState("0");
  const [views, setViews] = useState("0");
  const [authorName, setAuthorName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [content, setContent] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [createdAt, setCreatedAt] = useState(localDateTime());
  const [editingId, setEditingId] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const latestLoad = useRef(0);

  useEffect(() => {
    if (!stories.some(story => story.id === storyId)) setStoryId(stories[0]?.id ?? "");
  }, [stories, storyId]);

  const refresh = useCallback(async () => {
    const requestId = ++latestLoad.current;
    if (!storyId) {
      setEngagement(null);
      setComments([]);
      return;
    }
    setLoading(true);
    try {
      const encodedId = encodeURIComponent(storyId);
      const [current, savedComments] = await Promise.all([
        requestJson<Engagement>(`/api/admin/stories/${encodedId}/engagement`),
        requestJson<ManagedComment[]>(`/api/admin/stories/${encodedId}/comments`),
      ]);
      if (requestId !== latestLoad.current) return;
      setEngagement(current);
      setComments(savedComments);
      setLikes(String(current.likes));
      setViews(String(current.views));
      setError("");
    } catch (requestError) {
      if (requestId === latestLoad.current) setError(getErrorMessage(requestError));
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, [storyId]);

  useEffect(() => {
    void refresh();
    return () => {
      latestLoad.current += 1;
    };
  }, [refresh]);

  function resetEditor() {
    setEditingId("");
    setAuthorName("");
    setAvatarUrl("");
    setContent("");
    setDisplayOrder(String(comments.length));
    setCreatedAt(localDateTime());
  }

  async function saveEngagement() {
    const parsedLikes = Number(likes);
    const parsedViews = Number(views);
    if (
      !Number.isSafeInteger(parsedLikes) || parsedLikes < 0 || parsedLikes > MAX_COUNT ||
      !Number.isSafeInteger(parsedViews) || parsedViews < 0 || parsedViews > MAX_COUNT
    ) {
      setError("Enter whole-number likes and views between 0 and 1,000,000,000.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await requestJson<Engagement>(
        `/api/admin/stories/${encodeURIComponent(storyId)}/engagement`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ likes: parsedLikes, views: parsedViews }),
        },
      );
      setEngagement(updated);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function saveComment() {
    if (!authorName.trim() || !content.trim()) {
      setError("Enter a display name and comment.");
      return;
    }
    const order = Number(displayOrder);
    if (!Number.isSafeInteger(order) || order < 0 || order > MAX_COUNT) {
      setError("Display order must be a non-negative whole number.");
      return;
    }
    const timestamp = new Date(createdAt);
    if (Number.isNaN(timestamp.getTime())) {
      setError("Enter a valid comment timestamp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await requestJson(
        `/api/admin/stories/${encodeURIComponent(storyId)}/comments${editingId ? `/${encodeURIComponent(editingId)}` : ""}`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            author_name: authorName,
            avatar_url: avatarUrl.trim() || null,
            content,
            display_order: order,
            created_at: timestamp.toISOString(),
          }),
        },
      );
      resetEditor();
      await refresh();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function deleteComment(commentId: string) {
    if (busy || !window.confirm("Delete this managed comment?")) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(
        `/api/admin/stories/${encodeURIComponent(storyId)}/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" },
      );
      if (editingId === commentId) resetEditor();
      await refresh();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function beginEdit(comment: ManagedComment) {
    setEditingId(comment.id);
    setAuthorName(comment.author_name);
    setAvatarUrl(comment.avatar_url ?? "");
    setContent(comment.content);
    setDisplayOrder(String(comment.display_order));
    setCreatedAt(localDateTime(comment.created_at));
  }

  const selectedStory = stories.find(story => story.id === storyId);
  const managed = !!engagement?.has_override || comments.length > 0;

  return (
    <section>
      <h2 className="ah">Managed engagement and comments</h2>
      <p className="ms">Hand-written comments and manually set counts are stored in MongoDB. Managed activity is identified to visitors with a red dot; normal reader activity has a green dot.</p>
      {stories.length === 0 ? (
        <p className="ms">Publish a story before managing engagement.</p>
      ) : (
        <>
          <label className="fl">
            Story
            <select value={storyId} disabled={busy} onChange={event => {
              setStoryId(event.target.value);
              resetEditor();
            }}>
              {stories.map(story => <option key={story.id} value={story.id}>{story.title}</option>)}
            </select>
          </label>
          {loading && <p className="ms" role="status">Loading managed engagement…</p>}
          {engagement?.story_id === storyId && (
            <>
              <h3 className="ah">Likes and views</h3>
              <div className="fr">
                <label className="fl">Likes<input type="number" min="0" max={MAX_COUNT} step="1" value={likes} onChange={event => setLikes(event.target.value)}/></label>
                <label className="fl">Views<input type="number" min="0" max={MAX_COUNT} step="1" value={views} onChange={event => setViews(event.target.value)}/></label>
              </div>
              <button className="btn full ab" disabled={busy} onClick={() => void saveEngagement()}>Save engagement</button>
              <p className="ms">
                {engagement.updated_at
                  ? `Last updated ${new Date(engagement.updated_at).toLocaleString()}`
                  : "Using the story’s current reader counts until you save an override."}
              </p>

              <h3 className="ah">{editingId ? "Edit managed comment" : "Add a managed comment"}</h3>
              <label className="fl">Display name<input value={authorName} maxLength={80} onChange={event => setAuthorName(event.target.value)}/></label>
              <label className="fl">Avatar URL (optional)<input type="url" value={avatarUrl} maxLength={2048} onChange={event => setAvatarUrl(event.target.value)} placeholder="https://…"/></label>
              <label className="fl">Comment<textarea value={content} maxLength={1000} onChange={event => setContent(event.target.value)}/></label>
              <div className="fr">
                <label className="fl">Display order<input type="number" min="0" max={MAX_COUNT} step="1" value={displayOrder} onChange={event => setDisplayOrder(event.target.value)}/></label>
                <label className="fl">Timestamp<input type="datetime-local" value={createdAt} onChange={event => setCreatedAt(event.target.value)}/></label>
              </div>
              <button className="btn full ab" disabled={busy || !authorName.trim() || !content.trim()} onClick={() => void saveComment()}>
                {editingId ? "Save edited comment" : "Add comment"}
              </button>
              {editingId && <button className="btn full" disabled={busy} onClick={resetEditor}>Cancel edit</button>}

              <h3 className="ah">Managed comments ({comments.length})</h3>
              {comments.length === 0 ? <p className="ms">No managed comments yet.</p> : comments.map(comment => (
                <div className="ci" key={comment.id}>
                  <div className="av">{comment.avatar_url ? <img src={comment.avatar_url} alt="" /> : comment.author_name[0]?.toUpperCase()}</div>
                  <div className="cb">
                    <b>{comment.author_name}</b>
                    <small>{new Date(comment.created_at).toLocaleString()} · Order {comment.display_order}</small>
                    <p>{comment.content}</p>
                    <button type="button" disabled={busy} onClick={() => beginEdit(comment)}>Edit</button>
                    <button type="button" disabled={busy} onClick={() => void deleteComment(comment.id)}>Delete</button>
                  </div>
                </div>
              ))}

              <h3 className="ah">Public preview</h3>
              <p className="ms">{selectedStory?.title}</p>
              <EngagementStats
                views={Number(views) || 0}
                likes={Number(likes) || 0}
                comments={selectedStory?.comments ?? comments.length}
                managed={managed}
              />
              {comments.slice(0, 3).map(comment => (
                <div className="managed-preview" key={`preview-${comment.id}`}>
                  <b>{comment.author_name}</b><span className="managed-label"><i className="engagement-dot red" aria-hidden="true"/>Managed</span>
                  <p>{comment.content}</p>
                </div>
              ))}
            </>
          )}
          {error && <p className="er" role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}
