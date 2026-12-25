import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db, hasDatabase } from "@/lib/db";
import { sessionUser } from "@/lib/auth";
import { fulfillOrder, orderConfirmationView } from "@/lib/licensing";
import { stripeSecretKey } from "@/lib/stripe-config";

export const dynamic = "force-dynamic";
type Any = any;
const prisma = db as Any;
const orderInclude = {
  items: {
    include: {
      product: { include: { category: true } },
      licenses: { include: { activations: true } },
    },
  },
};

// Success-page fallback: retrieve the Stripe Checkout session, and
// only when it is paid and belongs to this order (metadata orderId /
// buyer e-mail) fulfill it and show the API key(s) on screen. The
// signed webhook normally fulfills first; this is idempotent.
export async function GET(r: NextRequest) {
  if (!hasDatabase())
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const sessionId = r.nextUrl.searchParams.get("session_id") || "";
  const orderNumber = r.nextUrl.searchParams.get("order") || "";
  const user = await sessionUser(r).catch(() => null);

  let order: Any = null;
  if (sessionId) {
    order = await prisma.order.findUnique({
      where: { stripeSessionId: sessionId },
      include: orderInclude,
    });
    if (!order)
      return NextResponse.json({ error: "Order not found for this checkout session." }, { status: 404 });
    if (order.status !== "FULFILLED") {
      const mode = order.mode === "TEST" ? "test" : "live";
      const key = stripeSecretKey(mode);
      if (!key)
        return NextResponse.json(
          { error: "Payment confirmation is not configured on this server yet." },
          { status: 503 },
        );
      const session = await new Stripe(key).checkout.sessions.retrieve(sessionId);
      const belongs =
        String(session.metadata?.orderId || "") === String(order.id) ||
        (session.customer_details?.email || session.customer_email || "").toLowerCase() ===
          order.customerEmail.toLowerCase();
      if (!belongs)
        return NextResponse.json({ error: "This checkout session does not belong to that order." }, { status: 403 });
      if (session.livemode !== (mode === "live") || (typeof session.amount_total === "number" && session.amount_total !== order.totalCents))
        return NextResponse.json({ error: "This checkout session does not match the order total or mode." }, { status: 403 });
      if (session.payment_status !== "paid")
        return NextResponse.json(
          { error: "Payment has not completed yet. If you just paid, wait a moment and refresh.", pending: true },
          { status: 409 },
        );
      const fulfilled = await fulfillOrder(order.id, {
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id,
        stripeCustomerId:
          typeof session.customer === "string" ? session.customer : session.customer?.id,
      });
      order = fulfilled.order;
    }
  } else if (orderNumber) {
    // Direct order lookup requires the buyer to be signed in as the
    // order owner (or same e-mail); API keys are never shown to
    // anonymous callers who only know an order number.
    if (!user)
      return NextResponse.json(
        { error: "Sign in to view this order, or open My Downloads.", loginRequired: true },
        { status: 401 },
      );
    order = await prisma.order.findUnique({
      where: { number: orderNumber },
      include: orderInclude,
    });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.userId !== user.id && order.customerEmail.toLowerCase() !== user.email.toLowerCase())
      return NextResponse.json({ error: "This order belongs to a different account." }, { status: 403 });
  } else {
    return NextResponse.json({ error: "Missing session_id or order." }, { status: 400 });
  }

  if (
    user &&
    order.userId &&
    order.userId !== user.id &&
    order.customerEmail.toLowerCase() !== user.email.toLowerCase()
  )
    return NextResponse.json({ error: "This order belongs to a different account." }, { status: 403 });

  return NextResponse.json({ confirmation: await orderConfirmationView(order) });
}
