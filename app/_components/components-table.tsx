"use client";

import { useState } from "react";
import { createComponent, updateComponent, deleteComponent, deleteComponentImage } from "@/lib/actions/components";
import { ImageUploadButton } from "./image-upload-button";

type Component = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  type: string;
  costPerUnit: number;
  costPerBunch: number;
  imageUrl: string | null;
};

const CATEGORIES = ["flowers", "greenery", "fee", "hardgoods", "rentals"];

const CATEGORY_STYLES: Record<string, string> = {
  flowers: "bg-pink-100 text-pink-800",
  greenery: "bg-green-100 text-green-800",
  fee: "bg-amber-100 text-amber-800",
  hardgoods: "bg-zinc-100 text-zinc-600",
  rentals: "bg-blue-100 text-blue-800",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

const inputClass =
  "w-full rounded border border-zinc-200 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300";


function InlineForm({
  defaults,
  onCancel,
  action,
  submitLabel,
}: {
  defaults?: Component;
  onCancel: () => void;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}) {
  return (
    <tr className="bg-zinc-50 border-b border-zinc-200">
      <td className="px-3 py-2" colSpan={8}>
        <form action={action} className="flex flex-wrap items-end gap-3">
          {defaults?.id && <input type="hidden" name="id" value={defaults.id} />}

          <div className="flex-1 min-w-[160px]">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Name</label>
            <input name="name" required defaultValue={defaults?.name ?? ""} className={inputClass} placeholder="e.g., Garden Rose" />
          </div>

          <div className="w-28">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Category</label>
            <select name="category" required defaultValue={defaults?.category ?? "flowers"} className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="w-24">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Type</label>
            <input name="type" required defaultValue={defaults?.type ?? ""} className={inputClass} placeholder="e.g., stem" />
          </div>

          <div className="w-20">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Qty/Bunch</label>
            <input name="quantity" type="number" min={1} required defaultValue={defaults?.quantity ?? 1} className={inputClass} />
          </div>

          <div className="w-20">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Unit</label>
            <input name="unit" required defaultValue={defaults?.unit ?? ""} className={inputClass} placeholder="e.g., stem" />
          </div>

          <div className="w-24">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Cost/Unit</label>
            <input name="costPerUnit" type="number" min={0} step={0.01} required defaultValue={defaults?.costPerUnit ?? ""} className={inputClass} placeholder="0.00" />
          </div>

          <div className="w-24">
            <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Cost/Bunch</label>
            <input name="costPerBunch" type="number" min={0} step={0.01} required defaultValue={defaults?.costPerBunch ?? ""} className={inputClass} placeholder="0.00" />
          </div>

          <div className="flex gap-1.5">
            <button type="submit" className="bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors">
              {submitLabel}
            </button>
            <button type="button" onClick={onCancel} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}

export function ComponentsTable({ components }: { components: Component[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = search
    ? components.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.category.toLowerCase().includes(search.toLowerCase()) ||
          c.type.toLowerCase().includes(search.toLowerCase())
      )
    : components;

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Components</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{components.length} items{search && `, ${filtered.length} shown`}</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 w-48"
          />
          <button
            onClick={() => { setShowAdd(true); setEditingId(null); }}
            className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            + Add Component
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Name</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Category</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Type</th>
              <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Qty/Bunch</th>
              <th className="text-left px-4 py-2.5 font-medium text-zinc-500 text-xs">Unit</th>
              <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Cost/Unit</th>
              <th className="text-right px-4 py-2.5 font-medium text-zinc-500 text-xs">Cost/Bunch</th>
              <th className="w-20" />
            </tr>
          </thead>
          <tbody>
            {showAdd && (
              <InlineForm
                onCancel={() => setShowAdd(false)}
                action={async (formData) => {
                  await createComponent(formData);
                  setShowAdd(false);
                }}
                submitLabel="Add"
              />
            )}

            {filtered.map((comp, i) =>
              editingId === comp.id ? (
                <InlineForm
                  key={comp.id}
                  defaults={comp}
                  onCancel={() => setEditingId(null)}
                  action={async (formData) => {
                    await updateComponent(formData);
                    setEditingId(null);
                  }}
                  submitLabel="Save"
                />
              ) : (
                <tr
                  key={comp.id}
                  className={`border-b border-zinc-100 ${i % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}`}
                >
                  <td className="px-4 py-2.5 font-medium">
                    <div className="flex items-center gap-2">
                      <ImageUploadButton componentId={comp.id} currentUrl={comp.imageUrl} />
                      <span>{comp.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${CATEGORY_STYLES[comp.category] ?? "bg-zinc-100 text-zinc-600"}`}>
                      {comp.category}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500 capitalize">{comp.type}</td>
                  <td className="px-4 py-2.5 text-right text-zinc-500">{comp.quantity}</td>
                  <td className="px-4 py-2.5 text-zinc-500 capitalize">{comp.unit}</td>
                  <td className="px-4 py-2.5 text-right text-zinc-500">{formatCurrency(comp.costPerUnit)}</td>
                  <td className="px-4 py-2.5 text-right font-medium">{formatCurrency(comp.costPerBunch)}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => { setEditingId(comp.id); setShowAdd(false); }}
                        className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
                      >
                        Edit
                      </button>
                      <form action={deleteComponent}>
                        <input type="hidden" name="id" value={comp.id} />
                        <button
                          type="submit"
                          onClick={(e) => {
                            if (!confirm(`Delete "${comp.name}"?`)) e.preventDefault();
                          }}
                          className="text-xs text-zinc-400 hover:text-red-500 transition-colors"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
