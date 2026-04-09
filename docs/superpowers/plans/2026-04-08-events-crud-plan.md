# Events CRUD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace mock data with Turso-hosted SQLite via Drizzle ORM and build full CRUD for Events — including a new event form, rebuilt event detail page with progressive line item/service item management, and CSV seeding of the component database.

**Architecture:** Drizzle ORM connects to Turso via `@libsql/client`. Server Components read directly from the database. Mutations use Next.js 16 Server Actions with `revalidatePath` for cache invalidation. Client components handle interactive UI (edit toggle, delete confirmation, add/remove forms).

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, TypeScript, Drizzle ORM, Turso (libsql), nanoid

---

### Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install runtime dependencies**

```bash
cd /Users/josiahrippelmeyer/Dev/Personal/stems
npm install drizzle-orm @libsql/client nanoid
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D drizzle-kit tsx
```

- [ ] **Step 3: Verify installation**

Run: `npx drizzle-kit --version`
Expected: Version output (no error).

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add drizzle-orm, libsql, nanoid, and dev tooling"
```

---

### Task 2: Database Schema

**Files:**
- Create: `lib/db/schema.ts`

- [ ] **Step 1: Create `lib/db/schema.ts`**

```typescript
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { nanoid } from "nanoid";

export const components = sqliteTable("components", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  category: text("category").notNull(),
  quantity: integer("quantity").notNull(),
  unit: text("unit").notNull(),
  type: text("type").notNull(),
  costPerUnit: real("cost_per_unit").notNull(),
  costPerBunch: real("cost_per_bunch").notNull(),
});

