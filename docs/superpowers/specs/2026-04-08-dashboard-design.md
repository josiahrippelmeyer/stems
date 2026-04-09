# Stems Dashboard — Design Spec

## Overview

Stems is a suite of tools for solo/small-shop event and wedding florists. The primary user is a solo florist who designs custom arrangements per event and occasionally hires contract employees for larger jobs.

This spec covers the initial build: a navigable skeleton with a dashboard home page, stub pages for each main section, and realistic mock data powering every view. All data is hardcoded — no database, no API, no auth.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4 (CSS-first config, already set up)
- TypeScript

## Visual Direction

Clean and minimal. Lots of white space, muted neutral tones, understated typography. Notion/Linear territory — professional tool, not decorative. No brand colors yet beyond black, white, and grays with subtle colored status badges.

## App Shell

Persistent left sidebar navigation with the main content area to the right.

### Sidebar

Fixed-width left sidebar (~200–220px) with:

- **Logo/wordmark** — "Stems" at the top
- **Nav links** — Events (home), Recipes, Proposals, Components
- **Settings** — pinned to the bottom

Active page is highlighted. Sidebar is always visible (no collapse for this phase).

### Main Content Area

Full remaining width. Each page gets:

- A header area with page title and primary action button where applicable
- The page body below

## Pages

### Events (`/`) — Home Page

The home page is purely an events list. No stats, no widgets, no dashboards — just a chronological list of upcoming events.

Each event is a horizontal card/row showing:

| Field | Description |
|-------|-------------|
| **Date** | Calendar-style block (month, day number, day of week) on the left |
| **Event name** | Bold title (e.g., "Martinez Wedding") |
| **Location** | Venue name and area |
| **Wedding planner** | Planner's name, or a dash if none |
| **Total cost** | Dollar amount for the full event |
| **Status badge** | Colored pill — Draft, Proposal Sent, Confirmed, Prep [day] |

Header shows "Upcoming Events" with a count and a "+ New Event" button.

Clicking an event navigates to `/events/[id]` (stub page).

### Recipes (`/recipes`)

A list view of saved recipe templates.

Each row shows:

- Recipe name
- Brief description
- Number of components
- Estimated cost (calculated from component costs)

Header: "Recipes" with a "+ New Recipe" button.

Clicking navigates to `/recipes/[id]` (stub page).

### Proposals (`/proposals`)

A list of proposals across all events.

Each row shows:

- Client name
- Event name
- Date sent
- Total amount
- Status (Draft / Sent / Accepted / Declined)

Header: "Proposals" with a "+ New Proposal" button.

Clicking navigates to `/proposals/[id]` (stub page).

### Components (`/components`)

The ingredient/stem database. Table-style layout.

Columns:

- Stem name
- Category (Flower / Greenery / Filler / Hardgood)
- Color
- Stems per bunch
- Cost per bunch
- Supplier

Header: "Components" with a "+ Add Component" button.

This is the data that will eventually support CSV import.

### Settings (`/settings`)

Minimal stub page — title and "Coming soon" placeholder.

### Detail Stubs (`/events/[id]`, `/recipes/[id]`, `/proposals/[id]`)

Each shows the item's name from mock data and a placeholder body ("Details coming soon"). Provides a back link to the parent list.

## Mock Data Model

All data lives in a single `lib/mock-data.ts` file as typed constants. Structured to map cleanly to a real database later.

### Component

```typescript
type Component = {
  id: string;
  name: string;
  category: "flower" | "greenery" | "filler" | "hardgood";
  color: string;
  stemsPerBunch: number;
  costPerBunch: number;
  supplier: string;
};
```

### Recipe

A named arrangement composed of components.

```typescript
type RecipeComponent = {
  componentId: string;
  stemsNeeded: number;
};

type Recipe = {
  id: string;
  name: string;
  description: string;
  components: RecipeComponent[];
};
```

Cost is derived: for each component in the recipe, calculate `Math.ceil(stemsNeeded / component.stemsPerBunch) * component.costPerBunch` and sum.

### Event

```typescript
type EventLineItem = {
  recipeId: string;
  quantity: number;
};

type EventServiceItem = {
  name: string;
  cost: number;
};

type Event = {
  id: string;
  name: string;
  date: string; // ISO date
  location: string;
  status: "draft" | "proposal-sent" | "confirmed" | "completed";
  plannerName: string | null;
  lineItems: EventLineItem[];
  serviceItems: EventServiceItem[]; // labor, delivery, setup, rentals
};
```

Total cost = sum of (recipe cost × quantity for each line item) + sum of service item costs.

### Proposal

```typescript
type Proposal = {
  id: string;
  clientName: string;
  eventId: string;
  dateSent: string | null; // ISO date, null if draft
  status: "draft" | "sent" | "accepted" | "declined";
};
```

Total amount is derived from the linked event's total cost.

### Relationship Chain

```
Components → Recipes → Events → Proposals
```

Components are the atoms. Recipes compose them into arrangements. Events group recipes with logistics/service costs. Proposals present an event's pricing to the client.

## Mock Data Volume

- ~15–20 components (mix of flowers, greenery, fillers, hardgoods)
- ~5–8 recipes
- ~5–6 events (spread across next 2 months, mixed statuses)
- ~4–5 proposals (linked to events, mixed statuses)

Enough to make every page feel populated without being overwhelming.

## File Structure

```
app/
  layout.tsx          — app shell with sidebar
  page.tsx            — events home page (/)
  events/
    [id]/
      page.tsx        — event detail stub
  recipes/
    page.tsx          — recipes list
    [id]/
      page.tsx        — recipe detail stub
  proposals/
    page.tsx          — proposals list
    [id]/
      page.tsx        — proposal detail stub
  components/
    page.tsx          — components table
  settings/
    page.tsx          — settings stub
  globals.css         — Tailwind v4 imports + theme
lib/
  mock-data.ts        — all mock data + TypeScript types
```

## Out of Scope

- Authentication / user accounts
- Database / persistence
- CSV import
- Real interactivity (filtering, sorting, search)
- Dark mode
- Mobile / responsive (desktop-first for now)
- Any actual CRUD operations
