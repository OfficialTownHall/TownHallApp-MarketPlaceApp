import path from "path";

// Server-side storage for admin-uploaded featured videos. Files live
// outside the database (the DB stores only the /api/uploads/videos/<file>
// URL in Product.featuredVideo) and are served by
// app/api/uploads/videos/[file]/route.ts with Range support.
// Set MARKETPLACE_UPLOAD_DIR on the host to a persistent writable folder;
// the default is public/uploads/videos inside the app.
export function videoUploadDir(): string {
  return (
    process.env.MARKETPLACE_UPLOAD_DIR ||
    path.join(process.cwd(), "public", "uploads", "videos")
  );
}

export const UPLOADED_VIDEO_FILE_RE = /^[a-z0-9][a-z0-9-]*-\d+-[a-f0-9]{8}\.(mp4|webm)$/;
