# Events CRUD with Turso + Drizzle — Design Spec

## Overview

Add persistent storage and full CRUD for Events to Stems. This replaces the hardcoded mock data with a Turso-hosted SQLite database accessed via Drizzle ORM. Server Components read directly from the database; mutations use Next.js Server Actions. The component database CSV (729 items) is seeded into the database.

This spec covers Events only. Recipes, Proposals, and Components CRUD will follow the same pattern in future specs.

## Tech Additions

- **Turso** — hosted SQLite (free tier: 500 DBs, 9GB, 25M reads/month)
- **`@libsql/client`** — Turso's TypeScript client
- **Drizzle ORM** — TypeScript-first ORM with schema-as-code
- **`drizzle-kit`** — migration tooling (generate + push)

## Database Schema

All tables use text IDs (nanoid or cuid). Timestamps are ISO strings stored as text.

### `components` table

Seeded from `lib/component-database.csv`. Schema matches the CSV columns.

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | generated |
| name | text NOT NULL | e.g., "Anemone - Burgundy" |
| category | text NOT NULL | flowers, greenery, fee, hardgoods, rentals |
| quantity | integer NOT NULL | stems per bunch (or 1 for items) |
| unit | text NOT NULL | Stem, Item, Yards |
| type | text NOT NULL | Bunch, Item, Spool |
| costPerUnit | real NOT NULL | cost per single stem/item |
| costPerBunch | real NOT NULL | cost per bunch |

No color or supplier columns — colors are embedded in the name in the real data.

### `recipes` table

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| name | text NOT NULL | |
| description | text | optional |
| createdAt | text NOT NULL | ISO timestamp |
| updatedAt | text NOT NULL | ISO timestamp |

### `recipe_components` table

Join table for recipes → components.

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| recipeId | text NOT NULL | FK → recipes.id |
| componentId | text NOT NULL | FK → components.id |
| stemsNeeded | integer NOT NULL | |

### `events` table

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| name | text NOT NULL | only required field besides date |
| date | text NOT NULL | ISO date string (YYYY-MM-DD) |
| location | text | optional |
| status | text NOT NULL DEFAULT 'draft' | draft, proposal-sent, confirmed, completed |
| plannerName | text | optional |
| createdAt | text NOT NULL | ISO timestamp |
| updatedAt | text NOT NULL | ISO timestamp |

### `event_line_items` table

Links events to recipes with quantities.

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| eventId | text NOT NULL | FK → events.id, CASCADE delete |
| recipeId | text NOT NULL | FK → recipes.id |
| quantity | integer NOT NULL DEFAULT 1 | |

### `event_service_items` table

Non-flower costs (labor, delivery, setup, rentals).

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| eventId | text NOT NULL | FK → events.id, CASCADE delete |
| name | text NOT NULL | |
| cost | real NOT NULL | |

### `proposals` table

| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| clientName | text NOT NULL | |
| eventId | text NOT NULL | FK → events.id, CASCADE delete |
| dateSent | text | null if draft |
| status | text NOT NULL DEFAULT 'draft' | draft, sent, accepted, declined |
| createdAt | text NOT NULL | ISO timestamp |

## Connection

A single `lib/db/index.ts` creates the Drizzle client using `@libsql/client`. Environment variables:

- `TURSO_DATABASE_URL` — Turso database URL
- `TURSO_AUTH_TOKEN` — Turso auth token

Both stored in `.env.local` (already gitignored by the `.env*` pattern).

## Data Access

### Queries (`lib/db/queries.ts`)

Read functions used directly by Server Components — no API routes needed.

- `getUpcomingEvents()` — events where status != "completed", sorted by date ascending. Returns events with computed totals (sum of line item costs + service item costs).
- `getEvent(id)` — single event with its line items (joined with recipe names and costs) and service items.
- `getRecipes()` — all recipes for the recipe picker dropdown on event detail pages.

Cost computation: For each line item, the recipe cost is derived from its components (same `Math.ceil(stemsNeeded / component.quantity) * component.costPerBunch` formula). The event total = sum of (recipe cost × line item quantity) + sum of service item costs.

### Server Actions (`lib/actions/events.ts`)

All functions marked with `"use server"`. Each calls `revalidatePath` after mutating.

**Event lifecycle:**
- `createEvent(formData: FormData)` — requires name and date. Optional: location, plannerName, status. Generates an ID, inserts the event, redirects to `/events/[newId]`.
- `updateEvent(formData: FormData)` — updates event fields. The event ID is included as a hidden form field. Revalidates `/events/[id]` and `/`.
- `deleteEvent(formData: FormData)` — hard deletes the event and all its line items / service items (cascade). Redirects to `/`.

