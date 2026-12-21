"use client";
import { useEffect, useState } from "react";

// Login / Register / Forgot Password / Reset Password, copied from the
// TownHall app auth pages (standalone dashed-rule header/footer, form
// left, login hero right) and adapted to the Marketplace.
// With MySQL configured these post to /api/auth/* (scrypt passwords,
// hashed session + reset tokens). Without a database they run in
// clearly labelled browser demo mode, like the marketplace admin demo:
// demo accounts live in localStorage with PBKDF2-hashed passwords and
// the forgot-password demo shows its reset link on screen because no
// e-mail can be sent from the browser.

type Mode = "login" | "register" | "forgot" | "reset";
type DemoUser = {
  name: string;
  email: string;
  username: string;
  salt: string;
  hash: string;
  resetHash?: string;
  resetExpires?: number;
};

const USERS_KEY = "mkt-auth-demo-users";
const SESSION_KEY = "mkt-auth-demo-session";
const GENERIC_FORGOT =
  "If an account exists for that e-mail address, a password reset link has been sent. The link expires after 1 hour.";

const readUsers = (): DemoUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeUsers = (users: DemoUser[]) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

async function pbkdf2(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
};
const randomHex = (bytes = 24) =>
  [...crypto.getRandomValues(new Uint8Array(bytes))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

function usernameBase(email: string) {
  return (
    email.split("@")[0].toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[-._]+|[-._]+$/g, "").slice(0, 30) ||
    "member"
  );
}

const copy: Record<
  Mode,
  { heading: string; intro?: string; submit: string; navLabel: string; navHref: string }
> = {
  login: { heading: "Login to TownHall Marketplace", submit: "Sign in", navLabel: "Join Now", navHref: "/register" },
  register: {
    heading: "Join TownHall Marketplace",
    intro: "Create your account to buy premium templates and plugins, download your purchases, and sell your own work to TownHall organizations.",
    submit: "Join Now",
    navLabel: "Back to Login",
    navHref: "/login",
  },
  forgot: {
    heading: "Forgot Your Password?",
    intro: "Enter the e-mail address on your account and we will send you a link to choose a new password. The link expires after 1 hour.",
    submit: "Send Reset Link",
    navLabel: "Log In",
    navHref: "/login",
  },
  reset: {
    heading: "Set a New Password",
    intro: "Choose a new password for your account. Reset links can be used once and expire after 1 hour.",
    submit: "Set New Password",
    navLabel: "Log In",
    navHref: "/login",
  },
};

