import "server-only";
import type Stripe from "stripe";
import { sendEmail } from "./mailer";
import { arrivedEmail, confirmationEmail, shippedEmail } from "./order-emails";
import { getProduct } from "./products";
import { receiptPdf } from "./receipt-pdf";
import { stripe } from "./stripe";
import { supabaseAdmin } from "./supabase-admin";

// Mirrors public.orders in supabase/orders.sql. Amounts are in cents.
export type OrderItem = { slug: string | null; name: string; quantity: number; amount: number; image_url: string | null };
export type Address = {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
};
export type Order = {
  id: number;
  created_at: string;
  status: "paid" | "shipped" | "delivered";
  stripe_session_id: string;
  stripe_payment_intent_id: string | null;
  stripe_charge_id: string | null;
  receipt_url: string | null;
  paid_at: string;
  customer_name: string | null;
  customer_email: string;
  shipping_name: string | null;
  shipping_address: Address | null;
  items: OrderItem[];
  currency: "cad" | "usd";
  amount_subtotal: number;
  amount_discount: number;
  amount_shipping: number;
  amount_total: number;
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  chitchats_shipment_id: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  confirmation_email_sent_at: string | null;
  shipped_email_sent_at: string | null;
  delivered_email_sent_at: string | null;
};

// What customers and Chit Chats see as the order reference, e.g. "LE-1001".
export function orderNumber(order: Pick<Order, "id">): string {
  return `LE-${order.id}`;
}

// Order id from a reference such as "LE-1001" or "le 1001"; null if it isn't one.
export function parseOrderNumber(reference: string | null | undefined): number | null {
  const match = reference?.trim().match(/^LE[-\s]?(\d+)$/i);
  return match ? Number(match[1]) : null;
}

// Checkout puts "slug xN, slug xN" in the session metadata (lib/checkout.ts), in the same
// order as the line items. That is how a line item finds its product, and its photo.
export function slugsFromMetadata(metadata: Stripe.Metadata | null): (string | null)[] {
  return (metadata?.items ?? "").split(",").map((entry) => entry.trim().match(/^(\S+) x\d+$/)?.[1] ?? null);
}

async function toItems(session: Stripe.Checkout.Session): Promise<OrderItem[]> {
  const slugs = slugsFromMetadata(session.metadata);
  const lineItems = session.line_items?.data ?? [];
  return Promise.all(
    lineItems.map(async (line, i) => {
      const slug = slugs[i] ?? null;
      const product = slug ? await getProduct(slug).catch(() => null) : null;
      return {
        slug,
        name: product?.name ?? line.description ?? "Item",
        quantity: line.quantity ?? 1,
        amount: line.amount_total,
        image_url: product?.image_urls[0] ?? null,
      };
    }),
  );
}

// Saves the order for a paid Checkout Session and returns it. Safe to call more than once
// for the same session (Stripe retries webhooks): the first call stores it, later calls
// return the stored row unchanged.
export async function saveOrderFromSession(sessionId: string): Promise<Order> {
  const db = supabaseAdmin();

  const existing = await db.from("orders").select("*").eq("stripe_session_id", sessionId).maybeSingle();
  if (existing.error) throw new Error(`Failed to look up order: ${existing.error.message}`);
  if (existing.data) return existing.data as Order;

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items", "payment_intent.latest_charge"],
  });
  const paymentIntent = session.payment_intent as Stripe.PaymentIntent | null;
  const charge = (paymentIntent?.latest_charge ?? null) as Stripe.Charge | null;
  const shipping = session.collected_information?.shipping_details ?? null;
  const customer = session.customer_details;
  if (!customer?.email) throw new Error(`Checkout Session ${sessionId} has no customer email`);

  const row = {
    stripe_session_id: session.id,
    stripe_payment_intent_id: paymentIntent?.id ?? null,
    stripe_charge_id: charge?.id ?? null,
    receipt_url: charge?.receipt_url ?? null,
    paid_at: new Date((charge?.created ?? session.created) * 1000).toISOString(),
    customer_name: customer.name ?? null,
    customer_email: customer.email,
    shipping_name: shipping?.name ?? null,
    shipping_address: shipping?.address ?? null,
    items: await toItems(session),
    currency: session.currency,
    amount_subtotal: session.amount_subtotal ?? 0,
    amount_discount: session.total_details?.amount_discount ?? 0,
    amount_shipping: session.total_details?.amount_shipping ?? 0,
    amount_total: session.amount_total ?? 0,
  };

  // ignoreDuplicates: if a retried webhook got here at the same moment, keep the first row.
  const inserted = await db.from("orders").upsert(row, { onConflict: "stripe_session_id", ignoreDuplicates: true });
  if (inserted.error) throw new Error(`Failed to save order: ${inserted.error.message}`);

  const saved = await db.from("orders").select("*").eq("stripe_session_id", sessionId).single();
  if (saved.error) throw new Error(`Failed to read saved order: ${saved.error.message}`);
  return saved.data as Order;
}

