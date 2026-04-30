import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, getComponentsForSearch } from "@/lib/db/queries";
import { EventInfoSection } from "@/app/_components/event-info-section";
import { EventNotesSection } from "@/app/_components/event-notes-section";
import { RecipeTabsSection } from "@/app/_components/recipe-tabs-section";
import { ServiceItemsSection } from "@/app/_components/service-items-section";
import { DeleteEventButton } from "@/app/_components/delete-event-button";
import { ShareButton } from "@/app/_components/share-button";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, componentOptions] = await Promise.all([getEvent(id), getComponentsForSearch()]);

  if (!event) notFound();

  return (
    <div className="px-8 py-8 max-w-3/4">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
          &larr; Back to events
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/events/${event.id}/export`}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            Export
          </Link>
          <ShareButton eventId={event.id} />
          <DeleteEventButton eventId={event.id} />
        </div>
      </div>

      <h1 className="text-xl font-bold tracking-tight mt-4">{event.name}</h1>

      <div className="mt-6">
        <EventInfoSection event={event} />
      </div>

      <hr className="my-8 border-zinc-200" />

      <EventNotesSection eventId={event.id} initialNotes={event.notes} />

      <hr className="my-8 border-zinc-200" />

      <RecipeTabsSection
        eventId={event.id}
        lineItems={event.lineItems}
        componentOptions={componentOptions}
      />

      <hr className="my-8 border-zinc-200" />

      <ServiceItemsSection
        eventId={event.id}
        serviceItems={event.serviceItems}
      />

      <hr className="my-8 border-zinc-200" />

      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold">Event Total</span>
        <span className="text-lg font-bold">{formatCurrency(event.total)}</span>
      </div>
    </div>
  );
}
