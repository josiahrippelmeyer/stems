import Link from "next/link";
import { events } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);

  if (!event) notFound();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to events
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{event.name}</h1>
      <p className="text-sm text-zinc-400 mt-1">{event.location}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Event details coming soon
      </div>
    </div>
  );
}
