"use client";

import { useState } from "react";
import { createShareLink } from "@/lib/actions/events";

export function ShareButton({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "copied">("idle");

  async function handleShare() {
    setStatus("loading");
    try {
      const token = await createShareLink(eventId);
      const url = `${window.location.origin}/share/${token}`;
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  }

  return (
    <button
      onClick={handleShare}
      disabled={status === "loading"}
      className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors disabled:opacity-50 cursor-pointer"
    >
      {status === "copied" ? "Link copied!" : status === "loading" ? "..." : "Share"}
    </button>
  );
}
