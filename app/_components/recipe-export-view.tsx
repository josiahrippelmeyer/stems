type ExportComponent = {
  componentName: string;
  stemsNeeded: number;
  unit: string;
  imageUrl: string | null;
};

type ExportLineItem = {
  id: string;
  recipeId: string;
  recipeName: string;
  recipeNotes: string | null;
  quantity: number;
  components: ExportComponent[];
};

export type ExportEvent = {
  name: string;
  date: string;
  lineItems: ExportLineItem[];
};

function formatStems(count: number, unit: string) {
  const formatted = count % 1 === 0 ? count.toString() : count.toFixed(2);
  const label = count === 1 ? unit.replace(/s$/i, "") : unit;
  return `${formatted} ${label}`;
}

function RecipeCard({ lineItem }: { lineItem: ExportLineItem }) {
  const images = lineItem.components.filter((c) => c.imageUrl);

  return (
    <div className="break-inside-avoid mb-10">
      {/* Header */}
      <div className="mb-3">
        <div className="flex items-baseline gap-3">
          <span className="text-sm font-semibold text-zinc-500 tabular-nums">
            {lineItem.quantity}
          </span>
          <h2 className="text-lg font-bold tracking-tight">{lineItem.recipeName}</h2>
        </div>
        {lineItem.recipeNotes && (
          <p className="mt-0.5 ml-8 text-sm text-zinc-500 italic">
            {lineItem.recipeNotes}
          </p>
        )}
      </div>

      {/* Image grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-1 mb-4 ml-8">
          {images.map((c, i) => (
            <div key={i} className="aspect-square rounded-md overflow-hidden bg-zinc-100">
              <img
                src={c.imageUrl!}
                alt={c.componentName}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Component table */}
      <div className="ml-8 rounded-lg border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left px-4 py-2 font-semibold text-zinc-700 text-xs">
                Component Name
              </th>
              <th className="text-right px-4 py-2 font-semibold text-zinc-700 text-xs">
                Per Recipe
              </th>
              <th className="text-right px-4 py-2 font-semibold text-zinc-700 text-xs">
                Total Needed
              </th>
            </tr>
          </thead>
          <tbody>
            {lineItem.components.map((c, i) => (
              <tr key={i} className="border-b border-zinc-100 last:border-b-0">
                <td className="px-4 py-2 font-medium">{c.componentName}</td>
                <td className="px-4 py-2 text-right text-zinc-600">
                  {formatStems(c.stemsNeeded, c.unit)}
                </td>
                <td className="px-4 py-2 text-right text-zinc-600">
                  {formatStems(c.stemsNeeded * lineItem.quantity, c.unit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RecipeExportView({ event }: { event: ExportEvent }) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold tracking-tight">{event.name}</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          {new Date(event.date + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {event.lineItems.map((li) => (
        <RecipeCard key={li.id} lineItem={li} />
      ))}

      {event.lineItems.length === 0 && (
        <p className="text-sm text-zinc-400 text-center py-12">
          No recipes for this event yet.
        </p>
      )}
    </div>
  );
}
