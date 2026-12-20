-- Website orders, saved automatically by the Stripe webhook (app/api/stripe/webhook)
-- so they can be listed and fulfilled without opening Stripe.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
--
-- To ship an order by hand: open the order in Table Editor, fill in carrier and
-- tracking_number, and save. The order-email job (/api/orders/process) then sends
-- the "on its way" email. Setting delivered_at sends the "Arrived!" email.

create table public.orders (
  -- The order number customers see is "LE-" + id, e.g. LE-1001.
  id                       bigint generated always as identity (start with 1001) primary key,
  created_at               timestamptz not null default now(),

  -- paid → shipped (tracking saved) → delivered
  status                   text not null default 'paid' check (status in ('paid', 'shipped', 'delivered')),

  -- Stripe references. One Checkout Session = one order, so retried webhooks never duplicate it.
  stripe_session_id        text not null unique,
  stripe_payment_intent_id text unique,
  stripe_charge_id         text,
  -- Stripe's own receipt page for the charge (attached to the confirmation email as a PDF).
  receipt_url              text,
  paid_at                  timestamptz not null,

  customer_name            text,
  customer_email           text not null,
  shipping_name            text,
  -- { line1, line2, city, state, postal_code, country }
  shipping_address         jsonb,

  -- [{ slug, name, quantity, amount, image_url }], amounts in cents
  items                    jsonb not null,
  currency                 text not null check (currency in ('cad', 'usd')),
  amount_subtotal          integer not null,
  amount_discount          integer not null default 0,
  amount_shipping          integer not null default 0,
  amount_total             integer not null,

  -- Filled when the parcel ships (by hand, or by the Chit Chats sync).
  carrier                  text,
  tracking_number          text,
  -- Leave empty to use the carrier's standard tracking page for the number.
  tracking_url             text,
  chitchats_shipment_id    text,
  shipped_at               timestamptz,
  delivered_at             timestamptz,

  -- When each customer email went out; set once, so each is sent only once.
  confirmation_email_sent_at timestamptz,
  shipped_email_sent_at      timestamptz,
  delivered_email_sent_at    timestamptz
);

create index orders_open_idx on public.orders (status) where status <> 'delivered';

-- Orders hold customer names and addresses: no public access at all.
-- Only the server (service_role key) and the Supabase dashboard can read or write them.
alter table public.orders enable row level security;
