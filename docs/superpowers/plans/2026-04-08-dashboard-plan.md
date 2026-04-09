# Stems Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a navigable skeleton for Stems — an events-focused dashboard with sidebar navigation, list pages for recipes/proposals/components, and stub detail pages, all powered by hardcoded mock data.

**Architecture:** Next.js 16 App Router with a persistent sidebar layout. A single `lib/mock-data.ts` file holds all types and mock data. The sidebar is a client component (needs `usePathname` for active state); everything else is server components. Dynamic route pages use Next.js 16's async `params`.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4 (CSS-first config), TypeScript

---

### Task 1: Mock Data Types and Data

**Files:**
- Create: `lib/mock-data.ts`

- [ ] **Step 1: Create `lib/mock-data.ts` with types and data**

```typescript
// ---- Types ----

export type Component = {
  id: string;
  name: string;
  category: "flower" | "greenery" | "filler" | "hardgood";
  color: string;
  stemsPerBunch: number;
  costPerBunch: number;
  supplier: string;
};

export type RecipeComponent = {
  componentId: string;
  stemsNeeded: number;
};

export type Recipe = {
  id: string;
  name: string;
  description: string;
  components: RecipeComponent[];
};

export type EventLineItem = {
  recipeId: string;
  quantity: number;
};

export type EventServiceItem = {
  name: string;
  cost: number;
};

export type FloralEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  status: "draft" | "proposal-sent" | "confirmed" | "completed";
  plannerName: string | null;
  lineItems: EventLineItem[];
  serviceItems: EventServiceItem[];
};

export type Proposal = {
  id: string;
  clientName: string;
  eventId: string;
  dateSent: string | null;
  status: "draft" | "sent" | "accepted" | "declined";
};

// ---- Data ----

export const components: Component[] = [
  { id: "c1", name: "Garden Rose", category: "flower", color: "Blush", stemsPerBunch: 12, costPerBunch: 28.0, supplier: "Florabundance" },
  { id: "c2", name: "Ranunculus", category: "flower", color: "White", stemsPerBunch: 10, costPerBunch: 22.0, supplier: "Florabundance" },
  { id: "c3", name: "Dahlia", category: "flower", color: "Burgundy", stemsPerBunch: 5, costPerBunch: 18.0, supplier: "Sun Valley" },
  { id: "c4", name: "Peony", category: "flower", color: "Pink", stemsPerBunch: 8, costPerBunch: 42.0, supplier: "Florabundance" },
  { id: "c5", name: "Anemone", category: "flower", color: "White/Black Center", stemsPerBunch: 10, costPerBunch: 24.0, supplier: "Sun Valley" },
  { id: "c6", name: "Sweet Pea", category: "flower", color: "Lavender", stemsPerBunch: 20, costPerBunch: 16.0, supplier: "Dramm & Echter" },
  { id: "c7", name: "Lisianthus", category: "flower", color: "Cream", stemsPerBunch: 10, costPerBunch: 19.0, supplier: "Sun Valley" },
  { id: "c8", name: "Tulip", category: "flower", color: "Peach", stemsPerBunch: 10, costPerBunch: 14.0, supplier: "Sun Valley" },
  { id: "c9", name: "Seeded Eucalyptus", category: "greenery", color: "Green", stemsPerBunch: 10, costPerBunch: 12.0, supplier: "Florabundance" },
  { id: "c10", name: "Italian Ruscus", category: "greenery", color: "Green", stemsPerBunch: 12, costPerBunch: 10.0, supplier: "Florabundance" },
  { id: "c11", name: "Leather Fern", category: "greenery", color: "Green", stemsPerBunch: 25, costPerBunch: 8.0, supplier: "Dramm & Echter" },
  { id: "c12", name: "Salal", category: "greenery", color: "Green", stemsPerBunch: 25, costPerBunch: 7.5, supplier: "Dramm & Echter" },
  { id: "c13", name: "Baby's Breath", category: "filler", color: "White", stemsPerBunch: 14, costPerBunch: 9.0, supplier: "Sun Valley" },
  { id: "c14", name: "Wax Flower", category: "filler", color: "Pink", stemsPerBunch: 8, costPerBunch: 11.0, supplier: "Florabundance" },
  { id: "c15", name: "Astilbe", category: "filler", color: "Blush", stemsPerBunch: 10, costPerBunch: 15.0, supplier: "Sun Valley" },
  { id: "c16", name: "Floral Foam", category: "hardgood", color: "—", stemsPerBunch: 1, costPerBunch: 4.5, supplier: "OASIS" },
  { id: "c17", name: "Silk Ribbon", category: "hardgood", color: "Ivory", stemsPerBunch: 1, costPerBunch: 12.0, supplier: "Silk & Willow" },
  { id: "c18", name: "Cylinder Vase", category: "hardgood", color: "Clear", stemsPerBunch: 1, costPerBunch: 6.0, supplier: "Accent Décor" },
];

export const recipes: Recipe[] = [
  {
    id: "r1",
    name: "Bridal Bouquet",
    description: "Lush hand-tied bouquet with garden roses, ranunculus, and peonies",
    components: [
      { componentId: "c1", stemsNeeded: 8 },
      { componentId: "c2", stemsNeeded: 6 },
      { componentId: "c4", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 5 },
      { componentId: "c17", stemsNeeded: 1 },
    ],
  },
  {
    id: "r2",
    name: "Bridesmaid Bouquet",
    description: "Smaller complementary bouquet with ranunculus and lisianthus",
    components: [
      { componentId: "c2", stemsNeeded: 5 },
      { componentId: "c7", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 4 },
      { componentId: "c17", stemsNeeded: 1 },
    ],
  },
  {
    id: "r3",
    name: "Guest Table Centerpiece",
    description: "Low arrangement in cylinder vase with dahlias and garden roses",
    components: [
      { componentId: "c3", stemsNeeded: 3 },
      { componentId: "c1", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 3 },
      { componentId: "c10", stemsNeeded: 4 },
      { componentId: "c16", stemsNeeded: 1 },
      { componentId: "c18", stemsNeeded: 1 },
    ],
  },
  {
    id: "r4",
    name: "Head Table Garland",
    description: "Long greenery garland with focal flowers for the head table",
    components: [
      { componentId: "c4", stemsNeeded: 6 },
      { componentId: "c1", stemsNeeded: 8 },
      { componentId: "c2", stemsNeeded: 6 },
      { componentId: "c9", stemsNeeded: 10 },
      { componentId: "c10", stemsNeeded: 10 },
      { componentId: "c11", stemsNeeded: 8 },
    ],
  },
  {
    id: "r5",
    name: "Boutonniere",
    description: "Single bloom with greenery accent",
    components: [
      { componentId: "c2", stemsNeeded: 1 },
      { componentId: "c9", stemsNeeded: 1 },
    ],
  },
  {
    id: "r6",
    name: "Ceremony Arch Piece",
    description: "Large asymmetric arrangement for ceremony arch corner",
    components: [
      { componentId: "c3", stemsNeeded: 8 },
      { componentId: "c1", stemsNeeded: 10 },
      { componentId: "c4", stemsNeeded: 5 },
      { componentId: "c9", stemsNeeded: 8 },
      { componentId: "c10", stemsNeeded: 8 },
      { componentId: "c11", stemsNeeded: 6 },
    ],
  },
  {
    id: "r7",
    name: "Bud Vase",
    description: "Simple single-stem arrangement in small vase",
    components: [
      { componentId: "c6", stemsNeeded: 3 },
      { componentId: "c5", stemsNeeded: 2 },
      { componentId: "c18", stemsNeeded: 1 },
    ],
  },
];

export const events: FloralEvent[] = [
  {
    id: "e1",
    name: "Martinez Wedding",
    date: "2026-04-12",
    location: "The Fig House, Los Angeles",
    status: "confirmed",
    plannerName: "Lisa Chen",
    lineItems: [
      { recipeId: "r1", quantity: 1 },
      { recipeId: "r2", quantity: 4 },
      { recipeId: "r3", quantity: 10 },
      { recipeId: "r4", quantity: 1 },
      { recipeId: "r5", quantity: 6 },
      { recipeId: "r6", quantity: 2 },
    ],
    serviceItems: [
      { name: "Labor (2 assistants × 8 hrs)", cost: 640 },
      { name: "Delivery & Setup", cost: 350 },
      { name: "Breakdown & Cleanup", cost: 200 },
    ],
  },
  {
    id: "e2",
    name: "Chen Anniversary",
    date: "2026-04-19",
    location: "Elysian, Downtown LA",
    status: "proposal-sent",
    plannerName: null,
    lineItems: [
      { recipeId: "r3", quantity: 6 },
      { recipeId: "r7", quantity: 10 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 200 },
      { name: "Breakdown", cost: 100 },
    ],
  },
  {
    id: "e3",
    name: "Bloom Gala",
    date: "2026-05-02",
    location: "Vibiana, Arts District",
    status: "confirmed",
    plannerName: "Amy Torres",
    lineItems: [
      { recipeId: "r3", quantity: 20 },
      { recipeId: "r4", quantity: 2 },
      { recipeId: "r6", quantity: 4 },
      { recipeId: "r7", quantity: 30 },
    ],
    serviceItems: [
      { name: "Labor (4 assistants × 10 hrs)", cost: 1600 },
      { name: "Delivery & Setup", cost: 500 },
      { name: "Breakdown & Cleanup", cost: 350 },
      { name: "Rental: Arch structures (2)", cost: 400 },
    ],
  },
  {
    id: "e4",
    name: "Patel Rehearsal Dinner",
    date: "2026-05-10",
    location: "Terranea Resort, Palos Verdes",
    status: "draft",
    plannerName: "Diana Reyes",
    lineItems: [
      { recipeId: "r3", quantity: 8 },
      { recipeId: "r7", quantity: 5 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 300 },
      { name: "Breakdown", cost: 150 },
    ],
  },
  {
    id: "e5",
    name: "Rivera Baby Shower",
    date: "2026-05-24",
    location: "Private Residence, Pasadena",
    status: "proposal-sent",
    plannerName: null,
    lineItems: [
      { recipeId: "r3", quantity: 3 },
      { recipeId: "r7", quantity: 6 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 150 },
    ],
  },
  {
    id: "e6",
    name: "Thompson Wedding",
    date: "2026-06-07",
    location: "Malibu Rocky Oaks, Malibu",
    status: "draft",
    plannerName: null,
    lineItems: [
      { recipeId: "r1", quantity: 1 },
      { recipeId: "r2", quantity: 6 },
      { recipeId: "r3", quantity: 12 },
      { recipeId: "r4", quantity: 1 },
      { recipeId: "r5", quantity: 8 },
      { recipeId: "r6", quantity: 2 },
    ],
    serviceItems: [
      { name: "Labor (3 assistants × 10 hrs)", cost: 1200 },
      { name: "Delivery & Setup", cost: 450 },
      { name: "Breakdown & Cleanup", cost: 250 },
    ],
  },
];

export const proposals: Proposal[] = [
  { id: "p1", clientName: "Maria & Carlos Martinez", eventId: "e1", dateSent: "2026-03-15", status: "accepted" },
  { id: "p2", clientName: "David & Lynn Chen", eventId: "e2", dateSent: "2026-04-05", status: "sent" },
  { id: "p3", clientName: "Bloom Foundation", eventId: "e3", dateSent: "2026-03-28", status: "accepted" },
  { id: "p4", clientName: "Priya Patel", eventId: "e4", dateSent: null, status: "draft" },
  { id: "p5", clientName: "Ana Rivera", eventId: "e5", dateSent: "2026-04-01", status: "sent" },
];

// ---- Helpers ----

export function getRecipeCost(recipe: Recipe): number {
  return recipe.components.reduce((sum, rc) => {
    const comp = components.find((c) => c.id === rc.componentId);
    if (!comp) return sum;
    const bunchesNeeded = Math.ceil(rc.stemsNeeded / comp.stemsPerBunch);
    return sum + bunchesNeeded * comp.costPerBunch;
  }, 0);
}

export function getEventTotal(event: FloralEvent): number {
  const flowerCost = event.lineItems.reduce((sum, li) => {
    const recipe = recipes.find((r) => r.id === li.recipeId);
    if (!recipe) return sum;
    return sum + getRecipeCost(recipe) * li.quantity;
  }, 0);
  const serviceCost = event.serviceItems.reduce((sum, si) => sum + si.cost, 0);
  return flowerCost + serviceCost;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `cd /Users/josiahrippelmeyer/Dev/Personal/stems && npx tsc --noEmit lib/mock-data.ts --esModuleInterop --module esnext --moduleResolution bundler --target es2017`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add lib/mock-data.ts
git commit -m "feat: add mock data types and seed data for all entities"
```

