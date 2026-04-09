"use client";

import { addLineItem, removeLineItem } from "@/lib/actions/events";

type LineItem = {
  id: string;
  recipeId: string;
  recipeName: string;
  quantity: number;
  recipeCost: number;
  lineTotal: number;
};

type Recipe = {
  id: string;
  name: string;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

export function LineItemsSection({
  eventId,
  lineItems,
  recipes,
}: {
  eventId: string;
  lineItems: LineItem[];
  recipes: Recipe[];
}) {
  const flowerTotal = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);

  return (
    <div>
      <h2 className="text-sm font-semibold mb-3">Recipe Line Items</h2>

      {lineItems.length > 0 ? (
        <div className="rounded-lg border border-zinc-200 overflow-hidden mb-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="text-left px-4 py-2 font-medium text-zinc-500 text-xs">Recipe</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Qty</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Unit Cost</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Total</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {lineItems.map((li) => (
                <tr key={li.id} className="border-b border-zinc-100">
                  <td className="px-4 py-2 font-medium">{li.recipeName}</td>
                  <td className="px-4 py-2 text-right text-zinc-500">{li.quantity}</td>
                  <td className="px-4 py-2 text-right text-zinc-500">{formatCurrency(li.recipeCost)}</td>
                  <td className="px-4 py-2 text-right font-medium">{formatCurrency(li.lineTotal)}</td>
                  <td className="px-4 py-2">
                    <form action={removeLineItem}>
                      <input type="hidden" name="id" value={li.id} />
                      <input type="hidden" name="eventId" value={eventId} />
                      <button type="submit" className="text-zinc-400 hover:text-red-500 transition-colors text-xs">
                        ✕
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              <tr className="bg-zinc-50">
                <td colSpan={3} className="px-4 py-2 text-right text-xs font-medium text-zinc-500">Subtotal</td>
                <td className="px-4 py-2 text-right font-semibold">{formatCurrency(flowerTotal)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-zinc-400 mb-3">No recipes added yet.</p>
      )}

      <form action={addLineItem} className="flex items-end gap-2">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="flex-1">
          <label className="block text-xs font-medium text-zinc-500 mb-1">Recipe</label>
          <select
            name="recipeId"
            required
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          >
            <option value="">Select a recipe...</option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <div className="w-20">
          <label className="block text-xs font-medium text-zinc-500 mb-1">Qty</label>
          <input
            type="number"
            name="quantity"
            min={1}
            defaultValue={1}
            required
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          />
        </div>
        <button
          type="submit"
          className="bg-zinc-900 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          Add
        </button>
      </form>
    </div>
  );
}