type SentColumn = "confirmation_email_sent_at" | "shipped_email_sent_at" | "delivered_email_sent_at";

// Sends one of the order's emails at most once. The "sent at" column is claimed in the
// database before sending, so two runs at the same moment can't both send it. If sending
// fails, the claim is released so the next run tries again.
async function sendOnce(order: Order, column: SentColumn, extra: Partial<Order>, send: () => Promise<void>) {
  const db = supabaseAdmin();
  const claimed = await db
    .from("orders")
    .update({ [column]: new Date().toISOString(), ...extra })
    .eq("id", order.id)
    .is(column, null)
    .select("id");
  if (claimed.error) throw new Error(`Failed to claim ${column} for order ${order.id}: ${claimed.error.message}`);
  if (claimed.data.length === 0) return false; // already sent

  try {
    await send();
    return true;
  } catch (error) {
    await db.from("orders").update({ [column]: null }).eq("id", order.id);
    throw error;
  }
}

// Email 1: order confirmation, with Stripe's receipt for the charge attached as a PDF.
export async function sendConfirmationEmail(order: Order) {
  return sendOnce(order, "confirmation_email_sent_at", {}, async () => {
    if (!order.receipt_url) throw new Error(`Order ${order.id} has no Stripe receipt URL`);
    const pdf = await receiptPdf(order.receipt_url);
    await sendEmail({
      to: order.customer_email,
      ...confirmationEmail(order),
      attachments: [
        { filename: `LUMIERE-EAST-receipt-${orderNumber(order)}.pdf`, content: pdf, contentType: "application/pdf" },
      ],
    });
  });
}

// Email 2: tracking. Sent once a tracking number is saved on the order.
export async function sendShippedEmail(order: Order) {
  if (!order.tracking_number) return false;
  const shipped = { status: "shipped" as const, shipped_at: order.shipped_at ?? new Date().toISOString() };
  return sendOnce(order, "shipped_email_sent_at", order.status === "paid" ? shipped : {}, () =>
    sendEmail({ to: order.customer_email, ...shippedEmail(order) }),
  );
}

// Email 3: "Arrived!". Sent once delivered_at is set, after the tracking email.
export async function sendArrivedEmail(order: Order) {
  if (!order.delivered_at || !order.shipped_email_sent_at) return false;
  return sendOnce(order, "delivered_email_sent_at", { status: "delivered" }, () =>
    sendEmail({ to: order.customer_email, ...arrivedEmail(order) }),
  );
}

// Sends every email that is due and not yet sent, across all orders: catches up on a
// confirmation whose first attempt failed, and sends tracking / arrived emails once the
// tracking number or delivery date has been saved (by hand or by the Chit Chats sync).
export async function processPendingEmails() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .or(
      "confirmation_email_sent_at.is.null," +
        "and(tracking_number.not.is.null,shipped_email_sent_at.is.null)," +
        "and(delivered_at.not.is.null,delivered_email_sent_at.is.null)",
    )
    .order("id");
  if (error) throw new Error(`Failed to load orders: ${error.message}`);

  const sent: string[] = [];
  const failed: string[] = [];
  for (let order of data as Order[]) {
    const steps: [string, (o: Order) => Promise<boolean>][] = [
      ["confirmation", sendConfirmationEmail],
      ["shipped", sendShippedEmail],
      ["arrived", sendArrivedEmail],
    ];
    for (const [name, step] of steps) {
      try {
        if (await step(order)) {
          sent.push(`${orderNumber(order)} ${name}`);
          // Reload so the next step sees what this one stored (e.g. shipped_email_sent_at).
          const fresh = await db.from("orders").select("*").eq("id", order.id).single();
          if (fresh.data) order = fresh.data as Order;
        }
      } catch (err) {
        console.error(`Order ${orderNumber(order)}: ${name} email failed`, err);
        failed.push(`${orderNumber(order)} ${name}`);
        break; // don't send a later email before an earlier one
      }
    }
  }
  return { sent, failed };
}
