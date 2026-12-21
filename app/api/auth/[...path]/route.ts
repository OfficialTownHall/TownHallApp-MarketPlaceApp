import { NextRequest, NextResponse } from "next/server";
import { hasDatabase } from "@/lib/db";
import {
  authDb as db,
  clearSessionCookie,
  createSession,
  deliverPasswordResetEmail,
  destroySession,
  hashPassword,
  hashToken,
  isValidEmail,
  issuePasswordResetToken,
  passwordPolicyError,
  passwordResetUrl,
  publicUser,
  rateLimited,
  sessionCookie,
  sessionUser,
  uniqueUsername,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

const GENERIC_FORGOT =
  "If an account exists for that e-mail address, a password reset link has been sent. The link expires after 1 hour.";
const INVALID_TOKEN =
  "This reset link is invalid or has expired. Please request a new one from the Forgot Password page.";

const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers });
const demo = () => json({ mode: "demo", user: null });

async function actionOf(context: { params: Promise<{ path?: string[] }> }) {
  const { path } = await context.params;
  return (path || []).join("/");
}

export async function GET(req: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const action = await actionOf(context);
  if (action !== "me") return json({ error: "Not found" }, 404);
  if (!hasDatabase()) return demo();
  const user = await sessionUser(req).catch(() => null);
  return json({ mode: "mysql", user: user ? publicUser(user) : null });
}

export async function POST(req: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const action = await actionOf(context);
  const body = await req.json().catch(() => ({}));
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const raw = (value: unknown) => (typeof value === "string" ? value : "");

  if (!hasDatabase()) {
    // Browser demo mode: the auth pages keep demo accounts in
    // localStorage (clearly labelled), exactly like the admin demo.
    if (["login", "register", "forgot-password", "reset-password", "logout"].includes(action)) return demo();
    return json({ error: "Not found" }, 404);
  }

  try {
    if (action === "logout") {
      await destroySession(req);
      return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(req) });
    }

    if (action === "register") {
      const name = str(body.name);
      const email = str(body.email).toLowerCase();
      const password = raw(body.password);
      const confirm = raw(body.confirmPassword);
      if (rateLimited(req, "register", 10, 3600_000, email))
        return json({ error: "Too many attempts. Please try again later." }, 429);
      if (!name || !email || !password)
        return json({ error: "Name, email and password are required" }, 400);
      if (name.length > 120) return json({ error: "Name must be 120 characters or fewer" }, 400);
      if (!isValidEmail(email)) return json({ error: "Enter a valid email address" }, 400);
      const policy = passwordPolicyError(password);
      if (policy) return json({ error: policy }, 400);
      if (confirm && confirm !== password)
        return json({ error: "Passwords do not match" }, 400);
      const existing = await db.user.findUnique({ where: { email } });
      if (existing)
        return json(
          { error: "An account with that email already exists. Try logging in, or use Forgot Password if you cannot sign in." },
          409,
        );
      let user;
      try {
        user = await db.user.create({
          data: {
            name,
            email,
            username: await uniqueUsername(email),
            passwordHash: await hashPassword(password),
            role: "CUSTOMER", // fixed server-side; body role is ignored
            active: true,
          },
        });
      } catch (error) {
        if ((error as { code?: string })?.code === "P2002")
          return json(
            { error: "An account with that email already exists. Try logging in, or use Forgot Password if you cannot sign in." },
            409,
          );
        throw error;
      }
      await destroySession(req).catch(() => undefined);
      const token = await createSession(user.id, req, true);
      return json({ mode: "mysql", user: publicUser(user) }, 201, {
        "Set-Cookie": sessionCookie(token, req, true),
      });
    }

    if (action === "login") {
      const identity = str(body.identity || body.email || body.username).toLowerCase();
      const password = raw(body.password);
      if (rateLimited(req, "login", 30, 15 * 60_000, identity))
        return json({ error: "Too many attempts. Please try again later." }, 429);
      if (!identity || !password)
        return json({ error: "Email/username and password are required" }, 400);
      const user = await db.user
        .findFirst({ where: { OR: [{ email: identity }, { username: identity }] } })
        .catch(() => null);
      const ok = await verifyPassword(password, user?.passwordHash);
      if (!ok || !user) return json({ error: "Invalid email/username or password" }, 401);
      if (!user.active) return json({ error: "This account has been deactivated" }, 403);
      const remember = body.remember !== false && body.rememberMe !== false;
      await destroySession(req).catch(() => undefined);
      const token = await createSession(user.id, req, remember);
      return json({ mode: "mysql", user: publicUser(user) }, 200, {
        "Set-Cookie": sessionCookie(token, req, remember),
      });
    }

    if (action === "forgot-password") {
      const email = str(body.email || body.identity).toLowerCase();
      if (rateLimited(req, "forgot-password", 10, 3600_000, email))
        return json({ ok: true, message: GENERIC_FORGOT });
      if (isValidEmail(email)) {
        const user = await db.user.findUnique({ where: { email } }).catch(() => null);
        if (user && user.active && user.passwordHash) {
          const token = await issuePasswordResetToken(user.id).catch(() => null);
          if (token) {
            await deliverPasswordResetEmail(user.email, passwordResetUrl(req, token)).catch(() => false);
          }
        }
      }
      return json({ ok: true, message: GENERIC_FORGOT });
    }

    if (action === "reset-password") {
      const token = str(body.token);
      const password = raw(body.password || body.newPassword);
      const confirm = raw(body.confirmPassword);
      if (rateLimited(req, "reset-password", 20, 3600_000))
        return json({ error: "Too many attempts. Please try again later." }, 429);
      if (!token) return json({ error: INVALID_TOKEN }, 400);
      if (!password) return json({ error: "Please enter a new password" }, 400);
      const policy = passwordPolicyError(password);
      if (policy) return json({ error: policy }, 400);
      if (confirm && confirm !== password)
        return json({ error: "Passwords do not match" }, 400);
      const row = await db.passwordResetToken.findUnique({
        where: { tokenHash: hashToken(token) },
      });
      if (!row || row.usedAt || row.expiresAt.getTime() <= Date.now())
        return json({ error: INVALID_TOKEN }, 400);
      const claimed = await db.passwordResetToken.updateMany({
        where: { id: row.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claimed.count !== 1) return json({ error: INVALID_TOKEN }, 400);
      await db.user.update({
        where: { id: row.userId },
        data: { passwordHash: await hashPassword(password) },
      });
      await db.loginSession.updateMany({
        where: { userId: row.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return json({
        ok: true,
        message: "Your password has been reset. Please log in with your new password.",
        redirect: "/login?reset=1",
      });
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error("[marketplace-auth]", action, error instanceof Error ? error.message : error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}