export const recipes = sqliteTable("recipes", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const recipeComponents = sqliteTable("recipe_components", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  recipeId: text("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  componentId: text("component_id").notNull().references(() => components.id),
  stemsNeeded: integer("stems_needed").notNull(),
});

export const events = sqliteTable("events", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  date: text("date").notNull(),
  location: text("location"),
  status: text("status").notNull().default("draft"),
  plannerName: text("planner_name"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const eventLineItems = sqliteTable("event_line_items", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  recipeId: text("recipe_id").notNull().references(() => recipes.id),
  quantity: integer("quantity").notNull().default(1),
});

export const eventServiceItems = sqliteTable("event_service_items", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  cost: real("cost").notNull(),
});

export const proposals = sqliteTable("proposals", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  clientName: text("client_name").notNull(),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  dateSent: text("date_sent"),
  status: text("status").notNull().default("draft"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});
```

- [ ] **Step 2: Commit**

```bash
git add lib/db/schema.ts
git commit -m "feat: add Drizzle schema for all database tables"
```

---

### Task 3: Database Connection and Drizzle Config

**Files:**
- Create: `lib/db/index.ts`
- Create: `drizzle.config.ts`

- [ ] **Step 1: Create `lib/db/index.ts`**

```typescript
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const db = drizzle({
  connection: {
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
  schema,
});
```

- [ ] **Step 2: Create `drizzle.config.ts`**

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
});
```

- [ ] **Step 3: Commit**

```bash
git add lib/db/index.ts drizzle.config.ts
git commit -m "feat: add Drizzle client connection and kit config for Turso"
```

---

### Task 4: Turso Database Setup

This task requires human interaction — creating the Turso database and obtaining credentials.

- [ ] **Step 1: Install Turso CLI (if not installed)**

```bash
brew install tursodatabase/tap/turso
turso auth login
```

- [ ] **Step 2: Create the database**

```bash
turso db create stems
```

- [ ] **Step 3: Get credentials**

```bash
turso db show stems --url
turso db tokens create stems
```

- [ ] **Step 4: Create `.env.local`**

```bash
# Create .env.local (already gitignored by .env* pattern)
```

Contents of `.env.local`:

```
TURSO_DATABASE_URL=libsql://stems-<your-username>.turso.io
TURSO_AUTH_TOKEN=<your-token>
```

- [ ] **Step 5: Push schema to Turso**

```bash
npx drizzle-kit push
```

Expected: Tables created successfully. Output lists all tables being created.

- [ ] **Step 6: Verify tables exist**

```bash
turso db shell stems "SELECT name FROM sqlite_master WHERE type='table';"
```

Expected: `components`, `recipes`, `recipe_components`, `events`, `event_line_items`, `event_service_items`, `proposals`.

---

### Task 5: Seed Script

**Files:**
- Create: `lib/db/seed.ts`

- [ ] **Step 1: Create `lib/db/seed.ts`**

This script seeds the database from both the CSV and the mock data. It uses `@libsql/client` directly (not the Drizzle client) so it can run standalone via `tsx`. It reads the CSV, parses it, and inserts all data.

```typescript
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import * as schema from "./schema";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const db = drizzle(client, { schema });

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        fields.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseDollar(val: string): number {
  return parseFloat(val.replace(/[$,]/g, ""));
}

async function seedComponents() {
  console.log("Seeding components from CSV...");
  const csv = readFileSync(resolve(__dirname, "../component-database.csv"), "utf-8");
  const lines = csv.split("\n").filter((l) => l.trim());
  const header = lines[0];
  const rows = lines.slice(1);

  const validCategories = ["flowers", "greenery", "fee", "hardgoods", "rentals"];
  let inserted = 0;
  let skipped = 0;

  for (const line of rows) {
    const fields = parseCsvLine(line);
    if (fields.length < 7) { skipped++; continue; }

    const [name, qty, unit, type, perUnit, perBunch, category] = fields;
    const normalizedCategory = category.toLowerCase();

    if (!validCategories.includes(normalizedCategory)) { skipped++; continue; }

    await db.insert(schema.components).values({
      id: nanoid(),
      name,
      category: normalizedCategory,
      quantity: parseInt(qty, 10) || 1,
      unit: unit.toLowerCase(),
      type: type.toLowerCase(),
      costPerUnit: parseDollar(perUnit),
      costPerBunch: parseDollar(perBunch),
    });
    inserted++;
  }

  console.log(`  Components: ${inserted} inserted, ${skipped} skipped`);
}

async function seedRecipes() {
  console.log("Seeding recipes from mock data...");

  const mockComponents = await db.select().from(schema.components);

  const componentNameMap: Record<string, string> = {};
  for (const c of mockComponents) {
    componentNameMap[c.name.toLowerCase()] = c.id;
  }

  const mockRecipes = [
    {
      name: "Bridal Bouquet",
      description: "Lush hand-tied bouquet with garden roses, ranunculus, and peonies",
      components: [
        { name: "Garden Rose", stemsNeeded: 8 },
        { name: "Ranunculus", stemsNeeded: 6 },
        { name: "Peony", stemsNeeded: 4 },
        { name: "Seeded Eucalyptus", stemsNeeded: 5 },
        { name: "Silk Ribbon", stemsNeeded: 1 },
      ],
    },
    {
      name: "Bridesmaid Bouquet",
      description: "Smaller complementary bouquet with ranunculus and lisianthus",
      components: [
        { name: "Ranunculus", stemsNeeded: 5 },
        { name: "Lisianthus", stemsNeeded: 4 },
        { name: "Seeded Eucalyptus", stemsNeeded: 4 },
        { name: "Silk Ribbon", stemsNeeded: 1 },
      ],
    },
    {
      name: "Guest Table Centerpiece",
      description: "Low arrangement in cylinder vase with dahlias and garden roses",
      components: [
        { name: "Dahlia", stemsNeeded: 3 },
        { name: "Garden Rose", stemsNeeded: 4 },
        { name: "Seeded Eucalyptus", stemsNeeded: 3 },
        { name: "Italian Ruscus", stemsNeeded: 4 },
        { name: "Floral Foam", stemsNeeded: 1 },
        { name: "Cylinder Vase", stemsNeeded: 1 },
      ],
    },
    {
      name: "Head Table Garland",
      description: "Long greenery garland with focal flowers for the head table",
      components: [
        { name: "Peony", stemsNeeded: 6 },
        { name: "Garden Rose", stemsNeeded: 8 },
        { name: "Ranunculus", stemsNeeded: 6 },
        { name: "Seeded Eucalyptus", stemsNeeded: 10 },
        { name: "Italian Ruscus", stemsNeeded: 10 },
        { name: "Leather Fern", stemsNeeded: 8 },
      ],
    },
    {
      name: "Boutonniere",
      description: "Single bloom with greenery accent",
      components: [
        { name: "Ranunculus", stemsNeeded: 1 },
        { name: "Seeded Eucalyptus", stemsNeeded: 1 },
      ],
    },
    {
      name: "Ceremony Arch Piece",
      description: "Large asymmetric arrangement for ceremony arch corner",
      components: [
        { name: "Dahlia", stemsNeeded: 8 },
        { name: "Garden Rose", stemsNeeded: 10 },
        { name: "Peony", stemsNeeded: 5 },
        { name: "Seeded Eucalyptus", stemsNeeded: 8 },
        { name: "Italian Ruscus", stemsNeeded: 8 },
        { name: "Leather Fern", stemsNeeded: 6 },
      ],
    },
    {
      name: "Bud Vase",
      description: "Simple single-stem arrangement in small vase",
      components: [
        { name: "Sweet Pea", stemsNeeded: 3 },
        { name: "Anemone", stemsNeeded: 2 },
        { name: "Cylinder Vase", stemsNeeded: 1 },
      ],
    },
  ];

  const recipeIdMap: Record<string, string> = {};

  for (const recipe of mockRecipes) {
    const id = nanoid();
    recipeIdMap[recipe.name] = id;
    await db.insert(schema.recipes).values({
      id,
      name: recipe.name,
      description: recipe.description,
    });

    for (const comp of recipe.components) {
      const matchKey = Object.keys(componentNameMap).find((k) =>
        k.startsWith(comp.name.toLowerCase())
      );
      const componentId = matchKey ? componentNameMap[matchKey] : null;
      if (!componentId) {
        console.warn(`  Warning: Component "${comp.name}" not found in DB, skipping`);
        continue;
      }
      await db.insert(schema.recipeComponents).values({
        id: nanoid(),
        recipeId: id,
        componentId,
        stemsNeeded: comp.stemsNeeded,
      });
    }
  }

  console.log(`  Recipes: ${mockRecipes.length} inserted`);
  return recipeIdMap;
}

async function seedEvents(recipeIdMap: Record<string, string>) {
  console.log("Seeding events from mock data...");

  const recipeNames = [
    "Bridal Bouquet", "Bridesmaid Bouquet", "Guest Table Centerpiece",
    "Head Table Garland", "Boutonniere", "Ceremony Arch Piece", "Bud Vase",
  ];

  const mockEvents = [
    {
      name: "Martinez Wedding", date: "2026-04-12", location: "The Fig House, Los Angeles",
      status: "confirmed", plannerName: "Lisa Chen",
      lineItems: [
        { recipe: "Bridal Bouquet", quantity: 1 }, { recipe: "Bridesmaid Bouquet", quantity: 4 },
        { recipe: "Guest Table Centerpiece", quantity: 10 }, { recipe: "Head Table Garland", quantity: 1 },
        { recipe: "Boutonniere", quantity: 6 }, { recipe: "Ceremony Arch Piece", quantity: 2 },
      ],
      serviceItems: [
        { name: "Labor (2 assistants × 8 hrs)", cost: 640 },
        { name: "Delivery & Setup", cost: 350 },
        { name: "Breakdown & Cleanup", cost: 200 },
      ],
    },
    {
      name: "Chen Anniversary", date: "2026-04-19", location: "Elysian, Downtown LA",
      status: "proposal-sent", plannerName: null,
      lineItems: [
        { recipe: "Guest Table Centerpiece", quantity: 6 }, { recipe: "Bud Vase", quantity: 10 },
      ],
      serviceItems: [
        { name: "Delivery & Setup", cost: 200 }, { name: "Breakdown", cost: 100 },
      ],
    },
    {
      name: "Bloom Gala", date: "2026-05-02", location: "Vibiana, Arts District",
      status: "confirmed", plannerName: "Amy Torres",
      lineItems: [
        { recipe: "Guest Table Centerpiece", quantity: 20 }, { recipe: "Head Table Garland", quantity: 2 },
        { recipe: "Ceremony Arch Piece", quantity: 4 }, { recipe: "Bud Vase", quantity: 30 },
      ],
      serviceItems: [
        { name: "Labor (4 assistants × 10 hrs)", cost: 1600 }, { name: "Delivery & Setup", cost: 500 },
        { name: "Breakdown & Cleanup", cost: 350 }, { name: "Rental: Arch structures (2)", cost: 400 },
      ],
    },
    {
      name: "Patel Rehearsal Dinner", date: "2026-05-10", location: "Terranea Resort, Palos Verdes",
      status: "draft", plannerName: "Diana Reyes",
      lineItems: [
        { recipe: "Guest Table Centerpiece", quantity: 8 }, { recipe: "Bud Vase", quantity: 5 },
      ],
      serviceItems: [
        { name: "Delivery & Setup", cost: 300 }, { name: "Breakdown", cost: 150 },
      ],
    },
    {
      name: "Rivera Baby Shower", date: "2026-05-24", location: "Private Residence, Pasadena",
      status: "proposal-sent", plannerName: null,
      lineItems: [
        { recipe: "Guest Table Centerpiece", quantity: 3 }, { recipe: "Bud Vase", quantity: 6 },
      ],
      serviceItems: [{ name: "Delivery & Setup", cost: 150 }],
    },
    {
      name: "Thompson Wedding", date: "2026-06-07", location: "Malibu Rocky Oaks, Malibu",
      status: "draft", plannerName: null,
      lineItems: [
        { recipe: "Bridal Bouquet", quantity: 1 }, { recipe: "Bridesmaid Bouquet", quantity: 6 },
        { recipe: "Guest Table Centerpiece", quantity: 12 }, { recipe: "Head Table Garland", quantity: 1 },
        { recipe: "Boutonniere", quantity: 8 }, { recipe: "Ceremony Arch Piece", quantity: 2 },
      ],
      serviceItems: [
        { name: "Labor (3 assistants × 10 hrs)", cost: 1200 }, { name: "Delivery & Setup", cost: 450 },
        { name: "Breakdown & Cleanup", cost: 250 },
      ],
    },
  ];

  const eventIdMap: Record<string, string> = {};

  for (const event of mockEvents) {
    const id = nanoid();
    eventIdMap[event.name] = id;

    await db.insert(schema.events).values({
      id,
      name: event.name,
      date: event.date,
      location: event.location,
      status: event.status,
      plannerName: event.plannerName,
    });

    for (const li of event.lineItems) {
      const recipeId = recipeIdMap[li.recipe];
      if (!recipeId) { console.warn(`  Warning: Recipe "${li.recipe}" not found`); continue; }
      await db.insert(schema.eventLineItems).values({
        id: nanoid(), eventId: id, recipeId, quantity: li.quantity,
      });
    }

    for (const si of event.serviceItems) {
      await db.insert(schema.eventServiceItems).values({
        id: nanoid(), eventId: id, name: si.name, cost: si.cost,
      });
    }
  }

  console.log(`  Events: ${mockEvents.length} inserted`);
  return eventIdMap;
}

async function seedProposals(eventIdMap: Record<string, string>) {
  console.log("Seeding proposals from mock data...");

  const mockProposals = [
    { clientName: "Maria & Carlos Martinez", event: "Martinez Wedding", dateSent: "2026-03-15", status: "accepted" },
    { clientName: "David & Lynn Chen", event: "Chen Anniversary", dateSent: "2026-04-05", status: "sent" },
    { clientName: "Bloom Foundation", event: "Bloom Gala", dateSent: "2026-03-28", status: "accepted" },
    { clientName: "Priya Patel", event: "Patel Rehearsal Dinner", dateSent: null, status: "draft" },
    { clientName: "Ana Rivera", event: "Rivera Baby Shower", dateSent: "2026-04-01", status: "sent" },
  ];

  for (const p of mockProposals) {
    const eventId = eventIdMap[p.event];
    if (!eventId) { console.warn(`  Warning: Event "${p.event}" not found`); continue; }
    await db.insert(schema.proposals).values({
      id: nanoid(), clientName: p.clientName, eventId, dateSent: p.dateSent, status: p.status,
    });
  }

  console.log(`  Proposals: ${mockProposals.length} inserted`);
}

async function main() {
  console.log("Starting seed...\n");

  await seedComponents();
  const recipeIdMap = await seedRecipes();
  const eventIdMap = await seedEvents(recipeIdMap);
  await seedProposals(eventIdMap);

  console.log("\nSeed complete!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
```

- [ ] **Step 2: Run the seed script**

```bash
npx tsx lib/db/seed.ts
```

Expected output:
```
Starting seed...

Seeding components from CSV...
  Components: ~727 inserted, ~2 skipped
Seeding recipes from mock data...
  Recipes: 7 inserted
Seeding events from mock data...
  Events: 6 inserted
Seeding proposals from mock data...
  Proposals: 5 inserted

Seed complete!
```

- [ ] **Step 3: Commit**

```bash
git add lib/db/seed.ts
git commit -m "feat: add database seed script for CSV components and mock data"
```

---

### Task 6: Database Queries

**Files:**
- Create: `lib/db/queries.ts`

- [ ] **Step 1: Create `lib/db/queries.ts`**

```typescript
import { eq, ne, asc } from "drizzle-orm";
import { db } from "./index";
import * as schema from "./schema";

export async function getUpcomingEvents() {
  const rows = await db
    .select()
    .from(schema.events)
    .where(ne(schema.events.status, "completed"))
    .orderBy(asc(schema.events.date));

  const eventsWithTotals = await Promise.all(
    rows.map(async (event) => {
      const total = await getEventTotal(event.id);
      return { ...event, total };
    })
  );

  return eventsWithTotals;
}

export async function getEvent(id: string) {
  const [event] = await db
    .select()
    .from(schema.events)
    .where(eq(schema.events.id, id));

  if (!event) return null;

  const lineItems = await db
    .select({
      id: schema.eventLineItems.id,
      recipeId: schema.eventLineItems.recipeId,
      quantity: schema.eventLineItems.quantity,
      recipeName: schema.recipes.name,
    })
    .from(schema.eventLineItems)
    .innerJoin(schema.recipes, eq(schema.eventLineItems.recipeId, schema.recipes.id))
    .where(eq(schema.eventLineItems.eventId, id));

  const lineItemsWithCosts = await Promise.all(
    lineItems.map(async (li) => {
      const recipeCost = await getRecipeCost(li.recipeId);
      return { ...li, recipeCost, lineTotal: recipeCost * li.quantity };
    })
  );

  const serviceItems = await db
    .select()
    .from(schema.eventServiceItems)
    .where(eq(schema.eventServiceItems.eventId, id));

  const flowerTotal = lineItemsWithCosts.reduce((sum, li) => sum + li.lineTotal, 0);
  const serviceTotal = serviceItems.reduce((sum, si) => sum + si.cost, 0);

  return {
    ...event,
    lineItems: lineItemsWithCosts,
    serviceItems,
    total: flowerTotal + serviceTotal,
  };
}

export async function getRecipeCost(recipeId: string): Promise<number> {
  const recipeComps = await db
    .select({
      stemsNeeded: schema.recipeComponents.stemsNeeded,
      quantity: schema.components.quantity,
      costPerBunch: schema.components.costPerBunch,
    })
    .from(schema.recipeComponents)
    .innerJoin(schema.components, eq(schema.recipeComponents.componentId, schema.components.id))
    .where(eq(schema.recipeComponents.recipeId, recipeId));

  return recipeComps.reduce((sum, rc) => {
    const bunchesNeeded = Math.ceil(rc.stemsNeeded / rc.quantity);
    return sum + bunchesNeeded * rc.costPerBunch;
  }, 0);
}

export async function getEventTotal(eventId: string): Promise<number> {
  const lineItems = await db
    .select({
      recipeId: schema.eventLineItems.recipeId,
      quantity: schema.eventLineItems.quantity,
    })
    .from(schema.eventLineItems)
    .where(eq(schema.eventLineItems.eventId, eventId));

  const flowerCost = await lineItems.reduce(async (sumPromise, li) => {
    const sum = await sumPromise;
    const recipeCost = await getRecipeCost(li.recipeId);
    return sum + recipeCost * li.quantity;
  }, Promise.resolve(0));

  const serviceItems = await db
    .select({ cost: schema.eventServiceItems.cost })
    .from(schema.eventServiceItems)
    .where(eq(schema.eventServiceItems.eventId, eventId));

  const serviceCost = serviceItems.reduce((sum, si) => sum + si.cost, 0);

  return flowerCost + serviceCost;
}

export async function getRecipes() {
  return db.select().from(schema.recipes).orderBy(asc(schema.recipes.name));
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add lib/db/queries.ts
git commit -m "feat: add database query functions for events and recipes"
```

---

### Task 7: Server Actions

**Files:**
- Create: `lib/actions/events.ts`

- [ ] **Step 1: Create `lib/actions/events.ts`**

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export async function createEvent(formData: FormData) {
  const name = formData.get("name") as string;
  const date = formData.get("date") as string;
  const location = (formData.get("location") as string) || null;
  const plannerName = (formData.get("plannerName") as string) || null;
  const status = (formData.get("status") as string) || "draft";

  if (!name || !date) {
    throw new Error("Name and date are required");
  }

  const id = nanoid();

  await db.insert(schema.events).values({
    id,
    name,
    date,
    location,
    plannerName,
    status,
  });

  revalidatePath("/");
  redirect(`/events/${id}`);
}

export async function updateEvent(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const date = formData.get("date") as string;
  const location = (formData.get("location") as string) || null;
  const plannerName = (formData.get("plannerName") as string) || null;
  const status = (formData.get("status") as string) || "draft";

  if (!id || !name || !date) {
    throw new Error("ID, name, and date are required");
  }

  await db
    .update(schema.events)
    .set({ name, date, location, plannerName, status, updatedAt: new Date().toISOString() })
    .where(eq(schema.events.id, id));

  revalidatePath(`/events/${id}`);
  revalidatePath("/");
}

export async function deleteEvent(formData: FormData) {
  const id = formData.get("id") as string;
  if (!id) throw new Error("Event ID is required");

  await db.delete(schema.events).where(eq(schema.events.id, id));

  revalidatePath("/");
  redirect("/");
}

export async function addLineItem(formData: FormData) {
  const eventId = formData.get("eventId") as string;
  const recipeId = formData.get("recipeId") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10) || 1;

  if (!eventId || !recipeId) throw new Error("Event ID and Recipe ID are required");

  await db.insert(schema.eventLineItems).values({
    id: nanoid(),
    eventId,
    recipeId,
    quantity,
  });

  revalidatePath(`/events/${eventId}`);
}

export async function removeLineItem(formData: FormData) {
  const id = formData.get("id") as string;
  const eventId = formData.get("eventId") as string;

  if (!id) throw new Error("Line item ID is required");

  await db.delete(schema.eventLineItems).where(eq(schema.eventLineItems.id, id));

  revalidatePath(`/events/${eventId}`);
}

export async function addServiceItem(formData: FormData) {
  const eventId = formData.get("eventId") as string;
  const name = formData.get("name") as string;
  const cost = parseFloat(formData.get("cost") as string);

  if (!eventId || !name || isNaN(cost)) throw new Error("Event ID, name, and cost are required");

  await db.insert(schema.eventServiceItems).values({
    id: nanoid(),
    eventId,
    name,
    cost,
  });

  revalidatePath(`/events/${eventId}`);
}

export async function removeServiceItem(formData: FormData) {
  const id = formData.get("id") as string;
  const eventId = formData.get("eventId") as string;

  if (!id) throw new Error("Service item ID is required");

  await db.delete(schema.eventServiceItems).where(eq(schema.eventServiceItems.id, id));

  revalidatePath(`/events/${eventId}`);
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add lib/actions/events.ts
git commit -m "feat: add Server Actions for event CRUD and line/service items"
```

---

### Task 8: Update Home Page to Read from Database

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Rewrite `app/page.tsx` to use database queries**

Replace the mock data imports with the database query. The UI stays the same — only the data source changes.

```tsx
import Link from "next/link";
import { getUpcomingEvents } from "@/lib/db/queries";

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

export default async function EventsPage() {
  const upcoming = await getUpcomingEvents();

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Upcoming Events</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{upcoming.length} events</p>
        </div>
        <Link
          href="/events/new"
          className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          + New Event
        </Link>
      </div>

      <div className="flex flex-col gap-2.5">
        {upcoming.map((event) => {
          const { month, day, weekday } = formatDate(event.date);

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
                <div className="text-sm font-semibold">{formatCurrency(event.total)}</div>
              </div>

              <div className="flex-shrink-0">
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status] ?? "bg-zinc-100 text-zinc-600"}`}>
                  {STATUS_LABELS[event.status] ?? event.status}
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

Key changes from the mock version:
- Component is now `async` (Server Component fetching data)
- `getUpcomingEvents()` replaces `events` import + filter/sort
- `event.total` comes from the query (pre-computed) instead of `getEventTotal(event)`
- `+ New Event` button is now a `Link` to `/events/new`

- [ ] **Step 2: Verify in browser**

Open: `http://localhost:3000`
Expected: Same events list as before, but data comes from the database. Totals may differ slightly due to CSV component costs vs mock data costs.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: update home page to read events from database"
```

---

### Task 9: Event Form Component

**Files:**
- Create: `app/_components/event-form.tsx`

Shared form used by both the new event page and the edit mode on the detail page.

- [ ] **Step 1: Create `app/_components/event-form.tsx`**

```tsx
"use client";

type EventFormProps = {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: {
    id?: string;
    name?: string;
    date?: string;
    location?: string | null;
    plannerName?: string | null;
    status?: string;
  };
  submitLabel: string;
  onCancel?: () => void;
};

export function EventForm({ action, defaultValues, submitLabel, onCancel }: EventFormProps) {
  return (
    <form action={action} className="space-y-4">
      {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}

      <div>
        <label htmlFor="name" className="block text-xs font-medium text-zinc-500 mb-1">
          Event Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={defaultValues?.name ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., Smith Wedding"
        />
      </div>

      <div>
        <label htmlFor="date" className="block text-xs font-medium text-zinc-500 mb-1">
          Date *
        </label>
        <input
          type="date"
          id="date"
          name="date"
          required
          defaultValue={defaultValues?.date ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-xs font-medium text-zinc-500 mb-1">
          Location
        </label>
        <input
          type="text"
          id="location"
          name="location"
          defaultValue={defaultValues?.location ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., The Fig House, Los Angeles"
        />
      </div>

      <div>
        <label htmlFor="plannerName" className="block text-xs font-medium text-zinc-500 mb-1">
          Wedding Planner
        </label>
        <input
          type="text"
          id="plannerName"
          name="plannerName"
          defaultValue={defaultValues?.plannerName ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., Lisa Chen"
        />
      </div>

      <div>
        <label htmlFor="status" className="block text-xs font-medium text-zinc-500 mb-1">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={defaultValues?.status ?? "draft"}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        >
          <option value="draft">Draft</option>
          <option value="proposal-sent">Proposal Sent</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium px-4 py-2 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/_components/event-form.tsx
git commit -m "feat: add shared EventForm component for create and edit"
```

---

### Task 10: New Event Page

**Files:**
- Create: `app/events/new/page.tsx`

- [ ] **Step 1: Create `app/events/new/page.tsx`**

```tsx
import Link from "next/link";
import { createEvent } from "@/lib/actions/events";
import { EventForm } from "@/app/_components/event-form";

export default function NewEventPage() {
  return (
    <div className="px-8 py-8 max-w-xl">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to events
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">New Event</h1>
      <p className="text-sm text-zinc-400 mt-1">Only name and date are required. You can add details later.</p>
      <div className="mt-6">
        <EventForm action={createEvent} submitLabel="Create Event" />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Click "+ New Event" on the home page.
Fill in a name and date, submit.
Expected: Redirects to the new event's detail page.

- [ ] **Step 3: Commit**

```bash
git add app/events/new/page.tsx
git commit -m "feat: add new event creation page"
```

---

### Task 11: Delete Event Button

**Files:**
- Create: `app/_components/delete-event-button.tsx`

- [ ] **Step 1: Create `app/_components/delete-event-button.tsx`**

```tsx
"use client";

import { deleteEvent } from "@/lib/actions/events";

export function DeleteEventButton({ eventId }: { eventId: string }) {
  function handleClick() {
    if (!confirm("Are you sure you want to delete this event? This cannot be undone.")) return;

    const formData = new FormData();
    formData.set("id", eventId);
    deleteEvent(formData);
  }

  return (
    <button
      onClick={handleClick}
      className="text-sm font-medium px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
    >
      Delete
    </button>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/_components/delete-event-button.tsx
git commit -m "feat: add delete event button with confirmation"
```

---

### Task 12: Line Items Section

**Files:**
- Create: `app/_components/line-items-section.tsx`

- [ ] **Step 1: Create `app/_components/line-items-section.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add app/_components/line-items-section.tsx
git commit -m "feat: add line items section with add/remove forms"
```

---

### Task 13: Service Items Section

**Files:**
- Create: `app/_components/service-items-section.tsx`

- [ ] **Step 1: Create `app/_components/service-items-section.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add app/_components/service-items-section.tsx
git commit -m "feat: add service items section with add/remove forms"
```

---

### Task 14: Event Detail Page (Rebuilt)

**Files:**
- Modify: `app/events/[id]/page.tsx`

This replaces the stub with the full detail page. It's a Server Component that fetches data, then renders client components for the interactive sections.

- [ ] **Step 1: Create `app/_components/event-info-section.tsx`**

The basic info section toggles between display and edit modes.

```tsx
"use client";

import { useState } from "react";
import { updateEvent } from "@/lib/actions/events";
import { EventForm } from "./event-form";

type EventInfo = {
  id: string;
  name: string;
  date: string;
  location: string | null;
  plannerName: string | null;
  status: string;
};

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

function formatDisplayDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function EventInfoSection({ event }: { event: EventInfo }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <EventForm
        action={async (formData) => {
          await updateEvent(formData);
          setEditing(false);
        }}
        defaultValues={event}
        submitLabel="Save Changes"
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[event.status] ?? "bg-zinc-100 text-zinc-600"}`}>
          {STATUS_LABELS[event.status] ?? event.status}
        </span>
        <span className="text-sm text-zinc-400">{formatDisplayDate(event.date)}</span>
      </div>

      {event.location && (
        <p className="text-sm text-zinc-500 mt-2">{event.location}</p>
      )}

      {event.plannerName && (
        <p className="text-sm text-zinc-500 mt-1">
          <span className="text-zinc-400">Planner:</span> {event.plannerName}
        </p>
      )}

      <button
        onClick={() => setEditing(true)}
        className="mt-4 text-sm font-medium px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
      >
        Edit Details
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite `app/events/[id]/page.tsx`**

```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, getRecipes } from "@/lib/db/queries";
import { EventInfoSection } from "@/app/_components/event-info-section";
import { LineItemsSection } from "@/app/_components/line-items-section";
import { ServiceItemsSection } from "@/app/_components/service-items-section";
import { DeleteEventButton } from "@/app/_components/delete-event-button";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) notFound();

  const recipes = await getRecipes();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
          &larr; Back to events
        </Link>
        <DeleteEventButton eventId={event.id} />
      </div>

      <h1 className="text-xl font-bold tracking-tight mt-4">{event.name}</h1>

      <div className="mt-6">
        <EventInfoSection event={event} />
      </div>

      <hr className="my-8 border-zinc-200" />

      <LineItemsSection
        eventId={event.id}
        lineItems={event.lineItems}
        recipes={recipes}
      />

      <hr className="my-8 border-zinc-200" />

      <ServiceItemsSection
        eventId={event.id}
        serviceItems={event.serviceItems}
      />

      <hr className="my-8 border-zinc-200" />

      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold">Event Total</span>
        <span className="text-lg font-bold">{formatCurrency(event.total)}</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify in browser**

Navigate to any event from the home page.
Expected: Full detail page with:
- Back link and delete button in header
- Event name, status badge, date, location, planner
- "Edit Details" button that toggles to form mode
- Line items table with add/remove
- Service items table with add/remove
- Event total at the bottom

- [ ] **Step 4: Commit**

```bash
git add app/_components/event-info-section.tsx app/events/[id]/page.tsx
git commit -m "feat: rebuild event detail page with full CRUD sections"
```

---

### Task 15: Final Verification

- [ ] **Step 1: Full CRUD test**

With the dev server running, test the complete flow:

1. Home page loads with seeded events from database
2. Click "+ New Event" → fill in only name and date → submit
3. Redirects to new event detail page
4. Click "Edit Details" → change location → "Save Changes"
5. Add a line item: select a recipe, set quantity, click "Add"
6. Add a service item: type description and cost, click "Add"
7. Verify total updates
8. Remove a line item (click ✕)
9. Remove a service item (click ✕)
10. Click "Delete" → confirm → redirects to home
11. Verify event is gone from the list
12. Navigate to /recipes, /proposals, /components — all still work with mock data

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: No errors.

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: Build succeeds. Home page and event detail pages are now dynamic (ƒ). Other pages remain static (○).

- [ ] **Step 4: Final commit (if any fixes needed)**

```bash
git add -A
git commit -m "chore: fix any lint or type issues from final verification"
```

Only run this step if changes were made.
