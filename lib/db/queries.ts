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

export async function getComponents() {
  return db.select().from(schema.components).orderBy(asc(schema.components.name));
}
