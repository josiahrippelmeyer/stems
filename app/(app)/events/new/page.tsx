import Link from "next/link";
import { createEvent } from "@/lib/actions/events";
import { EventForm } from "@/app/_components/event-form";

export default function NewEventPage() {
  return (
    <div className="px-8 py-8 max-w-xl">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to events
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">New Event</h1>
      <p className="text-sm text-zinc-400 mt-1">Only name and date are required. You can add details later.</p>
      <div className="mt-6">
        <EventForm action={createEvent} submitLabel="Create Event" />
      </div>
    </div>
  );
}
