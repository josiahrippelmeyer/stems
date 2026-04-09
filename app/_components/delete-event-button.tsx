"use client";

import { deleteEvent } from "@/lib/actions/events";

export function DeleteEventButton({ eventId }: { eventId: string }) {
  function handleClick() {
    if (!confirm("Are you sure you want to delete this event? This cannot be undone.")) return;

    const formData = new FormData();
    formData.set("id", eventId);
    deleteEvent(formData);
  }

  return (
    <button
      onClick={handleClick}
      className="text-sm font-medium px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
    >
      Delete
    </button>
  );
}
