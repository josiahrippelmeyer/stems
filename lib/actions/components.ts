"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { deleteGcsObject } from "@/lib/gcs";

export async function createComponent(formData: FormData) {
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const unit = formData.get("unit") as string;
  const type = formData.get("type") as string;
  const costPerUnit = parseFloat(formData.get("costPerUnit") as string);
  const costPerBunch = parseFloat(formData.get("costPerBunch") as string);

  if (!name || !category || isNaN(quantity) || !unit || !type || isNaN(costPerUnit) || isNaN(costPerBunch)) {
    throw new Error("All fields are required");
  }

  await db.insert(schema.components).values({
    id: nanoid(),
    name,
    category,
    quantity,
    unit,
    type,
    costPerUnit,
    costPerBunch,
  });

  revalidatePath("/components");
}

export async function updateComponent(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const unit = formData.get("unit") as string;
  const type = formData.get("type") as string;
  const costPerUnit = parseFloat(formData.get("costPerUnit") as string);
  const costPerBunch = parseFloat(formData.get("costPerBunch") as string);

  if (!id || !name || !category || isNaN(quantity) || !unit || !type || isNaN(costPerUnit) || isNaN(costPerBunch)) {
    throw new Error("All fields are required");
  }

  await db
    .update(schema.components)
    .set({ name, category, quantity, unit, type, costPerUnit, costPerBunch })
    .where(eq(schema.components.id, id));

  revalidatePath("/components");
}

export async function deleteComponentImage(formData: FormData) {
  const id = formData.get("id") as string;
  if (!id) throw new Error("Component ID is required");

  const [comp] = await db
    .select({ imageUrl: schema.components.imageUrl })
    .from(schema.components)
    .where(eq(schema.components.id, id));

  if (comp?.imageUrl) {
    await deleteGcsObject(comp.imageUrl).catch(() => {});
  }

  await db
    .update(schema.components)
    .set({ imageUrl: null })
    .where(eq(schema.components.id, id));

  revalidatePath("/components");
}

export async function deleteComponent(formData: FormData) {
  const id = formData.get("id") as string;
  if (!id) throw new Error("Component ID is required");

  const [comp] = await db
    .select({ imageUrl: schema.components.imageUrl })
    .from(schema.components)
    .where(eq(schema.components.id, id));

  if (comp?.imageUrl) {
    await deleteGcsObject(comp.imageUrl).catch(() => {});
  }

  await db.delete(schema.components).where(eq(schema.components.id, id));

  revalidatePath("/components");
}
