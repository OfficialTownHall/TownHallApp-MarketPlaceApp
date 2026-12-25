import { db, hasDatabase } from "@/lib/db";

// Stripe configuration. Secrets live ONLY in server environment
// variables — never in the database, never sent to the browser:
//   STRIPE_TEST_SECRET_KEY / STRIPE_LIVE_SECRET_KEY
//   STRIPE_TEST_WEBHOOK_SECRET / STRIPE_LIVE_WEBHOOK_SECRET
//   (STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET still work as a
//   single-key fallback; the mode is read from the key prefix.)
// Publishable keys are public: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY or
// STRIPE_TEST_PUBLISHABLE_KEY / STRIPE_LIVE_PUBLISHABLE_KEY, or the
// admin form value; they must match pk_test_ / pk_live_ for the mode.
//
// The admin "Stripe Test / Sandbox mode" toggle
// (settings.stripe.sandboxEnabled, alias testMode) forces test mode:
// purchases create TEST orders with TEST API keys and no real charge —
// through Stripe test mode when a test secret key is configured, or as
// a local simulated sandbox order (zero payment-network requests) when
// it is not.

export type StripeMode = "test" | "live";

export interface StripeSettings {
  enabled: boolean;
  mode: StripeMode;
  sandboxEnabled: boolean;
  testMode: boolean;
  publishableKey: string;
}

export const DEFAULT_STRIPE_SETTINGS: StripeSettings = {
  enabled: false,
  mode: "test",
  sandboxEnabled: false,
  testMode: false,
  publishableKey: "",
};

export function normalizeStripeSettings(raw: unknown): StripeSettings {
  const value = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const sandbox = Boolean(value.sandboxEnabled ?? value.testMode ?? false);
  const mode: StripeMode = sandbox
    ? "test"
    : value.mode === "live"
      ? "live"
      : "test";
  return {
    enabled: Boolean(value.enabled),
    mode,
    sandboxEnabled: sandbox,
    testMode: sandbox,
    publishableKey:
      typeof value.publishableKey === "string" ? value.publishableKey.trim() : "",
  };
}

export async function readStripeSettings(): Promise<StripeSettings> {
  if (!hasDatabase()) return { ...DEFAULT_STRIPE_SETTINGS };
  try {
    const row = await db.setting.findUnique({ where: { key: "stripe" } });
    return normalizeStripeSettings(row?.value);
  } catch {
    return { ...DEFAULT_STRIPE_SETTINGS };
  }
}

function keyMode(key: string): StripeMode | null {
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) return "live";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) return "test";
  return null;
}

export function stripeSecretKey(mode: StripeMode): string {
  const specific =
    mode === "test"
      ? process.env.STRIPE_TEST_SECRET_KEY
      : process.env.STRIPE_LIVE_SECRET_KEY;
  if (specific && keyMode(specific.trim()) === mode) return specific.trim();
  const fallback = (process.env.STRIPE_SECRET_KEY || "").trim();
  if (fallback && keyMode(fallback) === mode) return fallback;
  return "";
}

export function stripeWebhookSecret(mode: StripeMode): string {
  const specific =
    mode === "test"
      ? process.env.STRIPE_TEST_WEBHOOK_SECRET
      : process.env.STRIPE_LIVE_WEBHOOK_SECRET;
  if (specific?.trim()) return specific.trim();
  return (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
}

export function stripePublishableKey(
  mode: StripeMode,
  settings?: StripeSettings,
): string {
  const candidates = [
    mode === "test"
      ? process.env.STRIPE_TEST_PUBLISHABLE_KEY
      : process.env.STRIPE_LIVE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    settings?.publishableKey,
  ];
  for (const candidate of candidates) {
    const value = (candidate || "").trim();
    if (value.startsWith(mode === "test" ? "pk_test_" : "pk_live_")) return value;
  }
  return "";
}

export function publishableKeyError(
  mode: StripeMode,
  settings?: StripeSettings,
): string | null {
  const provided = [
    process.env.STRIPE_TEST_PUBLISHABLE_KEY,
    process.env.STRIPE_LIVE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    settings?.publishableKey,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean);
  if (!provided.length) return null; // hosted Checkout needs no publishable key
  if (provided.some((v) => v.startsWith("sk_") || v.startsWith("rk_")))
    return "A secret key was entered where a publishable key belongs. Remove it and use only pk_test_/pk_live_ publishable keys there.";
  if (!stripePublishableKey(mode, settings))
    return `Publishable key does not match ${mode} mode (expected ${mode === "test" ? "pk_test_…" : "pk_live_…"}).`;
  return null;
}

/** Effective checkout mode from settings: sandbox toggle wins. */
export function effectiveStripeMode(settings: StripeSettings): StripeMode {
  return settings.sandboxEnabled || settings.testMode ? "test" : settings.mode;
}

/** Admin-facing status. Never includes secret values. */
export function stripeStatus(settings: StripeSettings) {
  const mode = effectiveStripeMode(settings);
  return {
    enabled: settings.enabled,
    mode,
    sandboxEnabled: settings.sandboxEnabled,
    testMode: settings.testMode,
    testSecretKeyConfigured: Boolean(stripeSecretKey("test")),
    liveSecretKeyConfigured: Boolean(stripeSecretKey("live")),
    secretKeyConfigured: Boolean(stripeSecretKey(mode)),
    testWebhookConfigured: Boolean(stripeWebhookSecret("test")),
    liveWebhookConfigured: Boolean(stripeWebhookSecret("live")),
    webhookConfigured: Boolean(stripeWebhookSecret(mode)),
    keyMode: stripeSecretKey(mode) ? mode : null,
    publishableKeyConfigured: Boolean(stripePublishableKey(mode, settings)),
    publishableKeyMode: stripePublishableKey("live", settings)
      ? "live"
      : stripePublishableKey("test", settings)
        ? "test"
        : null,
    simulatedSandbox: mode === "test" && !stripeSecretKey("test"),
  };
}
