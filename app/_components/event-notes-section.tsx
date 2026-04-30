"use client";

import { useState } from "react";
import { updateEventNotes } from "@/lib/actions/events";

export function EventNotesSection({
  eventId,
  initialNotes,
}: {
  eventId: string;
  initialNotes: string | null;
}) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saved, setSaved] = useState(true);

  function handleBlur(e: React.FocusEvent<HTMLTextAreaElement>) {
    const current = notes.trim() || null;
    const original = initialNotes?.trim() || null;
    if (current !== original) {
      e.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div>
      <h2 className="text-sm font-semibold mb-2">Event Notes</h2>
      <form
        action={async (formData) => {
          await updateEventNotes(formData);
          setSaved(true);
        }}
      >
        <input type="hidden" name="id" value={eventId} />
        <textarea
          name="notes"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setSaved(false);
          }}
          onBlur={handleBlur}
          placeholder="Add notes about this event..."
          rows={3}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 resize-y"
        />
        {!saved && (
          <p className="text-[10px] text-zinc-400 mt-0.5">Saves on blur</p>
        )}
      </form>
    </div>
  );
}
