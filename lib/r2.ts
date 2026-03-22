import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

const isConfigured =
  !!process.env.CLOUDFLARE_R2_ENDPOINT &&
  !!process.env.CLOUDFLARE_R2_ACCESS_KEY_ID &&
  !!process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY &&
  !!process.env.CLOUDFLARE_R2_BUCKET &&
  !!process.env.CLOUDFLARE_R2_PUBLIC_URL;

const s3Client = isConfigured
  ? new S3Client({
      region: "auto",
      endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
      credentials: {
        accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
      },
    })
  : null;

const BUCKET = process.env.CLOUDFLARE_R2_BUCKET || "";
const PUBLIC_URL = process.env.CLOUDFLARE_R2_PUBLIC_URL || "";

export interface UploadResult {
  url: string;
  key: string;
  size: number;
  mimeType: string;
}

function ensureConfigured() {
  if (!isConfigured || !s3Client) {
    throw new Error("Cloudflare R2 is not configured. Set CLOUDFLARE_R2_* env vars or use the local upload fallback.");
  }
}

export async function optimizeImage(
  inputBuffer: Buffer,
  originalMime: string
): Promise<{ buffer: Buffer; mimeType: string; width: number; height: number }> {
  if (!originalMime.startsWith("image/")) {
    return {
      buffer: inputBuffer,
      mimeType: originalMime,
      width: 0,
      height: 0,
    };
  }

  let image = sharp(inputBuffer);
  const metadata = await image.metadata();

  if (metadata.width && metadata.width > 2000) {
    image = image.resize({ width: 2000 });
  }

  const webpBuffer = await image.webp({ quality: 80 }).toBuffer();

  return {
    buffer: webpBuffer,
    mimeType: "image/webp",
    width: metadata.width || 0,
    height: metadata.height || 0,
  };
}

export async function uploadImage(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  ensureConfigured();
  const { buffer, mimeType: finalMime } = await optimizeImage(fileBuffer, mimeType);
  const ext = finalMime.split("/")[1] || "webp";
  const key = `uploads/${uuidv4()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: finalMime,
  });

  await s3Client!.send(command);

  const url = `${PUBLIC_URL}/${key}`;
  return { url, key, size: buffer.length, mimeType: finalMime };
}

export async function uploadToR2(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  ensureConfigured();
  const ext = originalName.includes(".")
    ? originalName.split(".").pop()
    : mimeType.split("/")[1] || "bin";
  const key = `uploads/${uuidv4()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
  });

  await s3Client!.send(command);

  const url = `${PUBLIC_URL}/${key}`;
  return { url, key, size: fileBuffer.length, mimeType };
}

export async function deleteFromR2(key: string): Promise<void> {
  ensureConfigured();
  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });
  await s3Client!.send(command);
}
