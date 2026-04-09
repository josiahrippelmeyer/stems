import { components } from "@/lib/mock-data";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

const CATEGORY_STYLES: Record<string, string> = {
  flower: "bg-pink-100 text-pink-800",
  greenery: "bg-green-100 text-green-800",
  filler: "bg-amber-100 text-amber-800",
  hardgood: "bg-zinc-100 text-zinc-600",
};

export default function ComponentsPage() {
  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Components</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{components.length} items</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + Add Component
        </button>
      </div>

      <div className="rounded-lg border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Name</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Category</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Color</th>
              <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Stems/Bunch</th>
              <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Cost/Bunch</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Supplier</th>
            </tr>
          </thead>
          <tbody>
            {components.map((comp, i) => (
              <tr
                key={comp.id}
                className={`border-b border-zinc-100 ${i % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}`}
              >
                <td className="px-4 py-2.5 font-medium">{comp.name}</td>
                <td className="px-4 py-2.5">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${CATEGORY_STYLES[comp.category]}`}>
                    {comp.category}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-zinc-500">{comp.color}</td>
                <td className="px-4 py-2.5 text-right text-zinc-500">{comp.stemsPerBunch}</td>
                <td className="px-4 py-2.5 text-right font-medium">{formatCurrency(comp.costPerBunch)}</td>
                <td className="px-4 py-2.5 text-zinc-500">{comp.supplier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
