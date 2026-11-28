"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminStoryEngagement as AdminStoryEngagementData, Story } from "@/lib/types";

async function requestEngagement(storyId: string, init?: RequestInit): Promise<AdminStoryEngagementData> {
  const response = await fetch(
    `/api/admin/stories/${encodeURIComponent(storyId)}/engagement`,
    { cache: "no-store", ...init },
  );
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update story engagement.");
  }
  return response.json();
}

function actionLabel(action: AdminStoryEngagementData["audit"][number]["action"]) {
  if (action === "promotionalViews") return "Promotional views";
  if (action === "promotionalLikes") return "Promotional likes";
  return "Genuine likes reconciliation";
}

export default function AdminStoryEngagement({ stories }: { stories: Story[] }) {
  const [storyId, setStoryId] = useState(stories[0]?.id ?? "");
  const [engagement, setEngagement] = useState<AdminStoryEngagementData | null>(null);
  const [promotionalViews, setPromotionalViews] = useState("0");
  const [promotionalLikes, setPromotionalLikes] = useState("0");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!stories.some(story => story.id === storyId)) setStoryId(stories[0]?.id ?? "");
  }, [stories, storyId]);

  const refresh = useCallback(async () => {
    if (!storyId) {
      setEngagement(null);
      return;
    }
    try {
      const current = await requestEngagement(storyId);
      setEngagement(current);
      setPromotionalViews(String(current.promotionalViews));
      setPromotionalLikes(String(current.promotionalLikes));
      setError("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load story engagement.");
    }
  }, [storyId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePromotionalFigures = async () => {
    const views = Number(promotionalViews);
    const likes = Number(promotionalLikes);
    if (!Number.isSafeInteger(views) || views < 0 || !Number.isSafeInteger(likes) || likes < 0) {
      setError("Enter non-negative whole-number promotional figures.");
      return;
    }
    await update({
      action: "setPromotional",
      promotionalViews: views,
      promotionalLikes: likes,
      reason,
    });
  };

  async function update(body: Record<string, string | number>) {
    if (!storyId || busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await requestEngagement(storyId, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setEngagement(updated);
      setPromotionalViews(String(updated.promotionalViews));
      setPromotionalLikes(String(updated.promotionalLikes));
      setReason("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update story engagement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2 className="ah">Story engagement management</h2>
      <p className="ms">Genuine reader likes are counted from authenticated likes. Promotional figures are stored separately for admin review and are not displayed to visitors or included in genuine like counts.</p>
      {stories.length === 0 ? (
        <p className="ms">No stories are available to manage.</p>
      ) : (
        <>
          <label className="fl">
            Story
            <select value={storyId} onChange={event => setStoryId(event.target.value)}>
              {stories.map(story => <option key={story.id} value={story.id}>{story.title}</option>)}
            </select>
          </label>
          {engagement && (
            <>
              <p className="ms">
                Genuine reader likes: <b>{engagement.genuineLikes.toLocaleString()}</b>
                {" · "}Stored story counter: <b>{engagement.storedLikes.toLocaleString()}</b>
              </p>
              {engagement.genuineLikes !== engagement.storedLikes && (
                <button
                  className="btn full ab"
                  disabled={busy || reason.trim().length < 3}
                  onClick={() => void update({ action: "reconcileLikes", reason })}
                >
                  Reconcile stored count to genuine likes
                </button>
              )}
              <h3 className="ah">Promotional figures (not reader activity)</h3>
              <div className="fr">
                <label className="fl">Promotional views<input type="number" min="0" max="1000000000" step="1" value={promotionalViews} onChange={event => setPromotionalViews(event.target.value)}/></label>
                <label className="fl">Promotional likes<input type="number" min="0" max="1000000000" step="1" value={promotionalLikes} onChange={event => setPromotionalLikes(event.target.value)}/></label>
              </div>
              <label className="fl">Reason for adjustment<input value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder="Required for the audit trail"/></label>
              <button
                className="btn full ab"
                disabled={busy || reason.trim().length < 3}
                onClick={() => void savePromotionalFigures()}
              >
                Save promotional figures
              </button>
              <h3 className="ah">Recent audit history</h3>
              {engagement.audit.length === 0 ? (
                <p className="ms">No audited adjustments yet.</p>
              ) : engagement.audit.map((entry, index) => (
                <div className="ci" key={`${entry.action}-${entry.createdAt}-${index}`}>
                  <div className="cb">
                    <b>{actionLabel(entry.action)}: {entry.previousValue.toLocaleString()} → {entry.newValue.toLocaleString()}</b>
                    <small>{entry.actor} · {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : "Time unavailable"}</small>
                    <p>{entry.reason}</p>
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