**Line items (progressive building):**
- `addLineItem(formData: FormData)` — adds a recipe to an event. Fields: eventId, recipeId, quantity. Revalidates `/events/[eventId]`.
- `removeLineItem(formData: FormData)` — removes a line item by ID. Revalidates the event page.

**Service items (progressive building):**
- `addServiceItem(formData: FormData)` — adds a service fee. Fields: eventId, name, cost. Revalidates `/events/[eventId]`.
- `removeServiceItem(formData: FormData)` — removes a service item by ID. Revalidates the event page.

## Pages

### Home Page (`/`) — Updated

Same events list layout, but reads from the database via `getUpcomingEvents()` instead of mock data. No structural changes to the UI.

### New Event Page (`/events/new`)

Single-page form with fields:
- **Name** (text, required)
- **Date** (date picker, required)
- **Location** (text, optional)
- **Planner Name** (text, optional)
- **Status** (dropdown: draft/proposal-sent/confirmed/completed, defaults to "draft")

Submit calls `createEvent` action. Redirects to the new event's detail page on success.

The `+ New Event` button on the home page links here.

### Event Detail Page (`/events/[id]`) — Rebuilt

Replaces the stub. A single page with distinct sections:

**Header:**
- Event name (large), status badge, date
- "Edit" button (toggles basic info into form mode)
- "Delete" button (browser confirm dialog, then hard delete + redirect home)

**Basic Info Section:**
- Display mode: name, date, location, planner as read-only text
- Edit mode: same fields as the new event form, "Save" and "Cancel" buttons
- Edit mode is a client component toggled via local state; the form calls `updateEvent`

**Recipe Line Items Section:**
- Table with columns: Recipe Name, Quantity, Unit Cost, Line Total, Remove (× button)
- Each remove button is a form calling `removeLineItem`
- "Add Recipe" row at the bottom: recipe dropdown (populated from `getRecipes()`) + quantity input + "Add" button
- The add form calls `addLineItem`

**Service Items Section:**
- Table with columns: Description, Cost, Remove (× button)
- Each remove button is a form calling `removeServiceItem`
- "Add Service" row: name input + cost input + "Add" button
- The add form calls `addServiceItem`

**Event Total:**
- Displayed at the bottom, computed from all line items + service items

### Other Pages — Unchanged

Recipes, Proposals, Components, Settings pages continue to use mock data for now. They'll be migrated to the database in future specs.

## Seeding

### Component Database Seed (`lib/db/seed.ts`)

Reads `lib/component-database.csv`, parses it, and inserts all 729 rows into the `components` table. Handles:
- Dollar signs in price columns (strip `$` and parse as float)
- Inconsistent casing in category/unit/type columns (normalize to lowercase)
- A couple of malformed rows (category column has price values) — skip these

Run via: `npx tsx lib/db/seed.ts`

### Mock Data Seed

Also seeds the recipes, events, proposals, and their join tables from the existing `lib/mock-data.ts` data. This preserves the current demo data in the database so the app looks the same after migration.

## File Structure

```
lib/
  db/
    index.ts              — Drizzle client + libsql connection
    schema.ts             — all table definitions
    queries.ts            — read functions (getUpcomingEvents, getEvent, getRecipes)
    seed.ts               — CSV parser + mock data seeder
  actions/
    events.ts             — Server Actions for event CRUD
  mock-data.ts            — kept temporarily for non-event pages
  component-database.csv  — source CSV (already present)
app/
  page.tsx                — updated to read from DB
  events/
    new/
      page.tsx            — new event form
    [id]/
      page.tsx            — rebuilt event detail with edit/delete/line items/service items
  _components/
    event-form.tsx        — shared form component (used by new + edit)
    line-items-section.tsx — line items table + add form (client component)
    service-items-section.tsx — service items table + add form (client component)
    delete-event-button.tsx — delete with confirmation (client component)
```

## Environment Setup

User must:
1. Create a Turso database (`turso db create stems`)
2. Get the URL and token (`turso db show stems --url` / `turso db tokens create stems`)
3. Create `.env.local` with `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`
4. Run `npx drizzle-kit push` to create tables
5. Run `npx tsx lib/db/seed.ts` to populate data

## Dependencies to Add

- `drizzle-orm` — ORM
- `@libsql/client` — Turso client
- `drizzle-kit` (dev) — migration tooling
- `nanoid` — ID generation
- `tsx` (dev) — for running seed script

## Out of Scope

- Recipes CRUD (reads from DB for dropdown, but no create/edit/delete)
- Proposals CRUD
- Components CRUD (seeded, read for recipe costs, but no management UI)
- CSV import UI (seeded via script only)
- Optimistic updates / loading states beyond basic form submission
- Form validation beyond required fields (no zod yet)
- Error handling UI (toast notifications, error boundaries)
