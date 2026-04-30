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

export async function updateEventNotes(formData: FormData) {
  const id = formData.get("id") as string;
  const notes = (formData.get("notes") as string) || null;

  if (!id) throw new Error("Event ID is required");

  await db
    .update(schema.events)
    .set({ notes, updatedAt: new Date().toISOString() })
    .where(eq(schema.events.id, id));

  revalidatePath(`/events/${id}`);
}

export async function createShareLink(eventId: string): Promise<string> {
  const existing = await db
    .select({ token: schema.shareTokens.token })
    .from(schema.shareTokens)
    .where(eq(schema.shareTokens.eventId, eventId));

  if (existing.length > 0) return existing[0].token;

  const token = nanoid();
  await db.insert(schema.shareTokens).values({ eventId, token });

  return token;
}

export async function removeServiceItem(formData: FormData) {
  const id = formData.get("id") as string;
  const eventId = formData.get("eventId") as string;

  if (!id) throw new Error("Service item ID is required");

  await db.delete(schema.eventServiceItems).where(eq(schema.eventServiceItems.id, id));

  revalidatePath(`/events/${eventId}`);
}
