import { notFound } from "next/navigation";
import { getEventByShareToken } from "@/lib/db/queries";
import { RecipeExportView } from "@/app/_components/recipe-export-view";

export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getEventByShareToken(token);

  if (!event) notFound();

  return (
    <div className="px-8 py-8">
      <RecipeExportView event={event} />
      <div className="max-w-2xl mx-auto mt-8 pt-6 border-t border-zinc-100">
        <p className="text-xs text-zinc-300 text-center">
          Shared from Stems
        </p>
      </div>
    </div>
  );
}
