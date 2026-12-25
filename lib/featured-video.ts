// Shared featured-video upload rules (admin editor + upload API).
export const FEATURED_VIDEO_MAX_BYTES = 100 * 1024 * 1024; // server/MySQL upload
export const FEATURED_VIDEO_DEMO_MAX_BYTES = 4 * 1024 * 1024; // browser-local demo storage
export const FEATURED_VIDEO_MAX_DURATION_SECONDS = 600; // 10 minutes
export const FEATURED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function featuredVideoTypeError(file: { type: string; name: string }): string | null {
  if (FEATURED_VIDEO_TYPES[file.type]) return null;
  if (/\.(mp4|webm)$/i.test(file.name)) return null;
  return "Featured video must be an MP4 or WebM file.";
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Values allowed in Product.featuredVideo / featuredVideoPoster. */
export function sanitizeFeaturedVideo(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  if (/^https:\/\//i.test(v)) return v;
  if (/^\/(api\/uploads\/videos|assets)\/[A-Za-z0-9._\-/]+$/.test(v)) return v;
  if (/^data:video\/(mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 8 * 1024 * 1024)
    return v;
  return null;
}

export function sanitizeFeaturedPoster(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  if (/^https:\/\//i.test(v)) return v;
  if (/^\/?(api\/uploads\/videos|assets)\/[A-Za-z0-9._\-/]+$/.test(v)) return v;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 8 * 1024 * 1024)
    return v;
  return null;
}
