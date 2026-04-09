import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, getRecipes } from "@/lib/db/queries";
import { EventInfoSection } from "@/app/_components/event-info-section";
import { LineItemsSection } from "@/app/_components/line-items-section";
import { ServiceItemsSection } from "@/app/_components/service-items-section";
import { DeleteEventButton } from "@/app/_components/delete-event-button";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) notFound();

  const recipes = await getRecipes();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
          &larr; Back to events
        </Link>
        <DeleteEventButton eventId={event.id} />
      </div>

      <h1 className="text-xl font-bold tracking-tight mt-4">{event.name}</h1>

      <div className="mt-6">
        <EventInfoSection event={event} />
      </div>

      <hr className="my-8 border-zinc-200" />

      <LineItemsSection
        eventId={event.id}
        lineItems={event.lineItems}
        recipes={recipes}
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
