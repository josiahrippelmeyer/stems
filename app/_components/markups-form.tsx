"use client";

import { useState } from "react";
import { updateMarkup } from "@/lib/actions/markups";

type Markup = {
  id: string;
  category: string;
  multiplier: number;
};

const CATEGORY_LABELS: Record<string, string> = {
  flowers: "Flowers",
  greenery: "Greenery",
  hardgoods: "Hardgoods",
  rentals: "Rentals",
  fee: "Fees",
};

const CATEGORY_STYLES: Record<string, string> = {
  flowers: "bg-pink-100 text-pink-800",
  greenery: "bg-green-100 text-green-800",
  fee: "bg-amber-100 text-amber-800",
  hardgoods: "bg-zinc-100 text-zinc-600",
  rentals: "bg-blue-100 text-blue-800",
};

export function MarkupsForm({ markups }: { markups: Markup[] }) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const m of markups) {
      map[m.id] = m.multiplier.toString();
    }
    return map;
  });

  function handleChange(id: string, val: string) {
    setValues((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div className="rounded-lg border border-zinc-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-zinc-50 border-b border-zinc-200">
            <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Category</th>
            <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Multiplier</th>
            <th className="w-20" />
          </tr>
        </thead>
        <tbody>
          {markups.map((m) => {
            const original = m.multiplier.toString();
            const current = values[m.id] ?? original;
            const changed = current !== original;

            return (
              <tr key={m.id} className="border-b border-zinc-100">
                <td className="px-4 py-2.5">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                      CATEGORY_STYLES[m.category] ?? "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {CATEGORY_LABELS[m.category] ?? m.category}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <form
                    action={async (formData) => {
                      await updateMarkup(formData);
                    }}
                    className="flex items-center justify-end gap-2"
                  >
                    <input type="hidden" name="id" value={m.id} />
                    <input
                      type="number"
                      name="multiplier"
                      step="0.001"
                      min="0"
                      value={current}
                      onChange={(e) => handleChange(m.id, e.target.value)}
                      className="w-24 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
                    />
                    <span className="text-xs text-zinc-400">x</span>
                  </form>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <form action={updateMarkup}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="multiplier" value={current} />
                    <button
                      type="submit"
                      disabled={!changed}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors disabled:opacity-0 disabled:pointer-events-none"
                    >
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
