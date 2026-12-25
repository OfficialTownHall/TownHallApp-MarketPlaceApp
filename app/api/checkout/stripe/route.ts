import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db, hasDatabase } from "@/lib/db";
import { isValidEmail, rateLimited, sessionUser } from "@/lib/auth";
import {
  createPendingOrder,
  fulfillOrder,
  orderConfirmationView,
  priceCart,
} from "@/lib/licensing";
import {
  effectiveStripeMode,
  publishableKeyError,
  readStripeSettings,
  stripeSecretKey,
  stripeWebhookSecret,
} from "@/lib/stripe-config";

export const dynamic = "force-dynamic";

// Checkout. Prices are always validated server-side from MySQL (or the
// labelled demo catalog). Modes:
// - No DATABASE_URL: labelled demo checkout; no order, no API key, no
//   payment. The browser confirmation says so.
// - Stripe Test / Sandbox mode (admin toggle): TEST order + TEST API
//   keys, no real charge. With a test secret key this goes through
//   Stripe test Checkout; without one it is a local simulated sandbox
//   fulfillment with zero payment-network requests.
// - Live mode: requires Stripe enabled in admin, a live secret key and
//   a webhook secret. Creates a pending order, then a Stripe Checkout
//   session; fulfillment happens on the signed webhook (and the
//   success-page retrieval fallback). Card data never touches this
//   server and is never stored.
export async function POST(r: NextRequest) {
  const body = await r.json().catch(() => ({}));
  const items = Array.isArray(body.items)
    ? body.items
    : Array.isArray(body.cart)
      ? body.cart.map((slug: string) => ({ slug }))
      : [];
  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  if (rateLimited(r, "checkout", 30, 15 * 60_000, email))
    return NextResponse.json(
      { error: "Too many checkout attempts. Please try again later." },
      { status: 429 },
    );
  if (!items.length)
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  if (!isValidEmail(email))
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  let priced;
  try {
    priced = await priceCart(items);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Cart could not be priced." },
      { status: 400 },
    );
  }

  if (!hasDatabase()) {
    return NextResponse.json({
      mode: "demo",
      demo: true,
      message:
        "Demo checkout: no database is configured, so no payment was processed and no API key was issued.",
      items: priced.map((i) => ({ slug: i.slug, title: i.title, priceCents: i.priceCents })),
    });
  }

  const settings = await readStripeSettings();
  const mode = effectiveStripeMode(settings);
  const user = await sessionUser(r).catch(() => null);
  const orderMode = mode === "test" ? "TEST" : "LIVE";

  const publishableError = publishableKeyError(mode, settings);
  if (publishableError)
    return NextResponse.json({ error: publishableError }, { status: 503 });

  // Local simulated sandbox: sandbox on, no test secret key configured.
  if (mode === "test" && !stripeSecretKey("test")) {
    try {
      const order = await createPendingOrder({
        items: priced,
        customerName: name || email,
        customerEmail: email,
        organization: String(body.organization || body.org || ""),
        siteUrl: String(body.siteUrl || body.site || ""),
        discountCode: String(body.discountCode || ""),
        mode: "TEST",
        userId: user?.id || null,
      });
      const { order: fulfilled } = await fulfillOrder(order.id);
      return NextResponse.json({
        mode: "test",
        sandbox: true,
        simulated: true,
        message:
          "Stripe Test / Sandbox mode (simulated locally — no test secret key configured): TEST order created, no real charge, no payment-network request was made.",
        confirmation: await orderConfirmationView(fulfilled),
      });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Sandbox checkout failed." },
        { status: 500 },
      );
    }
  }

  if (!settings.enabled)
    return NextResponse.json(
      { error: "Stripe is disabled in Admin → Commerce → Stripe Configuration." },
      { status: 503 },
    );
  const secretKey = stripeSecretKey(mode);
  if (!secretKey)
    return NextResponse.json(
      {
        error:
          mode === "live"
            ? "Live checkout is not configured: set STRIPE_LIVE_SECRET_KEY (or a live STRIPE_SECRET_KEY) in the server environment."
            : "Stripe test checkout is not configured: set STRIPE_TEST_SECRET_KEY in the server environment, or turn on Stripe Test / Sandbox mode for a simulated sandbox order.",
      },
      { status: 503 },
    );
  if (mode === "live" && !stripeWebhookSecret("live"))
    return NextResponse.json(
      {
        error:
          "Live checkout requires a webhook secret: set STRIPE_LIVE_WEBHOOK_SECRET (or STRIPE_WEBHOOK_SECRET) in the server environment and point the Stripe webhook at /api/stripe/webhook.",
      },
      { status: 503 },
    );

  try {
    const order = await createPendingOrder({
      items: priced,
      customerName: name || email,
      customerEmail: email,
      organization: String(body.organization || body.org || ""),
      siteUrl: String(body.siteUrl || body.site || ""),
      discountCode: String(body.discountCode || ""),
      mode: orderMode,
      userId: user?.id || null,
    });
    const stripe = new Stripe(secretKey);
    const origin = (process.env.MARKETPLACE_URL || r.nextUrl.origin).replace(/\/$/, "");
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (order.discountCents > 0 && order.subtotalCents > 0) {
      const coupon = await stripe.coupons.create({
        percent_off: Math.round((order.discountCents / order.subtotalCents) * 10000) / 100,
        duration: "once",
        name: order.discountCode || "Marketplace discount",
      });
      discounts = [{ coupon: coupon.id }];
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      client_reference_id: String(order.id),
      metadata: {
        orderId: String(order.id),
        orderNumber: order.number,
        userId: user ? String(user.id) : "",
        mode,
      },
      success_url: `${origin}/checkout/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart?checkout=cancelled`,
      discounts,
      line_items: priced.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: item.priceCents,
          product_data: {
            name: item.title,
            description: `${item.type} for TownHall — API key shown after checkout, package ZIP in My Downloads`,
            metadata: { slug: item.slug, kind: item.kind },
          },
        },
      })),
    }, { idempotencyKey: `marketplace-order-${order.id}` });
    await (db as any).order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });
    return NextResponse.json({
      mode,
      sandbox: mode === "test",
      url: session.url,
      orderNumber: order.number,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Stripe checkout failed." },
      { status: 502 },
    );
  }
}
