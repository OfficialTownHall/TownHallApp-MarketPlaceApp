import { randomBytes } from "crypto";
import { db, hasDatabase } from "@/lib/db";
import { getCatalog } from "@/lib/catalog";
import {
  decryptApiKey,
  encryptApiKey,
  generateApiKey,
  hashApiKey,
  maskApiKey,
  normalizeApiKey,
  type LicenseKindLower,
} from "@/lib/license-keys";
import { zipBuffer } from "@/lib/zip";
import pluginDefinitions from "@/lib/plugin-definitions.json";
import templateDefinitions from "@/lib/template-definitions.json";
import { existsSync, readFileSync } from "fs";
import { join } from "path";

// Order creation, idempotent fulfillment (one API key per purchased
// unit), guest-order claiming, My Downloads data, purchase-gated
// package ZIPs and API-key verification for TownHall installs:
//   POST {MARKETPLACE_API_URL}/api/licenses/verify
//   { apiKey, productSlug, kind: "template"|"plugin", version, siteUrl }
//   -> 200 { valid: true, productSlug, kind, test } or
//      200 { valid: false, error }
// Traditional licensing only: the buyer copies the API key shown on
// screen, downloads the package ZIP on its own, uploads the package in
// their TownHall admin (TEMPLATES / PLUGINS → Upload), pastes the API
// key and chooses Activate. The key is never inside a downloaded file.

type Any = any;
const prisma = db as Any;

export type OrderMode = "LIVE" | "TEST" | "DEMO";

export interface CartItemInput {
  slug: string;
  quantity?: number;
}

export interface PricedItem {
  productId: number | null;
  slug: string;
  title: string;
  type: "Template" | "Plugin";
  kind: LicenseKindLower;
  priceCents: number;
  quantity: number;
}

export async function priceCart(items: CartItemInput[]): Promise<PricedItem[]> {
  const merged = new Map<string, number>();
  for (const item of items || []) {
    const slug = String(item?.slug || "").trim();
    if (!slug) continue;
    const quantity = Math.min(10, Math.max(1, Math.round(Number(item.quantity) || 1)));
    merged.set(slug, Math.min(10, (merged.get(slug) || 0) + quantity));
  }
  if (!merged.size) throw new Error("Cart is empty.");

  if (hasDatabase()) {
    const rows = await prisma.product.findMany({
      where: { slug: { in: [...merged.keys()] }, status: "PUBLISHED" },
    });
    const bySlug = new Map<string, Any>(rows.map((r: Any) => [r.slug, r]));
    return [...merged.entries()].map(([slug, quantity]) => {
      const row = bySlug.get(slug);
      if (!row) throw new Error(`Product is not available: ${slug}`);
      return {
        productId: row.id,
        slug,
        title: row.title,
        type: row.type === "TEMPLATE" ? "Template" : "Plugin",
        kind: row.type === "TEMPLATE" ? "template" : "plugin",
        priceCents: row.priceCents,
        quantity,
      } as PricedItem;
    });
  }

  const catalog = await getCatalog();
  const bySlug = new Map(catalog.products.map((p) => [p.slug, p]));
  return [...merged.entries()].map(([slug, quantity]) => {
    const product = bySlug.get(slug);
    if (!product) throw new Error(`Product is not available: ${slug}`);
    return {
      productId: null,
      slug,
      title: product.name,
      type: product.type,
      kind: product.type === "Template" ? "template" : "plugin",
      priceCents: Math.round(product.price * 100),
      quantity,
    } as PricedItem;
  });
}

export async function discountFor(code: string, subtotalCents: number) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) return { discountCents: 0, discountCode: null as string | null };
  let expectedCode = "TOWNHALL10";
  let percent = 10;
  if (hasDatabase()) {
    try {
      const row = await prisma.setting.findUnique({ where: { key: "cart" } });
      const cart = (row?.value || {}) as Any;
      if (cart.discountCode) expectedCode = String(cart.discountCode).toUpperCase();
      if (cart.discountPercent != null) percent = Number(cart.discountPercent) || 0;
    } catch {
      /* defaults */
    }
  }
  if (normalized !== expectedCode || percent <= 0)
    return { discountCents: 0, discountCode: null as string | null };
  return {
    discountCents: Math.round((subtotalCents * percent) / 100),
    discountCode: normalized,
  };
}

