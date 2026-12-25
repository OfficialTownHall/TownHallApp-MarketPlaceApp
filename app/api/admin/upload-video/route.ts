import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { isAdminRequest } from "@/lib/admin-auth";
import { hasDatabase } from "@/lib/db";
import {
  FEATURED_VIDEO_MAX_BYTES,
  FEATURED_VIDEO_TYPES,
  featuredVideoTypeError,
  formatBytes,
} from "@/lib/featured-video";
import { videoUploadDir } from "@/lib/video-uploads";

export const dynamic = "force-dynamic";

function sameOrigin(r: NextRequest) {
  const origin = r.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === r.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Admin featured-video upload (MySQL mode). Validates type + size +
 * container magic bytes server-side (duration is checked in the editor
 * before upload), stores the file in the upload dir and returns the URL
 * to save in Product.featuredVideo. In demo/static mode the editor keeps
 * the video in the browser instead and never calls this route.
 */
export async function POST(r: NextRequest) {
  if (!sameOrigin(r))
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  if (!isAdminRequest(r))
    return NextResponse.json({ error: "login-required" }, { status: 401 });
  if (!hasDatabase())
    return NextResponse.json(
      {
        error:
          "Demo mode: featured videos are saved in this browser only. Configure DATABASE_URL for server upload and MySQL persistence.",
      },
      { status: 501 },
    );
  const form = await r.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "No video file was uploaded." }, { status: 400 });
  const typeError = featuredVideoTypeError(file);
  if (typeError) return NextResponse.json({ error: typeError }, { status: 400 });
  if (file.size === 0)
    return NextResponse.json({ error: "The uploaded video file is empty." }, { status: 400 });
  if (file.size > FEATURED_VIDEO_MAX_BYTES)
    return NextResponse.json(
      {
        error: `Featured video is ${formatBytes(file.size)}; the limit is ${formatBytes(FEATURED_VIDEO_MAX_BYTES)}.`,
      },
      { status: 413 },
    );
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext =
    FEATURED_VIDEO_TYPES[file.type] || (file.name.toLowerCase().endsWith(".webm") ? "webm" : "mp4");
  const isMp4 = bytes.length > 12 && bytes.subarray(4, 8).toString("ascii") === "ftyp";
  const isWebm =
    bytes.length > 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
  if ((ext === "mp4" && !isMp4) || (ext === "webm" && !isWebm))
    return NextResponse.json(
      { error: "That file does not look like a valid MP4/WebM video." },
      { status: 400 },
    );
  const slug = String(form?.get("slug") || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "product";
  const name = `${slug}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const dir = videoUploadDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
  return NextResponse.json({
    ok: true,
    url: `/api/uploads/videos/${name}`,
    size: file.size,
    note: "Uploaded. Save the product to publish this featured video on its product page.",
  });
}
