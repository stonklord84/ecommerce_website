import "server-only";
import type { Purchase } from "./analytics";
import { slugsFromMetadata } from "./orders";
import { stripe } from "./stripe";

// The sale behind a Checkout Session, for analytics: no customer details. Read from Stripe
// because the webhook may not have saved the order yet. Null if it isn't paid or can't be
// read; the thank-you page must work either way.
export async function getPurchase(sessionId: string): Promise<Purchase | null> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  try {
    const session = await stripe.checkout.sessions.retrieve(
      sessionId,
      { expand: ["line_items"] },
      { timeout: 5000, maxNetworkRetries: 1 },
    );
    if (session.payment_status === "unpaid") return null;

    const slugs = slugsFromMetadata(session.metadata);
    const shipping = session.total_details?.amount_shipping ?? 0;
    const tax = session.total_details?.amount_tax ?? 0;
    const paymentIntent = session.payment_intent;

    return {
      // The payment ID, so a sale in GA4 can be found in the Stripe Dashboard.
      id: (typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id) ?? session.id,
      currency: (session.currency ?? "cad").toUpperCase(),
      value: ((session.amount_total ?? 0) - shipping - tax) / 100,
      shipping: shipping / 100,
      tax: tax / 100,
      items: (session.line_items?.data ?? []).map((line, i) => {
        const quantity = line.quantity ?? 1;
        const name = line.description ?? "Item";
        return {
          slug: slugs[i] ?? name,
          name,
          price: (line.amount_total - line.amount_tax) / quantity / 100,
          quantity,
        };
      }),
    };
  } catch (error) {
    console.error("Purchase analytics: Stripe lookup failed", error);
    return null;
  }
}
