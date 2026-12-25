import { createHash, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { spawn } from "child_process";
import { existsSync } from "fs";
import { promisify } from "util";
import { db, hasDatabase } from "@/lib/db";

// Marketplace customer auth, copied in behavior from the TownHall app
// login/register/forgot-password flow:
// - register creates a CUSTOMER account (role fixed server-side) and
//   signs the new customer in immediately;
// - login accepts e-mail OR username, remember-me = 30 days, otherwise
//   1 day, with a dummy-hash verify so timing does not reveal whether
//   an account exists;
// - forgot-password always returns the same generic message (no
//   account enumeration); reset tokens are hashed at rest, single-use
//   and expire after 1 hour; resetting revokes every session.
// Passwords are scrypt-hashed with Node's built-in crypto (no extra
// dependency). Without DATABASE_URL the auth pages run in clearly
// labelled browser demo mode instead (see components/auth-pages.tsx).

export const SESSION_COOKIE = "mkt_session";
const scryptAsync = promisify(scrypt);
type Any = any;
// The generated Prisma client is refreshed by `prisma generate` on
// install; cast so this file also type-checks against an older client.
const prisma = db as Any;

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string | null | undefined,
): Promise<boolean> {
  if (!stored || typeof password !== "string" || password.length > 1024) {
    // Still do the work against a dummy salt for timing parity.
    await scryptAsync(String(password || ""), "townhall-marketplace-dummy", 64).catch(() => null);
    return false;
  }
  const [scheme, salt, hex] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const key = (await scryptAsync(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hex, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

export function passwordPolicyError(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (new TextEncoder().encode(password).length > 72)
    return "Password must be 72 bytes or fewer";
  return null;
}

export const isValidEmail = (email: string) =>
  email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

export function usernameBaseFromEmail(email: string): string {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-._]+|[-._]+$/g, "")
    .slice(0, 30);
  return base || "member";
}

export async function uniqueUsername(email: string): Promise<string> {
  const base = usernameBaseFromEmail(email);
  let username = base;
  for (let n = 2; n < 100; n++) {
    const taken = await prisma.user
      .findUnique({ where: { username }, select: { id: true } })
      .catch(() => null);
    if (!taken) return username;
    username = `${base}${n}`.slice(0, 30);
  }
  return `${base}-${randomBytes(3).toString("hex")}`.slice(0, 30);
}

export function publicUser(user: Any) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username || null,
    role: user.role,
    storeName: user.storeName || null,
  };
}

function cookieSecure(req: Request): string {
  const origin = process.env.MARKETPLACE_URL || process.env.APP_URL || "";
  if (origin.startsWith("https://")) return "; Secure";
  const proto = (
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    new URL(req.url).protocol.replace(":", "")
  ).toLowerCase();
  return proto === "https" ? "; Secure" : "";
}

export function sessionCookie(token: string, req: Request, remember = true) {
  const maxAge = (remember ? 30 : 1) * 24 * 3600;
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${cookieSecure(req)}`;
}

export function clearSessionCookie(req: Request) {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${cookieSecure(req)}`;
}

function cookieToken(req: Request): string | null {
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === SESSION_COOKIE) {
      try {
        return decodeURIComponent(rest.join("=")) || null;
      } catch {
        return rest.join("=") || null;
      }
    }
  }
  return null;
}

export async function createSession(userId: number, req: Request, remember = true) {
  const token = randomBytes(32).toString("hex");
  await prisma.loginSession.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      userAgent: (req.headers.get("user-agent") || "").slice(0, 512) || null,
      ipAddress: clientIp(req).slice(0, 64) || null,
      expiresAt: new Date(Date.now() + (remember ? 30 : 1) * 24 * 3600 * 1000),
    },
  });
  return token;
}

export async function destroySession(req: Request) {
  const token = cookieToken(req);
  if (!token || !hasDatabase()) return;
  await prisma.loginSession
    .updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } })
    .catch(() => undefined);
}

export async function sessionUser(req: Request) {
  if (!hasDatabase()) return null;
  const token = cookieToken(req);
  if (!token) return null;
  const session = await prisma.loginSession
    .findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } })
    .catch(() => null);
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null;
  if (!session.user.active) return null;
  return session.user;
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    ""
  );
}

// Small in-process rate limiter (same spirit as the TownHall app's
// per-IP limits; a multi-instance deployment should use a shared store).
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimited(req: Request, action: string, limit: number, windowMs: number, extra = "") {
  const key = `${action}:${clientIp(req)}:${extra.toLowerCase()}`;
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

export async function issuePasswordResetToken(userId: number): Promise<string | null> {
  const recent = await prisma.passwordResetToken.findFirst({
    where: { userId, usedAt: null, createdAt: { gt: new Date(Date.now() - 60_000) } },
    orderBy: { createdAt: "desc" },
  });
  if (recent) return null; // 1-minute cooldown, as in the TownHall app
  const token = randomBytes(32).toString("hex");
  await prisma.passwordResetToken.updateMany({
    where: { userId, usedAt: null },
    data: { usedAt: new Date() },
  });
  await prisma.passwordResetToken.create({
    data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3600_000) },
  });
  return token;
}

export function passwordResetUrl(req: Request, token: string): string {
  const origin = (process.env.MARKETPLACE_URL || process.env.APP_URL || new URL(req.url).origin).replace(/\/$/, "");
  return `${origin}/reset-password?token=${encodeURIComponent(token)}`;
}

/**
 * Send the reset link through the host sendmail binary (the usual
 * cPanel/shared-hosting path). From defaults to the TownHall support
 * address; override with MAIL_FROM / MAIL_FROM_NAME. Failures are
 * swallowed by the caller so the forgot-password response stays
 * generic; the token itself is never logged or returned.
 */
export async function deliverPasswordResetEmail(email: string, resetUrl: string): Promise<boolean> {
  const from = (process.env.MAIL_FROM || "support@townhall.software").trim();
  const fromName = (process.env.MAIL_FROM_NAME || "TownHall Marketplace").replace(/[\r\n<>"]/g, "").trim();
  const sendmail = ["/usr/sbin/sendmail", "/usr/lib/sendmail"].find((path) => existsSync(path));
  if (!sendmail) {
    console.info("[marketplace-auth] password reset requested; no sendmail binary found, email not sent.");
    return false;
  }
  const message = [
    `From: ${fromName} <${from}>`,
    `To: ${email}`,
    "Subject: Reset your TownHall Marketplace password",
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    "We received a request to reset your TownHall Marketplace password.",
    "",
    `Reset it here (link expires in 1 hour): ${resetUrl}`,
    "",
    "If you did not request this, you can ignore this email.",
    "",
  ].join("\n");
  return new Promise((resolve) => {
    const child = spawn(sendmail, ["-t", "-i"], { stdio: ["pipe", "ignore", "ignore"] });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
    child.stdin.end(message);
  });
}

export { prisma as authDb };
