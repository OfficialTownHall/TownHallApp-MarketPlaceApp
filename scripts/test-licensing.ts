// Licensing tests: unit checks always; DB integration checks when
// TEST_DATABASE_URL points at a migrated+seeded MySQL database.
// Run: npx tsx scripts/test-licensing.ts
import assert from "node:assert";
import Stripe from "stripe";
import {
  API_KEY_PATTERN,
  decryptApiKey,
  encryptApiKey,
  generateApiKey,
  hashApiKey,
  isTestApiKey,
  maskApiKey,
} from "../lib/license-keys";
import { productPackageZip } from "../lib/licensing";
import {
  effectiveStripeMode,
  normalizeStripeSettings,
  publishableKeyError,
  stripeSecretKey,
  stripeStatus,
} from "../lib/stripe-config";
import products from "../lib/products.json";

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

async function main() {
  // Catalog shape: the exact 45 plugins across 9 verticals. The 27
  // vector-image templates were removed; template capability remains
  // for seller/admin-added products (covered by the DB fixture below).
  check("catalog is 45 plugins across 9 verticals, no templates", () => {
    assert.equal(products.length, 45);
    assert.equal(products.filter((p: any) => p.type === "Template").length, 0);
    assert.equal(products.filter((p: any) => p.type === "Plugin").length, 45);
    assert.equal(new Set(products.map((p: any) => p.vertical)).size, 9);
    for (const vertical of new Set(products.map((p: any) => p.vertical)))
      assert.equal(
        products.filter((p: any) => p.vertical === vertical).length,
        5,
        `${vertical} has 5 plugins`,
      );
  });

  check("API key formats (template/plugin, live/test)", () => {
    assert.match(generateApiKey("template", false), /^TH-TPL-[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/);
    assert.match(generateApiKey("plugin", false), /^TH-PLG-[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/);
    assert.match(generateApiKey("template", true), /^TH-TPL-TEST-[A-Z0-9]{4}(-[A-Z0-9]{4}){2}$/);
    assert.match(generateApiKey("plugin", true), /^TH-PLG-TEST-[A-Z0-9]{4}(-[A-Z0-9]{4}){2}$/);
    assert.match(generateApiKey("template", false), API_KEY_PATTERN);
    assert.equal(isTestApiKey(generateApiKey("plugin", true)), true);
    assert.equal(isTestApiKey(generateApiKey("plugin", false)), false);
    assert.notEqual(generateApiKey("template", false), generateApiKey("template", false));
  });

  check("hash + encrypt/decrypt round-trip, mask hides key", () => {
    process.env.LICENSE_ENCRYPTION_KEY = "a".repeat(64);
    const key = generateApiKey("template", true);
    assert.equal(hashApiKey(key), hashApiKey(key.toLowerCase()));
    assert.notEqual(hashApiKey(key), key);
    const encrypted = encryptApiKey(key);
    assert.ok(!encrypted.includes(key));
    assert.equal(decryptApiKey(encrypted), key);
    const masked = maskApiKey("template", true, key.slice(-4));
    assert.ok(masked.startsWith("TH-TPL-TEST-"));
    assert.ok(!masked.includes(key.split("-")[3]));
  });

  check("production without LICENSE_ENCRYPTION_KEY fails closed", () => {
    const savedKey = process.env.LICENSE_ENCRYPTION_KEY;
    const savedEnv = process.env.NODE_ENV;
    delete process.env.LICENSE_ENCRYPTION_KEY;
    (process.env as any).NODE_ENV = "production";
    assert.throws(() => encryptApiKey(generateApiKey("plugin", false)), /LICENSE_ENCRYPTION_KEY/);
    process.env.LICENSE_ENCRYPTION_KEY = savedKey;
    (process.env as any).NODE_ENV = savedEnv;
  });

  check("package ZIP alone: manifest kind/slug/version, no API key inside", () => {
    const { filename, body } = productPackageZip({
      slug: "donor-crm-recurring-giving",
      title: "Donor Giving Suite",
      type: "PLUGIN",
      version: "1.2.3",
      description: "Giving tools",
      included: ["Donor pages"],
      author: { name: "TownHall Studio" },
      category: { name: "Non-Profits" },
      license: "Single site",
    });
    assert.equal(filename, "donor-crm-recurring-giving-1.2.3.zip");
    const text = body.toString("latin1");
    assert.ok(text.includes("donor-crm-recurring-giving/product.json"));
    assert.ok(text.includes('"kind": "plugin"'));
    assert.ok(text.includes('"version": "1.2.3"'));
    assert.ok(!/TH-(TPL|PLG)-/.test(text), "package must not contain an API key");
    assert.ok(!text.includes("API-KEY.txt"));
  });

  check("Stripe sandbox toggle forces test mode + simulated flag", () => {
    const settings = normalizeStripeSettings({ enabled: true, mode: "live", sandboxEnabled: true });
    assert.equal(effectiveStripeMode(settings), "test");
    assert.equal(settings.testMode, true);
    delete process.env.STRIPE_TEST_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;
    const status = stripeStatus(settings);
    assert.equal(status.mode, "test");
    assert.equal(status.simulatedSandbox, true);
    assert.equal(status.secretKeyConfigured, false);
  });

  check("Stripe env secret selection + publishable validation", () => {
    process.env.STRIPE_TEST_SECRET_KEY = "sk_test_unit";
    process.env.STRIPE_LIVE_SECRET_KEY = "sk_live_unit";
    assert.equal(stripeSecretKey("test"), "sk_test_unit");
    assert.equal(stripeSecretKey("live"), "sk_live_unit");
    process.env.STRIPE_SECRET_KEY = "sk_live_fallback";
    delete process.env.STRIPE_LIVE_SECRET_KEY;
    assert.equal(stripeSecretKey("live"), "sk_live_fallback");
    assert.equal(stripeSecretKey("test"), "sk_test_unit");
    const settings = normalizeStripeSettings({ publishableKey: "pk_live_wrong" });
    assert.match(publishableKeyError("test", settings) || "", /pk_test/);
    const secretInPublishable = normalizeStripeSettings({ publishableKey: "sk_test_nope" });
    assert.match(publishableKeyError("test", secretInPublishable) || "", /secret key/);
    delete process.env.STRIPE_TEST_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;
  });

  check("webhook signature verification (mock signed event)", () => {
    const stripe = new Stripe("sk_test_unit");
    const payload = JSON.stringify({
      id: "evt_test",
      type: "checkout.session.completed",
      data: { object: { id: "cs_test", payment_status: "paid" } },
    });
    const header = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: "whsec_unit_secret",
    });
    const event = stripe.webhooks.constructEvent(payload, header, "whsec_unit_secret");
    assert.equal(event.type, "checkout.session.completed");
    assert.throws(() => stripe.webhooks.constructEvent(payload, header, "whsec_wrong"));
  });

  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    process.env.LICENSE_ENCRYPTION_KEY = process.env.LICENSE_ENCRYPTION_KEY || "b".repeat(64);
    const { db } = await import("../lib/db");
    const licensing = await import("../lib/licensing");
    const prisma = db as any;

    await prisma.product.deleteMany({ where: { slug: "test-template-fixture" } });
    const catalog = await (await import("../lib/catalog")).getCatalog();
    check("DB catalog sync: 45 published plugins from MySQL", () => {
      assert.equal(catalog.source, "mysql");
      assert.equal(catalog.products.length, 45);
      assert.ok(catalog.products.every((p: any) => p.type === "Plugin"));
    });

    // Template capability fixture: a temporary admin-added template so
    // template licensing stays covered without a catalog template.
    const fixtureCategory = await prisma.category.findFirst({
      where: { slug: "non-profits" },
    });
    await prisma.product.upsert({
      where: { slug: "test-template-fixture" },
      update: { status: "PUBLISHED" },
      create: {
        slug: "test-template-fixture",
        title: "Test Template Fixture",
        description: "Temporary template created by the licensing test.",
        type: "TEMPLATE",
        status: "PUBLISHED",
        featuredImage: "assets/marketplace-hero.jpg",
        priceCents: 9900,
        included: ["Fixture"],
        categoryId: fixtureCategory.id,
      },
    });

    const email = `buyer-${Date.now()}@example.com`;
    const priced = await licensing.priceCart([
      { slug: "donor-crm-recurring-giving", quantity: 2 },
      { slug: "test-template-fixture", quantity: 1 },
    ]);
    const order = await licensing.createPendingOrder({
      items: priced,
      customerName: "Test Buyer",
      customerEmail: email,
      discountCode: "TOWNHALL10",
      mode: "TEST",
    });
    assert.ok(order.discountCents > 0);
    const first = await licensing.fulfillOrder(order.id);
    const second = await licensing.fulfillOrder(order.id);
    check("fulfillment idempotent, one TEST key per unit", () => {
      assert.equal(first.issuedCount, 3);
      assert.equal(second.issuedCount, 0);
      const purchases = first.order.items.flatMap((i: any) => i.licenses);
      assert.equal(purchases.length, 3);
    });
    const view = await licensing.orderConfirmationView(first.order);
    const pluginKey = view.purchases.find((p: any) => p.kind === "plugin")!.apiKey;
    const templateKey = view.purchases.find((p: any) => p.kind === "template")!.apiKey;
    check("issued keys are TEST keys shown for copying", () => {
      assert.match(pluginKey, /^TH-PLG-TEST-/);
      assert.match(templateKey, /^TH-TPL-TEST-/);
    });

    const wrongKind = await licensing.verifyLicense({
      apiKey: pluginKey,
      productSlug: "donor-crm-recurring-giving",
      kind: "template",
      siteUrl: "https://members.example.org",
    });
    check("verify rejects kind mismatch", () => assert.equal(wrongKind.valid, false));

    const wrongProduct = await licensing.verifyLicense({
      apiKey: pluginKey,
      productSlug: "test-template-fixture",
      kind: "plugin",
      siteUrl: "https://members.example.org",
    });
    check("verify rejects product mismatch", () => assert.equal(wrongProduct.valid, false));

    const ok = await licensing.verifyLicense({
      apiKey: pluginKey,
      productSlug: "donor-crm-recurring-giving",
      kind: "plugin",
      version: "1.0.0",
      siteUrl: "https://members.example.org",
    });
    check("verify accepts + records activation, test:true", () => {
      assert.equal(ok.valid, true);
      assert.equal((ok as any).test, true);
    });

    const again = await licensing.verifyLicense({
      apiKey: pluginKey,
      productSlug: "donor-crm-recurring-giving",
      kind: "plugin",
      version: "1.0.1",
      siteUrl: "https://members.example.org/admin",
    });
    check("re-verify same site is idempotent", () => assert.equal(again.valid, true));

    const otherSite = await licensing.verifyLicense({
      apiKey: pluginKey,
      productSlug: "donor-crm-recurring-giving",
      kind: "plugin",
      siteUrl: "https://other.example.org",
    });
    check("activation limit: different site rejected", () => {
      assert.equal(otherSite.valid, false);
      assert.match((otherSite as any).error, /already activated/);
    });

    // Guest claim + panel
    const user = await prisma.user.create({
      data: { name: "Test Buyer", email, role: "CUSTOMER" },
    });
    const purchases = await licensing.purchasesForUser(user);
    check("guest purchase claimed by matching account e-mail", () => {
      assert.equal(purchases.length, 3);
      assert.ok(purchases.every((p: any) => p.apiKey));
    });

    // Revoke then restore
    const licenseId = purchases[0].licenseId;
    await prisma.license.update({ where: { id: licenseId }, data: { status: "REVOKED" } });
    const revoked = await licensing.verifyLicense({
      apiKey: purchases[0].apiKey,
      productSlug: purchases[0].productSlug,
      kind: purchases[0].kind,
      siteUrl: "https://members.example.org",
    });
    check("revoked key does not verify", () => assert.equal(revoked.valid, false));
    await prisma.license.update({ where: { id: licenseId }, data: { status: "ACTIVE" } });

    // Refund via payment intent
    await prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: `pi_test_${order.id}` },
    });
    await licensing.refundOrderByPaymentIntent(`pi_test_${order.id}`);
    const refunded = await licensing.verifyLicense({
      apiKey: templateKey,
      productSlug: "test-template-fixture",
      kind: "template",
      siteUrl: "https://members.example.org",
    });
    check("refunded purchase key does not verify", () => assert.equal(refunded.valid, false));

    // Clean up the fixture product; its order/license history rows are
    // kept with productId NULL (migration 0007 SetNull behavior).
    await prisma.product.delete({ where: { slug: "test-template-fixture" } });
    await prisma.$disconnect();
  } else {
    console.log("skip - DB integration (set TEST_DATABASE_URL to a migrated+seeded MySQL)");
  }

  console.log(`\n${passed} checks passed`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
