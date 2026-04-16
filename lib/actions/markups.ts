"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export async function updateMarkup(formData: FormData) {
  const id = formData.get("id") as string;
  const multiplier = parseFloat(formData.get("multiplier") as string);

  if (!id || isNaN(multiplier) || multiplier < 0) return;

  await db
    .update(schema.markups)
    .set({ multiplier })
    .where(eq(schema.markups.id, id));

  revalidatePath("/settings");
  revalidatePath("/events", "layout");
  revalidatePath("/", "layout");
}
