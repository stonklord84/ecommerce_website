import type Stripe from "stripe";
import { saveOrderFromSession, sendConfirmationEmail } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Printing the Stripe receipt to PDF starts a headless browser, which takes a few seconds.
export const maxDuration = 60;

// Stripe calls this after every Checkout payment (Stripe Dashboard → Developers →
// Webhooks → endpoint https://www.lumiereeast.com/api/stripe/webhook, events
// checkout.session.completed and checkout.session.async_payment_succeeded).
// It saves the order and sends the confirmation email. The checkout itself is untouched.
//
// Any error returns 500, so Stripe retries later; the order is stored only once and
// each email is sent only once, however many times this runs.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Stripe webhook: STRIPE_WEBHOOK_SECRET is not set");
    return Response.json({ error: "Not configured" }, { status: 500 });
  }

  // The signature is checked against the exact raw body, so read it as text.
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return Response.json({ received: true });
  }

  const session = event.data.object;
  // A delayed payment method completes first as "unpaid"; its async_payment_succeeded follows.
  if (session.payment_status !== "paid") return Response.json({ received: true });

  try {
    const order = await saveOrderFromSession(session.id);
    await sendConfirmationEmail(order);
    return Response.json({ received: true, order: order.id });
  } catch (error) {
    console.error(`Stripe webhook: order for ${session.id} failed`, error);
    return Response.json({ error: "Order processing failed" }, { status: 500 });
  }
}
