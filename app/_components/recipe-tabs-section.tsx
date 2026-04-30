"use client";

import { useState, useRef } from "react";
import {
  createRecipeForEvent,
  updateRecipeName,
  updateRecipeNotes,
  updateLineItemQuantity,
  addRecipeComponent,
  updateRecipeComponent,
  removeRecipeComponent,
  removeRecipeFromEvent,
} from "@/lib/actions/recipes";
import { ImageUploadButton } from "./image-upload-button";

type RecipeComponentItem = {
  id: string;
  componentId: string;
  componentName: string;
  category: string;
  stemsNeeded: number;
  bunchSize: number;
  costPerUnit: number;
  costPerBunch: number;
  imageUrl: string | null;
  markup: number;
  markedUpCostPerUnit: number;
  lineCost: number;
};

type LineItem = {
  id: string;
  recipeId: string;
  recipeName: string;
  recipeNotes: string | null;
  quantity: number;
  recipeCost: number;
  lineTotal: number;
  components: RecipeComponentItem[];
};

type ComponentOption = {
  id: string;
  name: string;
  category: string;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

const CATEGORY_STYLES: Record<string, string> = {
  flowers: "bg-pink-100 text-pink-800",
  greenery: "bg-green-100 text-green-800",
  fee: "bg-amber-100 text-amber-800",
  hardgoods: "bg-zinc-100 text-zinc-600",
  rentals: "bg-blue-100 text-blue-800",
};

function EditableStemsCell({
  recipeCompId,
  eventId,
  initialValue,
}: {
  recipeCompId: string;
  eventId: string;
  initialValue: number;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initialValue);

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="text-zinc-500 hover:text-zinc-900 hover:underline transition-colors cursor-pointer"
      >
        {value}
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await updateRecipeComponent(formData);
        setEditing(false);
      }}
    >
      <input type="hidden" name="id" value={recipeCompId} />
      <input type="hidden" name="eventId" value={eventId} />
      <input
        type="number"
        name="stemsNeeded"
        min={0.01}
        step="any"
        value={value}
        onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
        onBlur={(e) => e.currentTarget.form?.requestSubmit()}
        autoFocus
        className="w-16 rounded border border-zinc-300 px-1.5 py-0.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
      />
    </form>
  );
}

