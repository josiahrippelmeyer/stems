import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const BUCKET = process.env.GCS_BUCKET_NAME!;

const client = new S3Client({
  endpoint: "https://storage.googleapis.com",
  region: "auto",
  credentials: {
    accessKeyId: process.env.GCS_HMAC_ACCESS_KEY!,
    secretAccessKey: process.env.GCS_HMAC_SECRET!,
  },
});

function objectKey(componentId: string, filename: string) {
  const ext = filename.split(".").pop() ?? "jpg";
  return `components/${componentId}/${Date.now()}.${ext}`;
}

export function publicUrl(key: string) {
  return `https://storage.googleapis.com/${BUCKET}/${key}`;
}

export async function uploadComponentImage(
  componentId: string,
  file: File,
): Promise<string> {
  const key = objectKey(componentId, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    }),
  );

  return publicUrl(key);
}

export async function deleteGcsObject(url: string) {
  const prefix = `https://storage.googleapis.com/${BUCKET}/`;
  if (!url.startsWith(prefix)) return;
  const key = url.slice(prefix.length);

  await client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
  );
}
