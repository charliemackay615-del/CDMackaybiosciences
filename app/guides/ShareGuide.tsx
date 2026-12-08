"use client";

import { useState } from "react";

export default function ShareGuide({ title }: { title: string }) {
  const [status, setStatus] = useState("");

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: "A source-linked biology learning guide", url });
        setStatus("Thanks for sharing this guide.");
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") setStatus("Sharing is unavailable right now.");
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Guide link copied. Share it with a biology student or research colleague.");
    } catch {
      setStatus(`Copy this guide link to share: ${url}`);
    }
  }

  return <div className="guide-share"><button className="btn alt" type="button" onClick={() => void share()}>Share this guide</button>{status && <span role="status" aria-live="polite">{status}</span>}</div>;
}
