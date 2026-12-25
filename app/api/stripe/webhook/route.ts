import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db, hasDatabase } from "@/lib/db";
import { disputeOrderByPaymentIntent, fulfillOrder, refundOrderByPaymentIntent } from "@/lib/licensing";
import { stripeSecretKey, stripeWebhookSecret } from "@/lib/stripe-config";

export const dynamic = "force-dynamic";

// Stripe webhook: point the Stripe dashboard webhook at
// {MARKETPLACE_URL}/api/stripe/webhook with events
// checkout.session.completed, checkout.session.async_payment_succeeded,
// charge.refunded, charge.dispute.created and charge.dispute.closed. Signatures are verified with the server-env
// webhook secret for the event's mode; fulfillment is idempotent.
export async function POST(r: NextRequest) {
  if (!hasDatabase())
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const signature = r.headers.get("stripe-signature") || "";
  const rawBody = await r.text();

  let event: Stripe.Event | null = null;
  for (const mode of ["test", "live"] as const) {
    const secret = stripeWebhookSecret(mode);
    const key = stripeSecretKey(mode) || "sk_test_webhook_verify_only";
    if (!secret) continue;
    try {
      event = new Stripe(key).webhooks.constructEvent(rawBody, signature, secret);
      break;
    } catch {
      // try the other mode's secret
    }
  }
  if (!event)
    return NextResponse.json({ error: "Webhook signature verification failed." }, { status: 400 });

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") {
        const orderId = Number(session.metadata?.orderId || session.client_reference_id);
        const order =
          (Number.isFinite(orderId) && orderId > 0
            ? await (db as any).order.findUnique({ where: { id: orderId } })
            : null) ||
          (await (db as any).order.findUnique({ where: { stripeSessionId: session.id } }));
        // Test-mode events must never fulfill a live order (or the
        // reverse), and the paid amount must match the order total.
        const orderMode = String(order?.mode || "LIVE").toUpperCase();
        const modeMatches = event.livemode ? orderMode === "LIVE" : orderMode === "TEST";
        const amountMatches =
          typeof session.amount_total !== "number" ||
          !order ||
          session.amount_total === order.totalCents;
        if (order && modeMatches && amountMatches) {
          await fulfillOrder(order.id, {
            stripeSessionId: session.id,
            stripePaymentIntentId:
              typeof session.payment_intent === "string"
                ? session.payment_intent
                : session.payment_intent?.id,
            stripeCustomerId:
              typeof session.customer === "string"
                ? session.customer
                : session.customer?.id,
          });
        }
      }
    } else if (
      event.type === "charge.dispute.created" ||
      event.type === "charge.dispute.closed"
    ) {
      const dispute = event.data.object as Stripe.Dispute;
      const paymentIntentId =
        typeof dispute.payment_intent === "string"
          ? dispute.payment_intent
          : dispute.payment_intent?.id;
      if (paymentIntentId) {
        const outcome =
          event.type === "charge.dispute.created"
            ? "opened"
            : dispute.status === "won"
              ? "won"
              : "lost";
        await disputeOrderByPaymentIntent(paymentIntentId, outcome);
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id;
      if (paymentIntentId) await refundOrderByPaymentIntent(paymentIntentId);
    }
  } catch (error) {
    // Non-2xx makes Stripe retry; fulfillment is idempotent.
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Webhook handling failed." },
      { status: 500 },
    );
  }
  return NextResponse.json({ received: true });
}
