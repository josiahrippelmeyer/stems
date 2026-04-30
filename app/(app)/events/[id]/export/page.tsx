import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventForExport } from "@/lib/db/queries";
import { RecipeExportView } from "@/app/_components/recipe-export-view";
import { PrintButton } from "@/app/_components/print-button";

export default async function ExportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventForExport(id);

  if (!event) notFound();

  return (
    <div className="px-8 py-8">
      <div className="print:hidden flex items-center justify-between mb-6 max-w-2xl mx-auto">
        <Link
          href={`/events/${id}`}
          className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
        >
          &larr; Back to event
        </Link>
        <PrintButton />
      </div>

      <RecipeExportView event={event} />
    </div>
  );
}
