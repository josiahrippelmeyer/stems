"use client";

import { useState } from "react";
import { updateEvent } from "@/lib/actions/events";
import { EventForm } from "./event-form";

type EventInfo = {
  id: string;
  name: string;
  date: string;
  location: string | null;
  plannerName: string | null;
  status: string;
};

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-purple-100 text-purple-800",
  "proposal-sent": "bg-blue-100 text-blue-800",
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-zinc-100 text-zinc-600",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  "proposal-sent": "Proposal Sent",
  confirmed: "Confirmed",
  completed: "Completed",
};

function formatDisplayDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function EventInfoSection({ event }: { event: EventInfo }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <EventForm
        action={async (formData) => {
          await updateEvent(formData);
          setEditing(false);
        }}
        defaultValues={event}
        submitLabel="Save Changes"
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status] ?? "bg-zinc-100 text-zinc-600"}`}>
          {STATUS_LABELS[event.status] ?? event.status}
        </span>
        <span className="text-sm text-zinc-400">{formatDisplayDate(event.date)}</span>
      </div>

      {event.location && (
        <p className="text-sm text-zinc-500 mt-2">{event.location}</p>
      )}

      {event.plannerName && (
        <p className="text-sm text-zinc-500 mt-1">
          <span className="text-zinc-400">Planner:</span> {event.plannerName}
        </p>
      )}

      <button
        onClick={() => setEditing(true)}
        className="mt-4 text-sm font-medium px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
      >
        Edit Details
      </button>
    </div>
  );
}
