"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export async function createRecipeForEvent(formData: FormData) {
  const eventId = formData.get("eventId") as string;
  if (!eventId) throw new Error("Event ID is required");

  const recipeId = nanoid();

  await db.insert(schema.recipes).values({
    id: recipeId,
    name: "New Recipe",
  });

  await db.insert(schema.eventLineItems).values({
    id: nanoid(),
    eventId,
    recipeId,
    quantity: 1,
  });

  revalidatePath(`/events/${eventId}`);
}

export async function updateRecipeName(formData: FormData) {
  const recipeId = formData.get("recipeId") as string;
  const name = formData.get("name") as string;
  const eventId = formData.get("eventId") as string;

  if (!recipeId || !name) throw new Error("Recipe ID and name are required");

  await db
    .update(schema.recipes)
    .set({ name, updatedAt: new Date().toISOString() })
    .where(eq(schema.recipes.id, recipeId));

  revalidatePath(`/events/${eventId}`);
}

export async function updateRecipeNotes(formData: FormData) {
  const recipeId = formData.get("recipeId") as string;
  const notes = (formData.get("notes") as string) || null;
  const eventId = formData.get("eventId") as string;

  if (!recipeId) throw new Error("Recipe ID is required");

  await db
    .update(schema.recipes)
    .set({ notes, updatedAt: new Date().toISOString() })
    .where(eq(schema.recipes.id, recipeId));

  revalidatePath(`/events/${eventId}`);
}

export async function updateLineItemQuantity(formData: FormData) {
  const lineItemId = formData.get("lineItemId") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const eventId = formData.get("eventId") as string;

  if (!lineItemId || isNaN(quantity) || quantity < 1) throw new Error("Valid line item ID and quantity are required");

  await db
    .update(schema.eventLineItems)
    .set({ quantity })
    .where(eq(schema.eventLineItems.id, lineItemId));

  revalidatePath(`/events/${eventId}`);
}

export async function addRecipeComponent(formData: FormData) {
  const recipeId = formData.get("recipeId") as string;
  const componentId = formData.get("componentId") as string;
  const stemsNeeded = parseFloat(formData.get("stemsNeeded") as string);
  const eventId = formData.get("eventId") as string;

  if (!recipeId || !componentId || isNaN(stemsNeeded)) throw new Error("Recipe ID, component ID, and stems needed are required");

  await db.insert(schema.recipeComponents).values({
    id: nanoid(),
    recipeId,
    componentId,
    stemsNeeded,
  });

  await db
    .update(schema.recipes)
    .set({ updatedAt: new Date().toISOString() })
    .where(eq(schema.recipes.id, recipeId));

  revalidatePath(`/events/${eventId}`);
}

export async function updateRecipeComponent(formData: FormData) {
  const id = formData.get("id") as string;
  const stemsNeeded = parseFloat(formData.get("stemsNeeded") as string);
  const eventId = formData.get("eventId") as string;

  if (!id || isNaN(stemsNeeded)) throw new Error("Component ID and stems needed are required");

  await db
    .update(schema.recipeComponents)
    .set({ stemsNeeded })
    .where(eq(schema.recipeComponents.id, id));

  revalidatePath(`/events/${eventId}`);
}

export async function removeRecipeComponent(formData: FormData) {
  const id = formData.get("id") as string;
  const eventId = formData.get("eventId") as string;

  if (!id) throw new Error("Recipe component ID is required");

  await db.delete(schema.recipeComponents).where(eq(schema.recipeComponents.id, id));

  revalidatePath(`/events/${eventId}`);
}

export async function removeRecipeFromEvent(formData: FormData) {
  const lineItemId = formData.get("lineItemId") as string;
  const recipeId = formData.get("recipeId") as string;
  const eventId = formData.get("eventId") as string;

  if (!lineItemId || !recipeId) throw new Error("Line item ID and recipe ID are required");

  await db.delete(schema.eventLineItems).where(eq(schema.eventLineItems.id, lineItemId));

  const otherUses = await db
    .select({ id: schema.eventLineItems.id })
    .from(schema.eventLineItems)
    .where(eq(schema.eventLineItems.recipeId, recipeId));

  if (otherUses.length === 0) {
    await db.delete(schema.recipes).where(eq(schema.recipes.id, recipeId));
  }

  revalidatePath(`/events/${eventId}`);
}
