"use client";

import { useState } from "react";

async function copyLink(url: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return;
    } catch {
      // Fall through to the legacy clipboard API.
    }
  }

  const input = document.createElement("textarea");
  input.value = url;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  let copied = false;
  try {
    input.select();
    copied = document.execCommand("copy");
  } finally {
    input.remove();
  }
  if (!copied) throw new Error("Copying the story link is not supported in this browser.");
}

export default function ShareStoryButton() {
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href;
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        setMessage("Story shared.");
        return;
      }
      await copyLink(url);
      setMessage("Link copied.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await copyLink(url);
        setMessage("Link copied.");
      } catch {
        setMessage("Unable to share or copy the story link.");
      }
    }
  };

  return (
    <>
      <button className="btn" type="button" onClick={() => void share()}>Share story</button>
      <span role="status" aria-live="polite">{message}</span>
    </>
  );
}
