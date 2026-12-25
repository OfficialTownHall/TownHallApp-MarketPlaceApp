import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { UPLOADED_VIDEO_FILE_RE, videoUploadDir } from "@/lib/video-uploads";

export const dynamic = "force-dynamic";

/** Serve an admin-uploaded featured video with HTTP Range support. */
export async function GET(
  r: NextRequest,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!UPLOADED_VIDEO_FILE_RE.test(file))
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const full = path.join(videoUploadDir(), file);
  let stat;
  try {
    stat = await fs.stat(full);
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const type = file.endsWith(".webm") ? "video/webm" : "video/mp4";
  const range = r.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (match) {
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
    if (start > end || start >= stat.size)
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${stat.size}` },
      });
    const handle = await fs.open(full, "r");
    const buffer = Buffer.alloc(end - start + 1);
    await handle.read(buffer, 0, buffer.length, start);
    await handle.close();
    return new NextResponse(new Uint8Array(buffer), {
      status: 206,
      headers: {
        "Content-Type": type,
        "Content-Length": String(buffer.length),
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }
  const data = await fs.readFile(full);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(stat.size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
