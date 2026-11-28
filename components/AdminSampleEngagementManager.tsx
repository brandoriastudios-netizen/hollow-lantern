"use client";

import { useCallback, useEffect, useState } from "react";
import { Story } from "@/lib/types";

type SampleComment = {
  id: string;
  author: string;
  text: string;
  relevanceNote: string;
  isSample: true;
  createdAt: string;
};

type SampleEngagement = {
  story: {
    id: string;
    title: string;
    category: string;
    subcategory: string;
    context: string;
  };
  sampleViews: number;
  sampleLikes: number;
  comments: SampleComment[];
};

async function requestSampleEngagement(storyId: string, init?: RequestInit): Promise<SampleEngagement> {
  const response = await fetch(
    `/api/admin/sample-engagement/${encodeURIComponent(storyId)}`,
    { cache: "no-store", ...init },
  );
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update sample engagement.");
  }
  return response.json();
}

export default function AdminSampleEngagementManager({ stories }: { stories: Story[] }) {
  const [storyId, setStoryId] = useState(stories[0]?.id ?? "");
  const [data, setData] = useState<SampleEngagement | null>(null);
  const [sampleViews, setSampleViews] = useState("0");
  const [sampleLikes, setSampleLikes] = useState("0");
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [relevanceNote, setRelevanceNote] = useState("");
  const [editingId, setEditingId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!stories.some(story => story.id === storyId)) setStoryId(stories[0]?.id ?? "");
  }, [stories, storyId]);

  const refresh = useCallback(async () => {
    if (!storyId) {
      setData(null);
      return;
    }
    try {
      const current = await requestSampleEngagement(storyId);
      setData(current);
      setSampleViews(String(current.sampleViews));
      setSampleLikes(String(current.sampleLikes));
      setError("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load sample engagement.");
    }
  }, [storyId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const saveCounts = async () => {
    const views = Number(sampleViews);
    const likes = Number(sampleLikes);
    if (
      !Number.isSafeInteger(views) || views < 0 || views > 1_000_000_000 ||
      !Number.isSafeInteger(likes) || likes < 0 || likes > 1_000_000_000
    ) {
      setError("Enter whole-number counts between 0 and 1,000,000,000.");
      return;
    }
    await updateCounts(views, likes);
  };

  async function updateCounts(views: number, likes: number) {
    if (!storyId || busy) return;
    setBusy(true);
    setError("");
    try {
      const current = await requestSampleEngagement(storyId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleViews: views, sampleLikes: likes }),
      });
      setData(current);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save sample counts.");
    } finally {
      setBusy(false);
    }
  }

  async function saveComment() {
    if (!storyId || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/sample-engagement/${encodeURIComponent(storyId)}/comments${editingId ? `/${encodeURIComponent(editingId)}` : ""}`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ author, text, relevanceNote }),
        },
      );
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save sample comment.");
      }
      setAuthor("");
      setText("");
      setRelevanceNote("");
      setEditingId("");
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save sample comment.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteComment(commentId: string) {
    if (!storyId || busy || !window.confirm("Delete this admin-only sample comment?")) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/sample-engagement/${encodeURIComponent(storyId)}/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to delete sample comment.");
      }
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to delete sample comment.");
    } finally {
      setBusy(false);
    }
  }

  function editComment(comment: SampleComment) {
    setEditingId(comment.id);
    setAuthor(comment.author);
    setText(comment.text);
    setRelevanceNote(comment.relevanceNote);
  }

  return (
    <section>
      <h2 className="ah">Admin-only sample engagement preview</h2>
      <p className="ms">Sample counts and comments are stored in MongoDB for this private preview only. They are never added to public reader activity.</p>
      {stories.length === 0 ? (
        <p className="ms">Publish a story before managing its sample preview.</p>
      ) : (
        <>
          <label className="fl">
            Story
            <select value={storyId} onChange={event => {
              setStoryId(event.target.value);
              setEditingId("");
              setAuthor("");
              setText("");
              setRelevanceNote("");
            }}>
              {stories.map(story => <option key={story.id} value={story.id}>{story.title}</option>)}
            </select>
          </label>
          {data?.story.id === storyId && (
            <>
              <p className="ms"><b>Private preview:</b> {data.story.title} · {data.story.category} / {data.story.subcategory}</p>
              <p className="ms">{data.story.context || "No synopsis or story text is available for context."}</p>
              <div className="fr">
                <label className="fl">Sample views<input type="number" min="0" max="1000000000" step="1" value={sampleViews} onChange={event => setSampleViews(event.target.value)}/></label>
                <label className="fl">Sample likes<input type="number" min="0" max="1000000000" step="1" value={sampleLikes} onChange={event => setSampleLikes(event.target.value)}/></label>
              </div>
              <button className="btn full ab" disabled={busy} onClick={() => void saveCounts()}>Save preview counts</button>

              <h3 className="ah">{editingId ? "Edit sample comment" : "Add sample comment"}</h3>
              <label className="fl">Display name<input value={author} maxLength={80} onChange={event => setAuthor(event.target.value)}/></label>
              <label className="fl">Comment<textarea value={text} maxLength={1000} onChange={event => setText(event.target.value)}/></label>
              <label className="fl">Why it fits this story<textarea value={relevanceNote} maxLength={300} onChange={event => setRelevanceNote(event.target.value)} placeholder="Refer to story events, characters, or tone"/></label>
              <button className="btn full ab" disabled={busy || !author.trim() || !text.trim() || relevanceNote.trim().length < 10} onClick={() => void saveComment()}>
                {editingId ? "Save edited comment" : "Add sample comment"}
              </button>
              {editingId && <button className="btn full" disabled={busy} onClick={() => {setEditingId("");setAuthor("");setText("");setRelevanceNote("")}}>Cancel edit</button>}

              <h3 className="ah">Saved sample comments ({data.comments.length})</h3>
              {data.comments.map(comment => (
                <div className="ci" key={comment.id}>
                  <div className="cb">
                    <b>{comment.author} · Sample</b>
                    <small>{comment.createdAt ? new Date(comment.createdAt).toLocaleString() : "Time unavailable"}</small>
                    <p>{comment.text}</p>
                    <small>Story fit: {comment.relevanceNote}</small>
                    <button disabled={busy} onClick={() => editComment(comment)}>Edit</button>
                    <button disabled={busy} onClick={() => void deleteComment(comment.id)}>Delete</button>
                  </div>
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
