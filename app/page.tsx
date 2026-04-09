import Link from "next/link";
import { events, getEventTotal } from "@/lib/mock-data";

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

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return {
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate(),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export default function EventsPage() {
  const upcoming = events
    .filter((e) => e.status !== "completed")
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Upcoming Events</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{upcoming.length} events</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Event
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {upcoming.map((event) => {
          const { month, day, weekday } = formatDate(event.date);
          const total = getEventTotal(event);

          return (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="flex items-center gap-5 rounded-lg border border-zinc-200 bg-white px-4 py-3.5 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="w-12 text-center flex-shrink-0">
                <div className="text-[10px] font-semibold text-zinc-400">{month}</div>
                <div className="text-xl font-bold tracking-tight leading-none">{day}</div>
                <div className="text-[10px] text-zinc-400">{weekday}</div>
              </div>

              <div className="w-px h-9 bg-zinc-200 flex-shrink-0" />

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{event.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5 truncate">{event.location}</div>
              </div>

              {event.plannerName ? (
                <div className="text-right flex-shrink-0">
                  <div className="text-[11px] text-zinc-400">Planner</div>
                  <div className="text-xs font-medium">{event.plannerName}</div>
                </div>
              ) : (
                <div className="w-24 flex-shrink-0" />
              )}

              <div className="text-right flex-shrink-0 w-20">
                <div className="text-sm font-semibold">{formatCurrency(total)}</div>
              </div>

              <div className="flex-shrink-0">
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status]}`}>
                  {STATUS_LABELS[event.status]}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
