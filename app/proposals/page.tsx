import Link from "next/link";
import { proposals, events, getEventTotal } from "@/lib/mock-data";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-purple-100 text-purple-800",
  sent: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function ProposalsPage() {
  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Proposals</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{proposals.length} proposals</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Proposal
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {proposals.map((proposal) => {
          const event = events.find((e) => e.id === proposal.eventId);
          const total = event ? getEventTotal(event) : 0;

          return (
            <Link
              key={proposal.id}
              href={`/proposals/${proposal.id}`}
              className="flex items-center gap-5 rounded-lg border border-zinc-200 bg-white px-5 py-4 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{proposal.clientName}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{event?.name ?? "Unknown event"}</div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-xs text-zinc-400">
                  {proposal.dateSent ? formatDate(proposal.dateSent) : "Not sent"}
                </div>
              </div>

              <div className="text-right flex-shrink-0 w-20">
                <div className="text-sm font-semibold">{formatCurrency(total)}</div>
              </div>

              <div className="flex-shrink-0">
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[proposal.status]}`}>
                  {STATUS_LABELS[proposal.status]}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