export function newOrderNumber(mode: OrderMode): string {
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return mode === "TEST" ? `TH-MKT-TEST-${suffix}` : `TH-MKT-${suffix}`;
}

export interface CreateOrderInput {
  items: PricedItem[];
  customerName: string;
  customerEmail: string;
  organization?: string;
  siteUrl?: string;
  billingAddress?: unknown;
  discountCode?: string;
  mode: OrderMode;
  userId?: number | null;
}

export async function createPendingOrder(input: CreateOrderInput) {
  const subtotalCents = input.items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0,
  );
  const { discountCents, discountCode } = await discountFor(
    input.discountCode || "",
    subtotalCents,
  );
  const order = await prisma.order.create({
    data: {
      number: newOrderNumber(input.mode),
      userId: input.userId || null,
      customerName: input.customerName,
      customerEmail: input.customerEmail.toLowerCase(),
      organization: input.organization || null,
      siteUrl: input.siteUrl || null,
      billingAddress: (input.billingAddress as Any) || undefined,
      subtotalCents,
      discountCents,
      discountCode,
      totalCents: subtotalCents - discountCents,
      status: "PENDING",
      mode: input.mode,
      items: {
        create: input.items.map((item) => ({
          productId: item.productId,
          productSlug: item.slug,
          productTitle: item.title,
          productType: item.type,
          priceCents: item.priceCents,
          quantity: item.quantity,
        })),
      },
    },
    include: { items: { include: { product: true } } },
  });
  return order;
}

/**
 * Mark an order paid and issue one API key per purchased unit.
 * Idempotent: fulfilling an already-fulfilled order returns the
 * existing licenses and never issues duplicates (webhook + success
 * page may both call this).
 */
export async function fulfillOrder(
  orderId: number,
  payment: { stripeSessionId?: string; stripePaymentIntentId?: string; stripeCustomerId?: string } = {},
) {
  return prisma.$transaction(async (tx: Any) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true, licenses: true } } },
    });
    if (!order) throw new Error("Order not found.");
    if (order.status === "REFUNDED" || order.status === "CANCELLED")
      throw new Error(`Order ${order.number} is ${order.status.toLowerCase()} and cannot be fulfilled.`);

    const issued: Any[] = [];
    for (const item of order.items) {
      // Product removed from the catalog after checkout (productId set
      // NULL by migration 0007): issue no key for it instead of failing
      // fulfillment; the order history row stays for admin follow-up.
      if (!item.product) continue;
      const kind: LicenseKindLower =
        item.product.type === "TEMPLATE" ? "template" : "plugin";
      const missing = item.quantity - item.licenses.length;
      for (let i = 0; i < missing; i++) {
        const apiKey = generateApiKey(kind, order.mode === "TEST");
        const license = await tx.license.create({
          data: {
            orderItemId: item.id,
            productId: item.productId,
            userId: order.userId,
            customerEmail: order.customerEmail,
            kind: kind === "template" ? "TEMPLATE" : "PLUGIN",
            productSlug: item.product.slug,
            mode: order.mode,
            status: "ACTIVE",
            keyHash: hashApiKey(apiKey),
            keyLast4: apiKey.slice(-4),
            keyEncrypted: encryptApiKey(apiKey),
            activationLimit: 1,
          },
        });
        issued.push({ ...license, apiKey, product: item.product });
      }
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        status: "FULFILLED",
        paidAt: order.paidAt || new Date(),
        stripeSessionId: payment.stripeSessionId || order.stripeSessionId,
        stripePaymentIntentId:
          payment.stripePaymentIntentId || order.stripePaymentIntentId,
        stripeCustomerId: payment.stripeCustomerId || order.stripeCustomerId,
      },
      include: {
        items: {
          include: {
            product: { include: { category: true } },
            licenses: { include: { activations: true } },
          },
        },
      },
    });
    return { order: updated, issuedCount: issued.length };
  });
}

export async function refundOrderByPaymentIntent(paymentIntentId: string) {
  const order = await prisma.order.findFirst({
    where: { stripePaymentIntentId: paymentIntentId },
    include: { items: { include: { licenses: true } } },
  });
  if (!order) return null;
  await prisma.$transaction(async (tx: Any) => {
    await tx.order.update({ where: { id: order.id }, data: { status: "REFUNDED" } });
    const licenseIds = order.items.flatMap((i: Any) => i.licenses.map((l: Any) => l.id));
    if (licenseIds.length)
      await tx.license.updateMany({
        where: { id: { in: licenseIds } },
        data: { status: "REFUNDED" },
      });
  });
  return order;
}