---

### Task 2: Global Styles

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace `app/globals.css` with clean base styles**

Keep the Tailwind v4 import and theme block. Remove the default Next.js demo styles. Add only the CSS custom properties needed for the minimal design.

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}
```

This strips back to the bare essentials — Tailwind utilities plus the Geist font variables that `layout.tsx` already sets. All styling happens via Tailwind classes in components.

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "chore: simplify global styles to Tailwind base + font vars"
```

---

### Task 3: Sidebar Component

**Files:**
- Create: `app/_components/sidebar.tsx`

The sidebar needs `usePathname()` to highlight the active nav item, so it must be a client component. Using `app/_components/` (private folder convention) keeps it out of routing.

- [ ] **Step 1: Create `app/_components/sidebar.tsx`**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Events", href: "/" },
  { label: "Recipes", href: "/recipes" },
  { label: "Proposals", href: "/proposals" },
  { label: "Components", href: "/components" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 border-r border-zinc-200 bg-zinc-50 flex flex-col">
      <div className="px-5 py-5">
        <Link href="/" className="text-lg font-bold tracking-tight text-zinc-900">
          Stems
        </Link>
      </div>

      <nav className="flex-1 flex flex-col gap-0.5 px-3">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/events")
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-zinc-200/70 font-semibold text-zinc-900"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 px-3 py-3">
        <Link
          href="/settings"
          className={`block rounded-md px-3 py-2 text-sm transition-colors ${
            pathname === "/settings"
              ? "bg-zinc-200/70 font-semibold text-zinc-900"
              : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          }`}
        >
          Settings
        </Link>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/_components/sidebar.tsx
git commit -m "feat: add sidebar navigation component"
```

---

### Task 4: App Shell Layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Rewrite `app/layout.tsx` with sidebar shell**

Replace the default layout entirely. Keep the Geist font setup and globals import.

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "./_components/sidebar";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stems",
  description: "Tools for florists",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased h-screen flex bg-white text-zinc-900`}
      >
        <Sidebar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Start dev server and verify the shell renders**

