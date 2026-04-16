import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { uploadComponentImage, deleteGcsObject } from "@/lib/gcs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const componentId = formData.get("componentId") as string | null;

  if (!file || !componentId) {
    return NextResponse.json(
      { error: "file and componentId are required" },
      { status: 400 },
    );
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Only image files are allowed" },
      { status: 400 },
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File must be under 10 MB" },
      { status: 400 },
    );
  }

  const [existing] = await db
    .select({ imageUrl: schema.components.imageUrl })
    .from(schema.components)
    .where(eq(schema.components.id, componentId));

  if (!existing) {
    return NextResponse.json(
      { error: "Component not found" },
      { status: 404 },
    );
  }

  if (existing.imageUrl) {
    await deleteGcsObject(existing.imageUrl).catch(() => {});
  }

  const imageUrl = await uploadComponentImage(componentId, file);

  await db
    .update(schema.components)
    .set({ imageUrl })
    .where(eq(schema.components.id, componentId));

  return NextResponse.json({ imageUrl });
}
