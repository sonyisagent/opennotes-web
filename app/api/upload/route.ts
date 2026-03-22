import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-helper";
import { uploadImage } from "@/lib/r2";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const hasR2Config =
  !!process.env.CLOUDFLARE_R2_ACCESS_KEY_ID &&
  !!process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY &&
  !!process.env.CLOUDFLARE_R2_BUCKET &&
  !!process.env.CLOUDFLARE_R2_ENDPOINT;

async function saveLocalCopy(buffer: Buffer, originalName: string, mimeType: string) {
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const ext = mimeType.split("/")[1] || "bin";
  const safeName = originalName.replace(/\s+/g, "").toLowerCase();
  const fileName = `${uuidv4()}-${safeName || "image"}.${ext}`;
  await writeFile(path.join(uploadDir, fileName), buffer);
  return {
    url: `/uploads/${fileName}`,
    key: fileName,
    size: buffer.length,
    mimeType,
  };
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024} MB` },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type. Allowed: ${ALLOWED_MIME_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let result;
    let storage: "r2" | "local" = "local";

    if (hasR2Config) {
      try {
        result = await uploadImage(buffer, file.name, file.type);
        storage = "r2";
      } catch (err) {
        console.warn("R2 upload failed, falling back to local storage", err);
        result = await saveLocalCopy(buffer, file.name, file.type);
        storage = "local";
      }
    } else {
      result = await saveLocalCopy(buffer, file.name, file.type);
    }

    return NextResponse.json({
      success: true,
      url: result.url,
      key: result.key,
      size: result.size,
      mimeType: result.mimeType,
      storage,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
