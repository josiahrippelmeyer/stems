import { eq, ne, asc, gte, lt, desc, and } from "drizzle-orm";
import { db } from "./index";
import * as schema from "./schema";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export async function getUpcomingEvents() {
  const rows = await db
    .select()
    .from(schema.events)
    .where(and(ne(schema.events.status, "completed"), gte(schema.events.date, todayISO())))
    .orderBy(asc(schema.events.date));

  const eventsWithTotals = await Promise.all(
    rows.map(async (event) => {
      const total = await getEventTotal(event.id);
      return { ...event, total };
    })
  );

  return eventsWithTotals;
}

export async function getPastEvents() {
  const rows = await db
    .select()
    .from(schema.events)
    .where(lt(schema.events.date, todayISO()))
    .orderBy(desc(schema.events.date));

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

  const markupMap = await buildMarkupMap();

  const lineItems = await db
    .select({
      id: schema.eventLineItems.id,
      recipeId: schema.eventLineItems.recipeId,
      quantity: schema.eventLineItems.quantity,
      recipeName: schema.recipes.name,
      recipeNotes: schema.recipes.notes,
    })
    .from(schema.eventLineItems)
    .innerJoin(schema.recipes, eq(schema.eventLineItems.recipeId, schema.recipes.id))
    .where(eq(schema.eventLineItems.eventId, id));

  const lineItemsWithDetails = await Promise.all(
    lineItems.map(async (li) => {
      const comps = await db
        .select({
          id: schema.recipeComponents.id,
          componentId: schema.recipeComponents.componentId,
          componentName: schema.components.name,
          category: schema.components.category,
          stemsNeeded: schema.recipeComponents.stemsNeeded,
          bunchSize: schema.components.quantity,
          costPerUnit: schema.components.costPerUnit,
          costPerBunch: schema.components.costPerBunch,
          imageUrl: schema.components.imageUrl,
        })
        .from(schema.recipeComponents)
        .innerJoin(schema.components, eq(schema.recipeComponents.componentId, schema.components.id))
        .where(eq(schema.recipeComponents.recipeId, li.recipeId));

      const components = comps.map((c) => {
        const markup = getMarkupMultiplier(markupMap, c.category);
        const markedUpCostPerUnit = c.costPerUnit * markup;
        return {
          ...c,
          markup,
          markedUpCostPerUnit,
          lineCost: c.stemsNeeded * markedUpCostPerUnit,
        };
      });

      const recipeCost = components.reduce((sum, c) => sum + c.lineCost, 0);

      return {
        ...li,
        components,
        recipeCost,
        lineTotal: recipeCost * li.quantity,
      };
    })
  );

  const serviceItems = await db
    .select()
    .from(schema.eventServiceItems)
    .where(eq(schema.eventServiceItems.eventId, id));

  const flowerTotal = lineItemsWithDetails.reduce((sum, li) => sum + li.lineTotal, 0);
  const serviceTotal = serviceItems.reduce((sum, si) => sum + si.cost, 0);

  return {
    ...event,
    lineItems: lineItemsWithDetails,
    serviceItems,
    total: flowerTotal + serviceTotal,
  };
}

export async function getRecipeCost(recipeId: string): Promise<number> {
  const markupMap = await buildMarkupMap();

  const recipeComps = await db
    .select({
      stemsNeeded: schema.recipeComponents.stemsNeeded,
      costPerUnit: schema.components.costPerUnit,
      category: schema.components.category,
    })
    .from(schema.recipeComponents)
    .innerJoin(schema.components, eq(schema.recipeComponents.componentId, schema.components.id))
    .where(eq(schema.recipeComponents.recipeId, recipeId));

  return recipeComps.reduce((sum, rc) => {
    const markup = getMarkupMultiplier(markupMap, rc.category);
    return sum + rc.stemsNeeded * rc.costPerUnit * markup;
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

export async function getMarkups() {
  return db.select().from(schema.markups);
}

export type MarkupMap = Record<string, number>;

export async function buildMarkupMap(): Promise<MarkupMap> {
  const rows = await getMarkups();
  const map: MarkupMap = {};
  for (const r of rows) {
    map[r.category] = r.multiplier;
  }
  return map;
}

function getMarkupMultiplier(map: MarkupMap, category: string): number {
  return map[category] ?? 1;
}

export async function getRecipes() {
  return db.select().from(schema.recipes).orderBy(asc(schema.recipes.name));
}

export async function getComponents() {
  return db.select().from(schema.components).orderBy(asc(schema.components.name));
}

export async function getEventForExport(eventId: string) {
  const [event] = await db
    .select()
    .from(schema.events)
    .where(eq(schema.events.id, eventId));

  if (!event) return null;

  const lineItems = await db
    .select({
      id: schema.eventLineItems.id,
      recipeId: schema.eventLineItems.recipeId,
      quantity: schema.eventLineItems.quantity,
      recipeName: schema.recipes.name,
      recipeNotes: schema.recipes.notes,
    })
    .from(schema.eventLineItems)
    .innerJoin(schema.recipes, eq(schema.eventLineItems.recipeId, schema.recipes.id))
    .where(eq(schema.eventLineItems.eventId, eventId));

  const lineItemsWithComponents = await Promise.all(
    lineItems.map(async (li) => {
      const comps = await db
        .select({
          componentName: schema.components.name,
          stemsNeeded: schema.recipeComponents.stemsNeeded,
          unit: schema.components.unit,
          imageUrl: schema.components.imageUrl,
        })
        .from(schema.recipeComponents)
        .innerJoin(schema.components, eq(schema.recipeComponents.componentId, schema.components.id))
        .where(eq(schema.recipeComponents.recipeId, li.recipeId));

      return { ...li, components: comps };
    })
  );

  return { ...event, lineItems: lineItemsWithComponents };
}

export async function getEventByShareToken(token: string) {
  const [row] = await db
    .select({ eventId: schema.shareTokens.eventId })
    .from(schema.shareTokens)
    .where(eq(schema.shareTokens.token, token));

  if (!row) return null;

  return getEventForExport(row.eventId);
}

export async function getShareTokenForEvent(eventId: string) {
  const [row] = await db
    .select({ token: schema.shareTokens.token })
    .from(schema.shareTokens)
    .where(eq(schema.shareTokens.eventId, eventId));

  return row?.token ?? null;
}

export async function getComponentsForSearch() {
  return db
    .select({
      id: schema.components.id,
      name: schema.components.name,
      category: schema.components.category,
    })
    .from(schema.components)
    .orderBy(asc(schema.components.name));
}
