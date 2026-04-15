import Link from "next/link";
import { getUpcomingEvents, getPastEvents } from "@/lib/db/queries";
import { PastEventsToggle } from "@/app/_components/past-events-toggle";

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

type EventWithTotal = {
  id: string;
  name: string;
  date: string;
  location: string | null;
  status: string;
  plannerName: string | null;
  total: number;
};

function EventCard({ event }: { event: EventWithTotal }) {
  const { month, day, weekday } = formatDate(event.date);

  return (
    <Link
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
        <div className="text-sm font-semibold">{formatCurrency(event.total)}</div>
      </div>

      <div className="flex-shrink-0">
        <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status] ?? "bg-zinc-100 text-zinc-600"}`}>
          {STATUS_LABELS[event.status] ?? event.status}
        </span>
      </div>
    </Link>
  );
}

export default async function EventsPage() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Upcoming Events</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{upcoming.length} events</p>
        </div>
        <Link
          href="/events/new"
          className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          + New Event
        </Link>
      </div>

      {upcoming.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
          No upcoming events
        </div>
      )}

      <PastEventsToggle count={past.length}>
        <div className="flex flex-col gap-2.5 opacity-75">
          {past.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </PastEventsToggle>
    </div>
  );
}