/**
 * Stripe dispute: suspend licenses while a dispute is open; restore
 * them if the dispute closes in the merchant's favour and the order
 * was not refunded. Idempotent.
 */
export async function disputeOrderByPaymentIntent(
  paymentIntentId: string,
  outcome: "opened" | "won" | "lost",
) {
  const order = await prisma.order.findFirst({
    where: { stripePaymentIntentId: paymentIntentId },
    include: { items: { include: { licenses: true } } },
  });
  if (!order) return null;
  const licenseIds = order.items.flatMap((i: Any) => i.licenses.map((l: Any) => l.id));
  if (!licenseIds.length) return order;
  if (outcome === "opened") {
    await prisma.license.updateMany({
      where: { id: { in: licenseIds }, status: "ACTIVE" },
      data: { status: "REVOKED" },
    });
  } else if (outcome === "won" && order.status !== "REFUNDED") {
    await prisma.license.updateMany({
      where: { id: { in: licenseIds }, status: "REVOKED" },
      data: { status: "ACTIVE", revokedAt: null },
    });
  } else if (outcome === "lost") {
    await refundOrderByPaymentIntent(paymentIntentId);
  }
  return order;
}

/**
 * Guest checkout is allowed. When a customer signs in / opens My
 * Downloads, orders and licenses bought with the same e-mail address
 * as the (password-verified) account are claimed onto that account.
 */
export async function claimGuestOrders(user: { id: number; email: string }) {
  const email = user.email.toLowerCase();
  await prisma.order.updateMany({
    where: { userId: null, customerEmail: email },
    data: { userId: user.id },
  });
  await prisma.license.updateMany({
    where: { userId: null, customerEmail: email },
    data: { userId: user.id },
  });
}

export const INSTALL_STEPS = [
  "Copy your API key shown on screen (or copy it again any time from My Downloads).",
  "Download the package ZIP on its own from My Downloads.",
  "Sign in to the admin panel of the TownHall installed on your own domain.",
  "Open TEMPLATES (for a template) or PLUGINS (for a plugin) and choose Upload.",
  "Upload the package ZIP, paste in your API key, and choose Activate. TownHall verifies the key with the Marketplace before turning it on.",
];

export function licensePanelView(license: Any, product: Any, order: Any) {
  let apiKey = "";
  try {
    apiKey = decryptApiKey(license.keyEncrypted);
  } catch {
    apiKey = "";
  }
  const kind: LicenseKindLower = license.kind === "TEMPLATE" ? "template" : "plugin";
  return {
    licenseId: license.id,
    apiKey,
    maskedApiKey: maskApiKey(kind, license.mode === "TEST", license.keyLast4),
    kind,
    type: kind === "template" ? "Template" : "Plugin",
    mode: license.mode,
    test: license.mode === "TEST",
    status: license.status,
    productSlug: license.productSlug,
    productTitle: product?.title || license.productSlug,
    vertical: product?.category?.name || "",
    image: product?.featuredImage
      ? `/${String(product.featuredImage).replace(/^\//, "")}`
      : "",
    version: product?.version || "1.0.0",
    orderNumber: order?.number || "",
    orderDate: order?.createdAt ? new Date(order.createdAt).toISOString() : "",
    orderStatus: order?.status || "",
    downloadUrl: `/api/account/downloads/${license.id}/download`,
    activations: (license.activations || []).map((a: Any) => ({
      siteUrl: a.siteUrl,
      siteHost: a.siteHost,
      version: a.version,
      activatedAt: new Date(a.activatedAt).toISOString(),
      lastVerifiedAt: new Date(a.lastVerifiedAt).toISOString(),
    })),
    activationLimit: license.activationLimit,
  };
}