Run: `npm run dev`
Open: `http://localhost:3000`
Expected: Sidebar on the left with "Stems" logo and nav links. Main content area shows the default page content (will be replaced in Task 5).

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: app shell with sidebar + main content layout"
```

---

### Task 5: Events Home Page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Rewrite `app/page.tsx` with events list**

Replace the default Next.js demo page entirely.

```tsx
import Link from "next/link";
import { events, getEventTotal } from "@/lib/mock-data";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-purple-100 text-purple-800",
  "proposal-sent": "bg-blue-100 text-blue-800",
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-zinc-100 text-zinc-600",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  "proposal-sent": "Proposal Sent",
  confirmed: "Confirmed",
  completed: "Completed",
};

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return {
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate(),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export default function EventsPage() {
  const upcoming = events
    .filter((e) => e.status !== "completed")
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Upcoming Events</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{upcoming.length} events</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Event
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {upcoming.map((event) => {
          const { month, day, weekday } = formatDate(event.date);
          const total = getEventTotal(event);

          return (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="flex items-center gap-5 rounded-lg border border-zinc-200 bg-white px-4 py-3.5 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="w-12 text-center flex-shrink-0">
                <div className="text-[10px] font-semibold text-zinc-400">{month}</div>
                <div className="text-xl font-bold tracking-tight leading-none">{day}</div>
                <div className="text-[10px] text-zinc-400">{weekday}</div>
              </div>

              <div className="w-px h-9 bg-zinc-200 flex-shrink-0" />

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{event.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5 truncate">{event.location}</div>
              </div>

              {event.plannerName ? (
                <div className="text-right flex-shrink-0">
                  <div className="text-[11px] text-zinc-400">Planner</div>
                  <div className="text-xs font-medium">{event.plannerName}</div>
                </div>
              ) : (
                <div className="w-24 flex-shrink-0" />
              )}

              <div className="text-right flex-shrink-0 w-20">
                <div className="text-sm font-semibold">{formatCurrency(total)}</div>
              </div>

              <div className="flex-shrink-0">
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status]}`}>
                  {STATUS_LABELS[event.status]}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Open: `http://localhost:3000`
Expected: Event list with 6 rows, each showing date block, name, location, planner (or empty space), total cost, and status badge. "Events" should be highlighted in sidebar.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: events home page with mock data"
```

---

### Task 6: Event Detail Stub

**Files:**
- Create: `app/events/[id]/page.tsx`

Next.js 16 requires `params` to be awaited — it's a `Promise`.

- [ ] **Step 1: Create `app/events/[id]/page.tsx`**

```tsx
import Link from "next/link";
import { events } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);

  if (!event) notFound();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to events
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{event.name}</h1>
      <p className="text-sm text-zinc-400 mt-1">{event.location}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Event details coming soon
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Click any event on the home page.
Expected: Detail page shows event name, location, back link, and "coming soon" placeholder.

- [ ] **Step 3: Commit**

```bash
git add app/events/[id]/page.tsx
git commit -m "feat: event detail stub page"
```

---

### Task 7: Recipes List Page

**Files:**
- Create: `app/recipes/page.tsx`

- [ ] **Step 1: Create `app/recipes/page.tsx`**

```tsx
import Link from "next/link";
import { recipes, getRecipeCost } from "@/lib/mock-data";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

export default function RecipesPage() {
  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Recipes</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{recipes.length} saved recipes</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Recipe
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {recipes.map((recipe) => {
          const cost = getRecipeCost(recipe);

          return (
            <Link
              key={recipe.id}
              href={`/recipes/${recipe.id}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-5 py-4 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm">{recipe.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{recipe.description}</div>
              </div>
              <div className="text-right flex-shrink-0 ml-6">
                <div className="text-xs text-zinc-400">{recipe.components.length} components</div>
                <div className="text-sm font-semibold mt-0.5">{formatCurrency(cost)}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Navigate to `http://localhost:3000/recipes`
Expected: List of 7 recipes, each showing name, description, component count, and cost. "Recipes" highlighted in sidebar.

- [ ] **Step 3: Commit**

```bash
git add app/recipes/page.tsx
git commit -m "feat: recipes list page with mock data"
```

---

### Task 8: Recipe Detail Stub

**Files:**
- Create: `app/recipes/[id]/page.tsx`

- [ ] **Step 1: Create `app/recipes/[id]/page.tsx`**

```tsx
import Link from "next/link";
import { recipes } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) notFound();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/recipes" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to recipes
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{recipe.name}</h1>
      <p className="text-sm text-zinc-400 mt-1">{recipe.description}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Recipe details coming soon
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Click any recipe on the recipes page.
Expected: Detail page with recipe name, description, back link, and placeholder.

- [ ] **Step 3: Commit**

```bash
git add app/recipes/[id]/page.tsx
git commit -m "feat: recipe detail stub page"
```

---

### Task 9: Proposals List Page

**Files:**
- Create: `app/proposals/page.tsx`

- [ ] **Step 1: Create `app/proposals/page.tsx`**

```tsx
import Link from "next/link";
import { proposals, events, getEventTotal } from "@/lib/mock-data";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-purple-100 text-purple-800",
  sent: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function ProposalsPage() {
  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Proposals</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{proposals.length} proposals</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Proposal
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {proposals.map((proposal) => {
          const event = events.find((e) => e.id === proposal.eventId);
          const total = event ? getEventTotal(event) : 0;

          return (
            <Link
              key={proposal.id}
              href={`/proposals/${proposal.id}`}
              className="flex items-center gap-5 rounded-lg border border-zinc-200 bg-white px-5 py-4 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{proposal.clientName}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{event?.name ?? "Unknown event"}</div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-xs text-zinc-400">
                  {proposal.dateSent ? formatDate(proposal.dateSent) : "Not sent"}
                </div>
              </div>

              <div className="text-right flex-shrink-0 w-20">
                <div className="text-sm font-semibold">{formatCurrency(total)}</div>
              </div>

              <div className="flex-shrink-0">
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[proposal.status]}`}>
                  {STATUS_LABELS[proposal.status]}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Navigate to `http://localhost:3000/proposals`
Expected: 5 proposals listed with client name, event name, date sent, total, and status badge. "Proposals" highlighted in sidebar.

- [ ] **Step 3: Commit**

```bash
git add app/proposals/page.tsx
git commit -m "feat: proposals list page with mock data"
```

---

### Task 10: Proposal Detail Stub

**Files:**
- Create: `app/proposals/[id]/page.tsx`

- [ ] **Step 1: Create `app/proposals/[id]/page.tsx`**

```tsx
import Link from "next/link";
import { proposals, events } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = proposals.find((p) => p.id === id);

  if (!proposal) notFound();

  const event = events.find((e) => e.id === proposal.eventId);

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/proposals" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to proposals
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{proposal.clientName}</h1>
      <p className="text-sm text-zinc-400 mt-1">{event?.name ?? "Unknown event"}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Proposal details coming soon
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Click any proposal on the proposals page.
Expected: Proposal detail with client name, event name, back link, and placeholder.

- [ ] **Step 3: Commit**

```bash
git add app/proposals/[id]/page.tsx
git commit -m "feat: proposal detail stub page"
```

---

### Task 11: Components Table Page

**Files:**
- Create: `app/components/page.tsx`

- [ ] **Step 1: Create `app/components/page.tsx`**

```tsx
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
```

- [ ] **Step 2: Verify in browser**

Navigate to `http://localhost:3000/components`
Expected: Table with 18 rows, columns for name, category (colored badge), color, stems/bunch, cost/bunch, supplier. "Components" highlighted in sidebar.

- [ ] **Step 3: Commit**

```bash
git add app/components/page.tsx
git commit -m "feat: components table page with mock data"
```

---

### Task 12: Settings Stub Page

**Files:**
- Create: `app/settings/page.tsx`

- [ ] **Step 1: Create `app/settings/page.tsx`**

```tsx
export default function SettingsPage() {
  return (
    <div className="px-8 py-8 max-w-3xl">
      <h1 className="text-xl font-bold tracking-tight">Settings</h1>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Coming soon
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Navigate to `http://localhost:3000/settings`
Expected: "Settings" title with "Coming soon" placeholder. "Settings" highlighted in sidebar.

- [ ] **Step 3: Commit**

```bash
git add app/settings/page.tsx
git commit -m "feat: settings stub page"
```

---

### Task 13: Final Verification

- [ ] **Step 1: Full navigation test**

With the dev server running, verify every route loads and navigation works:

1. `http://localhost:3000` — Events list, 6 events displayed
2. Click first event → `/events/e1` — Martinez Wedding detail stub
3. Click "Back to events" → home
4. Sidebar: click "Recipes" → `/recipes` — 7 recipes listed
5. Click first recipe → `/recipes/r1` — Bridal Bouquet detail stub
6. Click "Back to recipes" → `/recipes`
7. Sidebar: click "Proposals" → `/proposals` — 5 proposals listed
8. Click first proposal → `/proposals/p1` — Martinez detail stub
9. Click "Back to proposals" → `/proposals`
10. Sidebar: click "Components" → `/components` — 18-row table
11. Sidebar: click "Settings" → `/settings` — Coming soon
12. Sidebar: click "Events" → `/` — back to events list

Expected: All routes work, sidebar active state updates correctly, no console errors.

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: No errors.

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 4: Final commit (if any lint/type fixes were needed)**

```bash
git add -A
git commit -m "chore: fix any lint or type issues from final verification"
```

Only run this step if changes were made. If everything passed clean, skip.
