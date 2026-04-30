import Link from "next/link";
import { proposals, events } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = proposals.find((p) => p.id === id);

  if (!proposal) notFound();

  const event = events.find((e) => e.id === proposal.eventId);

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/proposals" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to proposals
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{proposal.clientName}</h1>
      <p className="text-sm text-zinc-400 mt-1">{event?.name ?? "Unknown event"}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Proposal details coming soon
      </div>
    </div>
  );
}
