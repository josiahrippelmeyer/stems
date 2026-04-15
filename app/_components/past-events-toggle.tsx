"use client";

import { useState } from "react";

export function PastEventsToggle({ children, count }: { children: React.ReactNode; count: number }) {
  const [open, setOpen] = useState(false);

  if (count === 0) return null;

  return (
    <div className="mt-10">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
      >
        <span className="transition-transform inline-block" style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}>
          &#9654;
        </span>
        Past Events ({count})
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