function AddComponentRow({
  recipeId,
  eventId,
  componentOptions,
}: {
  recipeId: string;
  eventId: string;
  componentOptions: ComponentOption[];
}) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = search
    ? componentOptions.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 15)
    : [];

  function selectComponent(comp: ComponentOption) {
    setSelectedId(comp.id);
    setSearch(comp.name);
    setShowDropdown(false);
  }

  return (
    <form
      action={addRecipeComponent}
      onSubmit={() => {
        setTimeout(() => {
          setSearch("");
          setSelectedId("");
        }, 0);
      }}
      className="flex items-end gap-2 mt-3"
    >
      <input type="hidden" name="recipeId" value={recipeId} />
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="componentId" value={selectedId} />

      <div className="flex-1 relative">
        <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Component</label>
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelectedId("");
            setShowDropdown(true);
          }}
          onFocus={() => search && setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
          placeholder="Search components..."
          className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        />
        {showDropdown && filtered.length > 0 && (
          <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectComponent(c)}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-zinc-50 flex items-center justify-between"
              >
                <span>{c.name}</span>
                <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full capitalize ${CATEGORY_STYLES[c.category] ?? "bg-zinc-100 text-zinc-600"}`}>
                  {c.category}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="w-20">
        <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Stems</label>
        <input
          type="number"
          name="stemsNeeded"
          min={0.01}
          step="any"
          defaultValue={1}
          required
          className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        />
      </div>

      <button
        type="submit"
        disabled={!selectedId}
        className="bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        Add
      </button>
    </form>
  );
}

type EventComponent = {
  componentId: string;
  componentName: string;
  category: string;
  imageUrl: string | null;
};

function QuickAddGrid({
  components,
  recipeId,
  eventId,
  currentComponentIds,
}: {
  components: EventComponent[];
  recipeId: string;
  eventId: string;
  currentComponentIds: Set<string>;
}) {
  const available = components.filter(
    (c) => c.imageUrl && !currentComponentIds.has(c.componentId),
  );

  if (available.length === 0) return null;

  return (
    <div className="mt-3">
      <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Quick Add</label>
      <div className="flex flex-wrap gap-1.5">
        {available.map((c) => (
          <div key={c.componentId} className="relative group/qa">
            <form action={addRecipeComponent}>
              <input type="hidden" name="recipeId" value={recipeId} />
              <input type="hidden" name="eventId" value={eventId} />
              <input type="hidden" name="componentId" value={c.componentId} />
              <input type="hidden" name="stemsNeeded" value="1" />
              <button
                type="submit"
                className="relative w-10 h-10 rounded-lg border border-zinc-200 overflow-hidden hover:ring-2 hover:ring-zinc-900/20 hover:border-zinc-300 transition-all"
              >
                <img src={c.imageUrl!} alt={c.componentName} className="w-full h-full object-cover" />
                <div className="hidden group-hover/qa:flex absolute inset-0 bg-black/40 items-center justify-center">
                  <span className="text-white text-lg font-light leading-none">+</span>
                </div>
              </button>
            </form>
            <div className="pointer-events-none hidden group-hover/qa:block absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-50">
              <div className="whitespace-nowrap bg-zinc-900 text-white text-[10px] font-medium px-2 py-1 rounded-md shadow-lg">
                {c.componentName}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecipeNotesField({
  recipeId,
  eventId,
  initialNotes,
}: {
  recipeId: string;
  eventId: string;
  initialNotes: string | null;
}) {
  const [notes, setNotes] = useState(initialNotes ?? "");

  function handleBlur(e: React.FocusEvent<HTMLTextAreaElement>) {
    const current = notes.trim() || null;
    const original = initialNotes?.trim() || null;
    if (current !== original) {
      e.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="mt-4">
      <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Notes</label>
      <form action={updateRecipeNotes}>
        <input type="hidden" name="recipeId" value={recipeId} />
        <input type="hidden" name="eventId" value={eventId} />
        <textarea
          name="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={handleBlur}
          placeholder="Add notes for this recipe..."
          rows={2}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 resize-y"
        />
      </form>
    </div>
  );
}

function RecipeTabContent({
  lineItem,
  eventId,
  componentOptions,
  eventComponents,
}: {
  lineItem: LineItem;
  eventId: string;
  componentOptions: ComponentOption[];
  eventComponents: EventComponent[];
}) {
  const [name, setName] = useState(lineItem.recipeName);
  const [qty, setQty] = useState(lineItem.quantity);

  return (
    <div className="pt-4">
      <div className="flex items-end gap-4 mb-4">
        <div className="flex-1">
          <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Recipe Name</label>
          <form action={updateRecipeName}>
            <input type="hidden" name="recipeId" value={lineItem.recipeId} />
            <input type="hidden" name="eventId" value={eventId} />
            <input
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={(e) => {
                if (name !== lineItem.recipeName) {
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
            />
          </form>
        </div>

        <div className="w-20">
          <label className="block text-[10px] font-medium text-zinc-400 mb-0.5">Quantity</label>
          <form action={updateLineItemQuantity}>
            <input type="hidden" name="lineItemId" value={lineItem.id} />
            <input type="hidden" name="eventId" value={eventId} />
            <input
              type="number"
              name="quantity"
              min={1}
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value, 10) || 1)}
              onBlur={(e) => {
                if (qty !== lineItem.quantity) {
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
            />
          </form>
        </div>

        <form action={removeRecipeFromEvent}>
          <input type="hidden" name="lineItemId" value={lineItem.id} />
          <input type="hidden" name="recipeId" value={lineItem.recipeId} />
          <input type="hidden" name="eventId" value={eventId} />
          <button
            type="submit"
            onClick={(e) => {
              if (!confirm(`Delete "${lineItem.recipeName}"?`)) e.preventDefault();
            }}
            className="text-xs text-zinc-400 hover:text-red-500 transition-colors px-2 py-1.5"
          >
            Delete
          </button>
        </form>
      </div>

      {lineItem.components.length > 0 ? (
        <div className="rounded-lg border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="text-left px-4 py-2 font-medium text-zinc-500 text-xs">Component</th>
                <th className="text-left px-4 py-2 font-medium text-zinc-500 text-xs">Category</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Stems</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Wholesale</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Markup</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Unit Cost</th>
                <th className="text-right px-4 py-2 font-medium text-zinc-500 text-xs">Cost</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {lineItem.components.map((c) => (
                <tr key={c.id} className="border-b border-zinc-100">
                  <td className="px-4 py-2 font-medium">
                    <div className="flex items-center gap-2">
                      <ImageUploadButton componentId={c.componentId} currentUrl={c.imageUrl} size="sm" />
                      <span>{c.componentName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full capitalize ${CATEGORY_STYLES[c.category] ?? "bg-zinc-100 text-zinc-600"}`}>
                      {c.category}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <EditableStemsCell
                      recipeCompId={c.id}
                      eventId={eventId}
                      initialValue={c.stemsNeeded}
                    />
                  </td>
                  <td className="px-4 py-2 text-right text-zinc-400">{formatCurrency(c.costPerUnit)}</td>
                  <td className="px-4 py-2 text-right text-zinc-400">{c.markup}x</td>
                  <td className="px-4 py-2 text-right text-zinc-500">{formatCurrency(c.markedUpCostPerUnit)}</td>
                  <td className="px-4 py-2 text-right font-medium">{formatCurrency(c.lineCost)}</td>
                  <td className="px-4 py-2">
                    <form action={removeRecipeComponent}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="eventId" value={eventId} />
                      <button
                        type="submit"
                        className="text-zinc-400 hover:text-red-500 transition-colors text-xs"
                      >
                        ✕
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              <tr className="bg-zinc-50">
                <td colSpan={6} className="px-4 py-2 text-right text-xs font-medium text-zinc-500">
                  Recipe cost
                </td>
                <td className="px-4 py-2 text-right font-semibold">
                  {formatCurrency(lineItem.recipeCost)}
                </td>
                <td />
              </tr>
              {lineItem.quantity > 1 && (
                <tr className="bg-zinc-50">
                  <td colSpan={6} className="px-4 py-2 text-right text-xs font-medium text-zinc-500">
                    x{lineItem.quantity} total
                  </td>
                  <td className="px-4 py-2 text-right font-bold">
                    {formatCurrency(lineItem.lineTotal)}
                  </td>
                  <td />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-zinc-200 px-4 py-6 text-center text-sm text-zinc-400">
          No components yet. Search and add below.
        </div>
      )}

      <AddComponentRow
        recipeId={lineItem.recipeId}
        eventId={eventId}
        componentOptions={componentOptions}
      />

      <QuickAddGrid
        components={eventComponents}
        recipeId={lineItem.recipeId}
        eventId={eventId}
        currentComponentIds={new Set(lineItem.components.map((c) => c.componentId))}
      />

      <RecipeNotesField
        recipeId={lineItem.recipeId}
        eventId={eventId}
        initialNotes={lineItem.recipeNotes}
      />
    </div>
  );
}