function FieldIcon({ kind }: { kind: "user" | "mail" | "lock" }) {
  const path =
    kind === "user"
      ? "M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-3.34 0-10 1.67-10 5v3h20v-3c0-3.33-6.66-5-10-5Z"
      : kind === "mail"
        ? "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"
        : "M12 1a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5Zm-3 8V6a3 3 0 1 1 6 0v3H9Zm3 5.73A1.5 1.5 0 1 1 13.5 13 1.5 1.5 0 0 1 12 14.73Z";
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dbMode, setDbMode] = useState<"mysql" | "demo" | "">("");
  const [signedIn, setSignedIn] = useState("");
  const [videoOpen, setVideoOpen] = useState(false);
  const c = copy[mode];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (mode === "login" && params.get("reset") === "1")
      setNotice("Your password has been reset. Please log in with your new password.");
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        setDbMode(data.mode === "mysql" ? "mysql" : "demo");
        if (data.user) setSignedIn(data.user.name || data.user.email);
        else if (data.mode !== "mysql") {
          const demoSession = localStorage.getItem(SESSION_KEY);
          if (demoSession) {
            const user = readUsers().find((u) => u.email === demoSession);
            if (user) setSignedIn(user.name);
          }
        }
      })
      .catch(() => setDbMode("demo"));
  }, [mode]);

  async function api(action: string, payload: Record<string, unknown>) {
    const response = await fetch(`/api/auth/${action}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    return { response, data };
  }

  function nextUrl() {
    const next = new URLSearchParams(window.location.search).get("next");
    return next && next.startsWith("/") && !next.startsWith("//") ? next : "/shop";
  }

  async function demoSubmit(values: Record<string, string>, remember: boolean) {
    const users = readUsers();
    if (mode === "register") {
      const email = values.email.toLowerCase();
      if (users.some((u) => u.email === email))
        throw new Error("An account with that email already exists. Try logging in, or use Forgot Password if you cannot sign in.");
      const base = usernameBase(email);
      let username = base;
      for (let n = 2; users.some((u) => u.username === username); n++) username = `${base}${n}`.slice(0, 30);
      const salt = randomHex(16);
      users.push({ name: values.name, email, username, salt, hash: await pbkdf2(values.password, salt) });
      writeUsers(users);
      localStorage.setItem(SESSION_KEY, email);
      setNotice(`Welcome, ${values.name}. Your demo account was created in this browser — taking you to the Marketplace…`);
      window.setTimeout(() => window.location.assign(nextUrl()), 700);
      return;
    }
    if (mode === "login") {
      const identity = values.identity.toLowerCase();
      const user = users.find((u) => u.email === identity || u.username === identity);
      const hash = user ? await pbkdf2(values.password, user.salt) : "";
      if (!user || hash !== user.hash) throw new Error("Invalid email/username or password");
      localStorage.setItem(SESSION_KEY, user.email);
      if (!remember) sessionStorage.setItem(SESSION_KEY, user.email);
      setNotice(`Welcome back, ${user.name}. Taking you to the Marketplace…`);
      window.setTimeout(() => window.location.assign(nextUrl()), 700);
      return;
    }
    if (mode === "forgot") {
      const email = values.email.toLowerCase();
      const user = users.find((u) => u.email === email);
      if (user) {
        const token = randomHex(32);
        user.resetHash = await sha256(token);
        user.resetExpires = Date.now() + 3600_000;
        writeUsers(users);
        setNotice(
          `${GENERIC_FORGOT} Demo mode: no e-mail can be sent from this browser, so use this reset link: ${window.location.origin}/reset-password?token=${token}`,
        );
      } else {
        setNotice(GENERIC_FORGOT);
      }
      return;
    }
    // reset
    const token = new URLSearchParams(window.location.search).get("token") || "";
    const tokenHash = token ? await sha256(token) : "";
    const user = users.find(
      (u) => u.resetHash && u.resetHash === tokenHash && (u.resetExpires || 0) > Date.now(),
    );
    if (!user)
      throw new Error("This reset link is invalid or has expired. Please request a new one from the Forgot Password page.");
    user.salt = randomHex(16);
    user.hash = await pbkdf2(values.password, user.salt);
    delete user.resetHash;
    delete user.resetExpires;
    writeUsers(users);
    localStorage.removeItem(SESSION_KEY);
    setNotice("Your password has been reset. Please log in with your new password.");
    window.setTimeout(() => window.location.assign("/login?reset=1"), 900);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      [...form.entries()].map(([key, value]) => [key, String(value).trim()]),
    ) as Record<string, string>;
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirmPassword") || "");
    values.password = password;
    values.confirmPassword = confirm;

    if ((mode === "register" || mode === "reset")) {
      if (password.length < 8) return setError("Password must be at least 8 characters");
      if (confirm !== password) return setError("Passwords do not match");
    }
    if (mode === "login" && (!values.identity || !password))
      return setError("Email/username and password are required");
    if (mode === "register" && (!values.name || !values.email))
      return setError("Name, email and password are required");
    if ((mode === "register" || mode === "forgot") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email || ""))
      return setError("Enter a valid email address");

    setBusy(true);
    try {
      const remember = form.get("remember") !== null;
      if (dbMode !== "mysql") {
        await demoSubmit(values, remember);
        return;
      }
      if (mode === "forgot") {
        const { data } = await api("forgot-password", { email: values.email });
        setNotice(data.message || GENERIC_FORGOT);
        return;
      }
      if (mode === "reset") {
        const token = new URLSearchParams(window.location.search).get("token") || "";
        const { response, data } = await api("reset-password", { token, password, confirmPassword: confirm });
        if (!response.ok) throw new Error(data.error || "This reset link is invalid or has expired.");
        setNotice(data.message || "Your password has been reset. Please log in with your new password.");
        window.setTimeout(() => window.location.assign(data.redirect || "/login?reset=1"), 900);
        return;
      }
      const action = mode === "register" ? "register" : "login";
      const payload =
        mode === "register"
          ? { name: values.name, email: values.email, password, confirmPassword: confirm }
          : { identity: values.identity, password, remember };
      const { response, data } = await api(action, payload);
      if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setNotice(
        mode === "register"
          ? `Welcome, ${data.user?.name || values.name}. Taking you to the Marketplace…`
          : `Welcome back, ${data.user?.name || ""}. Taking you to the Marketplace…`,
      );
      window.setTimeout(() => window.location.assign(nextUrl()), 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (dbMode === "mysql") await api("logout", {}).catch(() => null);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setSignedIn("");
    setNotice("You have been signed out.");
  }

  const field = (
    name: string,
    label: string,
    icon: "user" | "mail" | "lock",
    type: string,
    autoComplete: string,
    placeholder: string,
  ) => (
    <div className="auth-field">
      <FieldIcon kind={icon} />
      <label htmlFor={`auth-${name}`} className="sr-only">{label}</label>
      <input
        id={`auth-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className="auth-shell">
      <header className="auth-header">
        <div className="auth-wrap auth-header-inner">
          <a href="/login" aria-label="TownHall Marketplace login">
            <img src="/assets/app-logo.svg" alt="TownHall" />
          </a>
          <button
            type="button"
            className="auth-burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
          <nav className="auth-nav" aria-label={c.heading}>
            <a className="auth-dashed-link" href="https://townhall.software/how-it-works">How TownHall Works</a>
            {mode !== "login" && <span aria-hidden="true">|</span>}
            <a className="auth-nav-btn" href={c.navHref}>{c.navLabel}</a>
          </nav>
        </div>
        {menuOpen && (
          <nav className="auth-mobile-nav" aria-label="Mobile">
            <a href="https://townhall.software/how-it-works">How TownHall Works</a>
            <a href={c.navHref}>{c.navLabel}</a>
            <a href="/">Marketplace</a>
          </nav>
        )}
      </header>

      <div className="auth-wrap auth-title">
        {mode === "register" || mode === "login" ? (
          <h1>Build and Sell TownHall Templates and<br /> Plugins for Growing Communities Everywhere</h1>
        ) : (
          <h1>Empowering Cooperative Democracy Through<br /> Shared Ideas, Decisions, and Innovation</h1>
        )}
      </div>

      <main className="auth-wrap auth-main">
        <div className="auth-grid">
          <div className="auth-form-side">
            <h2>{c.heading}</h2>
            {c.intro && <p className="auth-intro">{c.intro}</p>}
            {dbMode === "demo" && (
              <p className="auth-demo-note">
                Demo mode: no Marketplace database is connected, so accounts are saved only in this browser.
              </p>
            )}
            {signedIn && (mode === "login" || mode === "register") && (
              <p className="auth-notice" role="status">
                You are signed in as {signedIn}. <a href="/shop">Continue to the Marketplace</a> or{" "}
                <button type="button" className="auth-inline-btn" onClick={logout}>log out</button>.
              </p>
            )}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            {error && <p className="auth-error" role="alert">{error}</p>}

            <form onSubmit={onSubmit} noValidate>
              {mode === "login" && (
                <>
                  {field("identity", "E-mail or Username", "user", "text", "username", "E-mail or Username...")}
                  {field("password", "Password", "lock", "password", "current-password", "************")}
                  <div className="auth-row">
                    <label className="auth-remember">
                      <input type="checkbox" name="remember" defaultChecked />
                      Remember me
                      <span className="auth-tip" title="On: you stay signed in on this device for up to 30 days. Off: your session lasts 1 day. Leave it off on a shared computer.">?</span>
                    </label>
                    <a className="auth-dashed-link auth-forgot" href="/forgot-password">Forgot Password?</a>
                  </div>
                </>
              )}
              {mode === "register" && (
                <>
                  {field("name", "Full name", "user", "text", "name", "Full name...")}
                  {field("email", "E-mail", "mail", "email", "email", "E-mail...")}
                  {field("password", "Password (at least 8 characters)", "lock", "password", "new-password", "Password (8+ characters)...")}
                  {field("confirmPassword", "Confirm password", "lock", "password", "new-password", "Confirm password...")}
                </>
              )}
              {mode === "forgot" && field("email", "E-mail", "mail", "email", "email", "E-mail...")}
              {mode === "reset" && (
                <>
                  {field("password", "New password (at least 8 characters)", "lock", "password", "new-password", "New password (8+ characters)...")}
                  {field("confirmPassword", "Confirm new password", "lock", "password", "new-password", "Confirm new password...")}
                </>
              )}
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? "Please wait…" : c.submit}
              </button>
            </form>

            {mode === "login" && (
              <p className="auth-switch">New to TownHall Marketplace? <a className="auth-dashed-link" href="/register">Join Now</a></p>
            )}
            {mode === "register" && (
              <p className="auth-terms">
                By joining you agree to the TownHall Marketplace terms for buyers and sellers.{" "}
                <a className="auth-dashed-link" href="/seller">Selling on the Marketplace</a>
              </p>
            )}
            {mode === "forgot" && (
              <>
                <p className="auth-switch">Remembered your password? <a className="auth-dashed-link" href="/login">Log in</a></p>
                <p className="auth-switch">New to TownHall Marketplace? <a className="auth-dashed-link" href="/register">Join Now</a></p>
              </>
            )}
            {mode === "reset" && (
              <>
                <p className="auth-switch">Link expired? <a className="auth-dashed-link" href="/forgot-password">Request a new one</a></p>
                <p className="auth-switch">Back to <a className="auth-dashed-link" href="/login">Marketplace login</a></p>
              </>
            )}
          </div>

          <div className="auth-hero-side">
            <div className="auth-hero">
              {mode === "login" || mode === "register" ? (
                <img src="/assets/hero-bg-4.jpg" alt="TownHall members collaborating" />
              ) : (
                <img src="/assets/login-hero.jpg" alt="Server racks behind a globe balanced on scales with a ballot box" />
              )}
              {mode === "login" && (
                <button type="button" className="auth-play" onClick={() => setVideoOpen(true)} aria-label="Play Buy and Sell on the Marketplace video">
                  <span className="auth-play-circle">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  </span>
                  <span className="auth-play-label">Watch: Buy &amp; Sell on the Marketplace</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="auth-footer">
        <div className="auth-wrap auth-footer-inner">
          <p>Copyright © 2026 TownHall</p>
          <nav aria-label="Marketplace">
            <a className="auth-dashed-link" href="/">Marketplace</a>
            <a className="auth-dashed-link" href="/seller">Become a Seller</a>
            <a className="auth-dashed-link" href="https://townhall.software/support">Support</a>
          </nav>
        </div>
      </footer>

      {videoOpen && (
        <div className="auth-video-modal" role="dialog" aria-modal="true" aria-label="Buy and Sell on the Marketplace video">
          <div className="auth-video-box">
            <button type="button" className="auth-video-close" aria-label="Close video" onClick={() => setVideoOpen(false)}>×</button>
            <video controls autoPlay playsInline poster="/assets/marketplace-explainer-poster.jpg">
              <source src="/assets/marketplace-explainer.mp4" type="video/mp4" />
              <track kind="captions" src="/assets/marketplace-explainer.vtt" srcLang="en" label="English" default />
            </video>
          </div>
        </div>
      )}
    </div>
  );
}