export async function purchasesForUser(user: { id: number; email: string }) {
  await claimGuestOrders(user);
  const licenses = await prisma.license.findMany({
    where: { OR: [{ userId: user.id }, { customerEmail: user.email.toLowerCase() }] },
    include: {
      product: { include: { category: true } },
      activations: true,
      orderItem: { include: { order: true } },
    },
    orderBy: { issuedAt: "desc" },
  });
  return licenses.map((license: Any) =>
    licensePanelView(
      license,
      license.product || { title: license.orderItem.productTitle || license.productSlug },
      license.orderItem.order,
    ),
  );
}

export async function orderConfirmationView(order: Any) {
  const purchases = order.items.flatMap((item: Any) =>
    item.licenses.map((license: Any) =>
      licensePanelView(
        license,
        item.product || { title: item.productTitle || license.productSlug },
        order,
      ),
    ),
  );
  return {
    orderNumber: order.number,
    email: order.customerEmail,
    name: order.customerName,
    mode: order.mode,
    test: order.mode === "TEST",
    status: order.status,
    totalCents: order.totalCents,
    subtotalCents: order.subtotalCents,
    discountCents: order.discountCents,
    discountCode: order.discountCode,
    purchases,
    instructions: INSTALL_STEPS,
  };
}

function siteHostOf(siteUrl: string): string {
  try {
    return new URL(siteUrl).host.toLowerCase();
  } catch {
    return String(siteUrl || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0];
  }
}

export interface VerifyInput {
  apiKey?: unknown;
  productSlug?: unknown;
  kind?: unknown;
  version?: unknown;
  siteUrl?: unknown;
}

/**
 * Verify an API key for a TownHall install and record the activation.
 * One site per license: re-verifying from the same site is idempotent,
 * a different site is rejected. TEST keys verify with test: true so
 * TownHall can label the activation as a sandbox/test activation.
 * Errors are deliberately uniform and the key is never logged.
 */
export async function verifyLicense(input: VerifyInput) {
  const apiKey = normalizeApiKey(input.apiKey);
  const productSlug = String(input.productSlug || "").trim();
  const kind = String(input.kind || "").trim().toLowerCase();
  const version = String(input.version || "").trim().slice(0, 64) || null;
  const siteUrl = String(input.siteUrl || "").trim().slice(0, 512);
  const invalid = (error: string) => ({ valid: false as const, error });

  if (!apiKey || !productSlug || (kind !== "template" && kind !== "plugin"))
    return invalid("API key, product and kind are required.");
  // Temporary admin TEST key (Brian's install testing): only its
  // SHA-256 hash + expiry live in server env
  // (MARKETPLACE_ADMIN_TEST_KEY_HASH / _EXPIRES). Works for any
  // plugin, test-scoped, revocable by removing the env vars. The key
  // itself is never stored in code, ZIPs or the database.
  const adminTestHash = (process.env.MARKETPLACE_ADMIN_TEST_KEY_HASH || "").trim().toLowerCase();
  const adminTestExpires = Date.parse(process.env.MARKETPLACE_ADMIN_TEST_KEY_EXPIRES || "");
  if (
    kind === "plugin" &&
    adminTestHash &&
    Number.isFinite(adminTestExpires) &&
    Date.now() < adminTestExpires &&
    hashApiKey(apiKey) === adminTestHash &&
    (pluginDefinitions as Any[]).some((d) => d.slug === productSlug)
  ) {
    return {
      valid: true as const,
      productSlug,
      kind,
      test: true,
      adminTest: true,
    };
  }
  if (!hasDatabase())
    return invalid("Marketplace licensing is not configured on this server.");

  const license = await prisma.license.findUnique({
    where: { keyHash: hashApiKey(apiKey) },
    include: { activations: true, orderItem: { include: { order: true } } },
  });
  if (!license) return invalid("This API key was not recognized.");
  if (license.productSlug !== productSlug)
    return invalid("This API key was issued for a different product.");
  const licenseKind: LicenseKindLower =
    license.kind === "TEMPLATE" ? "template" : "plugin";
  if (licenseKind !== kind)
    return invalid(
      `This API key is for a ${licenseKind}, not a ${kind}. Check the key copied from My Downloads.`,
    );
  if (license.status === "REVOKED")
    return invalid("This API key has been revoked. Contact Marketplace support.");
  if (license.status === "REFUNDED" || license.orderItem.order.status === "REFUNDED")
    return invalid("This purchase was refunded, so the API key is no longer valid.");
  if (license.status !== "ACTIVE")
    return invalid("This API key is not active.");

  const siteHost = siteHostOf(siteUrl);
  if (siteHost) {
    const existing = license.activations.find((a: Any) => a.siteHost === siteHost);
    if (existing) {
      await prisma.licenseActivation.update({
        where: { id: existing.id },
        data: { siteUrl, version: version || existing.version, lastVerifiedAt: new Date() },
      });
    } else if (license.activations.length >= license.activationLimit) {
      return invalid(
        `This API key is already activated on ${license.activations[0].siteHost}. Each API key activates one TownHall site; buy another copy for another site or contact support to move it.`,
      );
    } else {
      await prisma.licenseActivation.create({
        data: { licenseId: license.id, siteUrl, siteHost, version },
      });
    }
  }

  return {
    valid: true as const,
    productSlug: license.productSlug,
    kind: licenseKind,
    test: license.mode === "TEST",
    mode: license.mode,
    activationLimit: license.activationLimit,
  };
}