export function RecipeTabsSection({
  eventId,
  lineItems,
  componentOptions,
}: {
  eventId: string;
  lineItems: LineItem[];
  componentOptions: ComponentOption[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const flowerTotal = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);

  const eventComponents: EventComponent[] = [];
  const seen = new Set<string>();
  for (const li of lineItems) {
    for (const c of li.components) {
      if (!seen.has(c.componentId)) {
        seen.add(c.componentId);
        eventComponents.push({
          componentId: c.componentId,
          componentName: c.componentName,
          category: c.category,
          imageUrl: c.imageUrl,
        });
      }
    }
  }

  const safeIndex = Math.min(activeIndex, Math.max(lineItems.length - 1, 0));

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold">Recipes</h2>
        <span className="text-sm font-semibold">{formatCurrency(flowerTotal)}</span>
      </div>

      <div className="flex items-center gap-1 border-b border-zinc-200 overflow-x-auto overflow-y-hidden">
        {lineItems.map((li, i) => (
          <button
            key={li.id}
            onClick={() => setActiveIndex(i)}
            className={`px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              i === safeIndex
                ? "border-zinc-900 text-zinc-900"
                : "border-transparent text-zinc-400 hover:text-zinc-600"
            }`}
          >
            {li.recipeName}
            {li.quantity > 1 && (
              <span className="ml-1.5 text-[10px] font-medium bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded-full">
                x{li.quantity}
              </span>
            )}
          </button>
        ))}

        <form action={createRecipeForEvent}>
          <input type="hidden" name="eventId" value={eventId} />
          <button
            type="submit"
            onClick={() => setActiveIndex(lineItems.length)}
            className="px-3 py-2 text-sm text-zinc-300 hover:text-zinc-500 transition-colors border-b-2 border-transparent -mb-px"
          >
            +
          </button>
        </form>
      </div>

      {lineItems.length > 0 && lineItems[safeIndex] ? (
        <RecipeTabContent
          key={lineItems[safeIndex].id}
          lineItem={lineItems[safeIndex]}
          eventId={eventId}
          componentOptions={componentOptions}
          eventComponents={eventComponents}
        />
      ) : lineItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-400 mt-4">
          No recipes yet. Click + to add one.
        </div>
      ) : null}
    </div>
  );
}
