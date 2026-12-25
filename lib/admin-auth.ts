import crypto from "crypto";

// Marketplace admin sign-in (separate from customer accounts): the
// ADMIN_PASSWORD host env var plus an HMAC session cookie. Without
// ADMIN_PASSWORD the admin runs in clearly-labelled browser demo mode
// and is treated as signed in, exactly as before.
export const ADMIN_COOKIE = "mkt_admin";

export function adminToken(): string {
  return crypto
    .createHmac(
      "sha256",
      process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "demo",
    )
    .update("townhall-marketplace-admin")
    .digest("hex");
}

export function isAdminRequest(req: Request): boolean {
  if (!process.env.ADMIN_PASSWORD) return true; // labelled demo mode
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === ADMIN_COOKIE) {
      const value = rest.join("=");
      const expected = adminToken();
      return (
        value.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected))
      );
    }
  }
  return false;
}
