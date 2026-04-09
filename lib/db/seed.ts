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
        { name: "Labor (2 assistants x 8 hrs)", cost: 640 },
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
        { name: "Labor (4 assistants x 10 hrs)", cost: 1600 }, { name: "Delivery & Setup", cost: 500 },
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
        { name: "Labor (3 assistants x 10 hrs)", cost: 1200 }, { name: "Delivery & Setup", cost: 450 },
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
