import "server-only";
import { type Order, orderNumber, parseOrderNumber } from "./orders";
import { supabaseAdmin } from "./supabase-admin";

// Brings tracking numbers and deliveries from Chit Chats onto website orders.
//
// Every Chit Chats shipment for a website order carries the order number (e.g. "LE-1001")
// in its Order ID field, whether the label was made by hand in Chit Chats or through the
// API. This looks through recent shipments for those numbers and copies onto the matching
// order:
//   - the tracking number and tracking page, once postage is bought → tracking email
//   - the delivery date, once Chit Chats shows Delivered → "Arrived!" email
// The emails themselves are sent by processPendingEmails (lib/orders.ts).

type Shipment = {
  id: string;
  status: string;
  order_id: string | null;
  carrier_tracking_code: string | null;
  tracking_url: string | null;
  created_at: string;
  tracking_events?: { status?: string | null; type?: string | null; created_at: string }[];
};

// Statuses where postage has been bought, so the tracking number is real.
const LABEL_BOUGHT = new Set([
  "ready",
  "in_transit",
  "received",
  "released",
  "inducted",
  "resolved",
  "delivered",
  "exception",
]);

function config() {
  const clientId = process.env.CHITCHATS_CLIENT_ID;
  const token = process.env.CHITCHATS_API_TOKEN;
  if (!clientId || !token) throw new Error("Missing CHITCHATS_CLIENT_ID or CHITCHATS_API_TOKEN (see .env.example).");
  return { base: `https://chitchats.com/api/v1/clients/${clientId}`, token };
}

async function chitchats<T>(path: string): Promise<T> {
  const { base, token } = config();
  const response = await fetch(`${base}${path}`, { headers: { Authorization: token }, cache: "no-store" });
  if (!response.ok) throw new Error(`Chit Chats ${path} returned ${response.status}`);
  return response.json() as Promise<T>;
}

// Every shipment created on or after the given day (newest first, 1000 per page).
async function shipmentsSince(day: string): Promise<Shipment[]> {
  const all: Shipment[] = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await chitchats<Shipment[]>(`/shipments?limit=1000&page=${page}&from_date=${day}`);
    all.push(...batch);
    if (batch.length < 1000) break;
  }
  return all;
}

// When Chit Chats recorded the delivery; falls back to now if it gives no event time.
async function deliveredAt(shipment: Shipment): Promise<string> {
  const { shipment: full } = await chitchats<{ shipment: Shipment }>(`/shipments/${shipment.id}`);
  const event = (full.tracking_events ?? []).find((e) => e.status === "delivered");
  return event ? new Date(event.created_at).toISOString() : new Date().toISOString();
}

export async function syncChitChats() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .neq("status", "delivered")
    .order("id");
  if (error) throw new Error(`Failed to load open orders: ${error.message}`);
  const open = data as Order[];
  if (open.length === 0) return { checked: 0, tracked: [] as string[], delivered: [] as string[] };

  // Shipments are always made after the order, so start from the oldest open order's day
  // (in Toronto time, a day early to be safe).
  const oldest = new Date(Math.min(...open.map((o) => Date.parse(o.created_at ?? o.paid_at))) - 86_400_000);
  const shipments = await shipmentsSince(oldest.toLocaleDateString("en-CA", { timeZone: "America/Toronto" }));

  // Order id → its newest shipment with bought postage. Voided or unpaid labels are ignored.
  const byOrder = new Map<number, Shipment>();
  for (const s of shipments) {
    const id = parseOrderNumber(s.order_id);
    if (id === null || !LABEL_BOUGHT.has(s.status) || !s.carrier_tracking_code) continue;
    if (!byOrder.has(id)) byOrder.set(id, s); // list is newest first
  }

  const tracked: string[] = [];
  const delivered: string[] = [];
  for (const order of open) {
    const shipment = byOrder.get(order.id);
    if (!shipment) continue;

    const update: Partial<Order> = {};
    if (!order.tracking_number) {
      update.carrier = "Chit Chats";
      update.tracking_number = shipment.carrier_tracking_code;
      update.tracking_url = shipment.tracking_url;
      update.chitchats_shipment_id = shipment.id;
      tracked.push(orderNumber(order));
    }
    if (shipment.status === "delivered" && !order.delivered_at) {
      update.delivered_at = await deliveredAt(shipment);
      delivered.push(orderNumber(order));
    }
    if (Object.keys(update).length === 0) continue;

    const saved = await db.from("orders").update(update).eq("id", order.id);
    if (saved.error) throw new Error(`Failed to update order ${orderNumber(order)}: ${saved.error.message}`);
  }

  return { checked: open.length, tracked, delivered };
}
