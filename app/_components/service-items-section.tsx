"use client";

import { addServiceItem, removeServiceItem } from "@/lib/actions/events";

type ServiceItem = {
  id: string;
  name: string;
  cost: number;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

export function ServiceItemsSection({
  eventId,
  serviceItems,
}: {
  eventId: string;
  serviceItems: ServiceItem[];
}) {
  const serviceTotal = serviceItems.reduce((sum, si) => sum + si.cost, 0);

  return (
    <div>
      <h2 className="text-sm font-semibold mb-3">Service Items</h2>

      {serviceItems.length > 0 ? (
        <div className="rounded-lg border border-zinc-200 overflow-hidden mb-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="text-left px-4 py-2 font-medium text-zinc-500 text-xs">Description</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Cost</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {serviceItems.map((si) => (
                <tr key={si.id} className="border-b border-zinc-100">
                  <td className="px-4 py-2 font-medium">{si.name}</td>
                  <td className="px-4 py-2 text-right font-medium">{formatCurrency(si.cost)}</td>
                  <td className="px-4 py-2">
                    <form action={removeServiceItem}>
                      <input type="hidden" name="id" value={si.id} />
                      <input type="hidden" name="eventId" value={eventId} />
                      <button type="submit" className="text-zinc-400 hover:text-red-500 transition-colors text-xs">
                        ✕
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              <tr className="bg-zinc-50">
                <td className="px-4 py-2 text-right text-xs font-medium text-zinc-500">Subtotal</td>
                <td className="px-4 py-2 text-right font-semibold">{formatCurrency(serviceTotal)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-zinc-400 mb-3">No service items added yet.</p>
      )}

      <form action={addServiceItem} className="flex items-end gap-2">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="flex-1">
          <label className="block text-xs font-medium text-zinc-500 mb-1">Description</label>
          <input
            type="text"
            name="name"
            required
            placeholder="e.g., Delivery & Setup"
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-medium text-zinc-500 mb-1">Cost</label>
          <input
            type="number"
            name="cost"
            min={0}
            step={0.01}
            required
            placeholder="0.00"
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
