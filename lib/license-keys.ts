import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

// API keys (the only license term used in the UI).
// Format: TH-TPL-XXXX-XXXX-XXXX-XXXX (template),
//         TH-PLG-XXXX-XXXX-XXXX-XXXX (plugin),
//         TH-TPL-TEST-XXXX-XXXX-XXXX / TH-PLG-TEST-XXXX-XXXX-XXXX
// for Stripe Test / Sandbox purchases. The key is shown on screen at
// checkout and in My Downloads for the buyer to copy; it is never put
// in a downloaded file. At rest only a SHA-256 hash (verification),
// the last 4 characters (masked admin list) and an AES-256-GCM
// encrypted copy (panel display) are stored.

export type LicenseKindLower = "template" | "plugin";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

function group(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function generateApiKey(kind: LicenseKindLower, test: boolean): string {
  const prefix = kind === "template" ? "TH-TPL" : "TH-PLG";
  if (test) return `${prefix}-TEST-${group(4)}-${group(4)}-${group(4)}`;
  return `${prefix}-${group(4)}-${group(4)}-${group(4)}-${group(4)}`;
}

export const API_KEY_PATTERN =
  /^TH-(TPL|PLG)-(TEST-)?[A-Z0-9]{4}(-[A-Z0-9]{4}){2,3}$/;

export function isTestApiKey(apiKey: string): boolean {
  return /^TH-(TPL|PLG)-TEST-/.test(apiKey.trim().toUpperCase());
}

export function normalizeApiKey(apiKey: unknown): string {
  return typeof apiKey === "string" ? apiKey.trim().toUpperCase() : "";
}

export function hashApiKey(apiKey: string): string {
  return createHash("sha256").update(normalizeApiKey(apiKey)).digest("hex");
}

export function maskApiKey(kind: LicenseKindLower, test: boolean, last4: string): string {
  const prefix = kind === "template" ? "TH-TPL" : "TH-PLG";
  return `${prefix}-${test ? "TEST-" : ""}••••-••••-${last4}`;
}

// AES-256-GCM panel copy. LICENSE_ENCRYPTION_KEY is a server-only env
// var: 32 bytes as hex (64 chars) or base64. In production a missing
// or invalid key fails closed (no license is issued / shown). In
// development/test a clearly-labelled derived fallback is used so the
// local sandbox flow works without extra setup — never use it live.
function encryptionKey(): Buffer {
  const raw = (process.env.LICENSE_ENCRYPTION_KEY || "").trim();
  if (raw) {
    const buf = /^[0-9a-fA-F]{64}$/.test(raw)
      ? Buffer.from(raw, "hex")
      : Buffer.from(raw, "base64");
    if (buf.length === 32) return buf;
    throw new Error(
      "LICENSE_ENCRYPTION_KEY must be 32 bytes (64 hex characters or base64).",
    );
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "LICENSE_ENCRYPTION_KEY is not set on the server. Set it in the host environment before selling or issuing API keys.",
    );
  }
  return createHash("sha256")
    .update("townhall-marketplace-dev-only-license-encryption-fallback")
    .digest();
}

export function licenseEncryptionConfigured(): boolean {
  try {
    encryptionKey();
    return Boolean((process.env.LICENSE_ENCRYPTION_KEY || "").trim());
  } catch {
    return false;
  }
}

export function encryptApiKey(apiKey: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(normalizeApiKey(apiKey), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

export function decryptApiKey(stored: string): string {
  const [version, iv, tag, ciphertext] = String(stored || "").split(".");
  if (version !== "v1" || !iv || !tag || !ciphertext)
    throw new Error("Stored API key copy is unreadable.");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(iv, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