/**
 * Package ZIP alone — no API key inside. The 45 built templates ship
 * their real 18-file package ZIP bundled (non-public) under
 * packages/templates/, served only through the purchase-gated My
 * Downloads route and the admin-authenticated Admin Download route;
 * there is deliberately no public downloadUrl for them. Plugins (and
 * any product without a bundled package) get the generated
 * manifest/README/install/docs/license ZIP, with the declarative
 * plugin.json / template.json definition included.
 */
export function productPackageZip(product: Any): { filename: string; body: Buffer } {
  const bundledSlug = String(product.slug || "");
  const bundledKind =
    product.type === "TEMPLATE" || product.type === "Template" ? "template" : "plugin";
  const bundledVersion = String(product.version || "1.0.0").replace(/[^a-z0-9._-]+/gi, "-");
  if (bundledKind === "template" && /^[a-z0-9-]+$/.test(bundledSlug)) {
    const bundledPath = join(
      process.cwd(),
      "packages",
      "templates",
      `${bundledSlug}-${bundledVersion}.zip`,
    );
    if (existsSync(bundledPath)) {
      return { filename: `${bundledSlug}-${bundledVersion}.zip`, body: readFileSync(bundledPath) };
    }
  }
  const slug = String(product.slug || "townhall-product");
  const kind: LicenseKindLower =
    product.type === "TEMPLATE" || product.type === "Template" ? "template" : "plugin";
  const title = product.title || product.name || slug;
  const version = String(product.version || "1.0.0");
  const included: string[] = Array.isArray(product.included)
    ? product.included.map(String)
    : Array.isArray(product.features)
      ? product.features.map(String)
      : [];
  const manifest = {
    slug,
    kind,
    name: title,
    title,
    apiVersion: "1.0",
    type: kind === "template" ? "Template" : "Plugin",
    version,
    author: product.author?.name || product.author || "",
    category: product.category?.name || product.vertical_name || product.category || "",
    license: product.license || "Single site",
    description: product.description || product.tagline || "",
    included,
    requirements:
      product.requirements ||
      "TownHall app (current release) on your own domain. No code changes required.",
    // Reserved for the Template & Plugin API: declared for forward
    // compatibility and validated by TownHall, but package code is
    // never extracted or executed by the licensing layer today.
    entrypoint: null as string | null,
    hooks: { onActivate: null, onDeactivate: null },
  };
  const install =
    product.installation ||
    [
      `1. Copy the API key for ${title} shown at checkout or in Marketplace → My Downloads.`,
      `2. In your TownHall admin panel open ${kind === "template" ? "TEMPLATES" : "PLUGINS"} and choose Upload.`,
      "3. Upload this package ZIP, paste in your API key, and choose Activate.",
      "4. TownHall verifies the API key with the Marketplace, then turns it on. Check your home, blog and member pages.",
    ].join("\n");
  const docs =
    product.documentation ||
    `Configure ${title} from your TownHall admin panel after activation. Back up your TownHall database and files before upgrading.`;
  const definition =
    kind === "plugin"
      ? (pluginDefinitions as Any[]).find((d) => d.slug === slug)
      : null;
  const templateDefinition =
    kind === "template"
      ? (templateDefinitions as Any[]).find((d) => d.slug === slug)
      : null;
  const files = [
    { name: `${slug}/product.json`, text: `${JSON.stringify(manifest, null, 2)}\n` },
    ...(definition
      ? [
          {
            name: `${slug}/plugin.json`,
            text: `${JSON.stringify(
              {
                apiVersion: "1.0",
                slug,
                name: title,
                vertical: definition.vertical,
                purpose: definition.purpose,
                recordLabel: definition.recordLabel,
                fields: definition.fields,
                settings: definition.settings,
                sampleData: definition.sampleData,
                publicSubmit: definition.publicSubmit,
                cta: definition.cta,
                palette: definition.palette,
                permissions: { admin: "manage_settings", publicRead: true },
                // Declarative definition only: TownHall renders the
                // admin settings/records and front-end widget from
                // this file. No package code is executed.
                entrypoint: null,
                hooks: { onActivate: null, onDeactivate: null },
              },
              null,
              2,
            )}\n`,
          },
        ]
      : []),
    ...(templateDefinition
      ? [
          {
            name: `${slug}/template.json`,
            text: `${JSON.stringify(
              {
                apiVersion: "1.0",
                slug,
                name: title,
                vertical: templateDefinition.verticalName,
                layout: templateDefinition.layout,
                palette: templateDefinition.colors,
                typography: templateDefinition.typography,
                features: templateDefinition.features,
                pages: ["index.html", "townhall.html", "blog.html", "meetings.html", "forums.html", "projects.html"],
                permissions: { admin: "manage_settings", publicRead: true },
                entrypoint: "index.html",
                hooks: { onActivate: null, onDeactivate: null },
              },
              null,
              2,
            )}\n`,
          },
          {
            name: `${slug}/FAQ.md`,
            text: `# Frequently Asked Questions\n\n${(templateDefinition.faqs || []).map((f: Any) => `## ${f.q}\n\n${f.a}`).join("\n\n")}\n`,
          },
        ]
      : []),
    {
      name: `${slug}/README.md`,
      text: `# ${title}\n\n${manifest.description}\n\n- Type: ${manifest.type}\n- Version: ${version}\n- Author: ${manifest.author}\n- Vertical: ${manifest.category}\n- License: ${manifest.license}\n\n## What's Included\n\n${included.map((i) => `- ${i}`).join("\n") || "- See product documentation."}\n\n## Requirements\n\n${manifest.requirements}\n\n## Activate\n\nCopy your API key from Marketplace → My Downloads, upload this package ZIP in your TownHall admin (${kind === "template" ? "TEMPLATES" : "PLUGINS"} → Upload), paste the API key and choose Activate. The API key is not stored in this package.\n`,
    },
    { name: `${slug}/INSTALLATION.md`, text: `# Installation Instructions\n\n${install}\n` },
    { name: `${slug}/DOCUMENTATION.md`, text: `# Documentation\n\n${docs}\n` },
    {
      name: `${slug}/LICENSE.txt`,
      text: `${title}\nLicense: ${manifest.license}\nAuthor: ${manifest.author}\nVersion: ${version}\n\nThis package is licensed for use with the TownHall app under the license selected in the TownHall Marketplace. Activation requires the API key issued for your purchase, copied from the Marketplace (My Downloads).\n`,
    },
  ];
  return {
    filename: `${slug}-${version.replace(/[^a-z0-9._-]+/gi, "-")}.zip`,
    body: zipBuffer(files),
  };
}

export async function findProductForPackage(slug: string): Promise<Any | null> {
  if (hasDatabase()) {
    const row = await prisma.product
      .findUnique({ where: { slug }, include: { category: true, author: true } })
      .catch(() => null);
    if (row) return row;
  }
  const catalog = await getCatalog();
  const product = catalog.products.find((p) => p.slug === slug);
  if (!product) return null;
  const templateDefinition =
    product.type === "Template"
      ? (templateDefinitions as Any[]).find((d) => d.slug === slug)
      : null;
  return {
    slug: product.slug,
    title: product.name,
    type: product.type,
    version: product.version,
    description: product.tagline,
    about: templateDefinition?.about || "",
    included: product.features,
    author: product.author,
    category: product.vertical_name,
    license: "Single site",
    installation: templateDefinition?.installation || "",
    documentation: templateDefinition?.documentation || "",
    // No public downloadUrl: bundled template packages are served only
    // through the authenticated Admin Download / My Downloads routes.
    downloadUrl: null,
  };
}
