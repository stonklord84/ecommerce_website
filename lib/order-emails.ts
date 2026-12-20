import "server-only";
import type { Address, Order, OrderItem } from "./orders";
import { orderNumber } from "./orders";
import { site } from "./site";
import { trackingUrl } from "./tracking";

// The three customer order emails, matching the approved designs: LUMIÈRE EAST banner,
// ivory/cream, navy serif, gold accents. Email clients ignore <style> and web fonts,
// so everything is inline, table-based, and uses Georgia / Arial.

const NAVY = "#1f2a44";
const GOLD = "#a3824c";
const TEXT = "#3a3a3a";
const MUTED = "#6e6862";
const LINE = "#e8e2d9";
const IVORY = "#fdfbf6";
const PAGE = "#f3efe6";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Arial, Helvetica, sans-serif";

const WEBSITE = "https://www.lumiereeast.com";
const CARE_GUIDE = `${WEBSITE}/style-and-care-guide`;
const INSTAGRAM = "https://www.instagram.com/lumiere.east/";

function esc(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(cents: number, currency: Order["currency"]): string {
  return `$${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
}

// e.g. "November 27, 2026", in the shop's own time zone.
function longDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function firstName(order: Order): string {
  return (order.customer_name ?? order.shipping_name ?? "").trim().split(/\s+/)[0] ?? "";
}

function greeting(order: Order): string {
  const name = firstName(order);
  return name ? `Dear ${name},` : "Hello,";
}

// "your scarf" or "your scarves", by how many pieces were ordered.
function yourScarf(order: Order): string {
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return pieces > 1 ? "your scarves" : "your scarf";
}

function addressLine(name: string | null, address: Address | null): string {
  if (!address) return esc(name);
  const cityLine = [address.city, [address.state, address.postal_code].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  const country = address.country === "CA" ? "Canada" : address.country === "US" ? "United States" : address.country;
  return [name, address.line1, address.line2, cityLine, country].filter(Boolean).map(esc).join(", ");
}

// ─── Building blocks ───────────────────────────────────────────────────────

function layout({ preheader, title, body }: { preheader: string; title: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${IVORY};border:1px solid ${LINE};">
<tr><td align="center" style="padding:36px 40px 0;">
  <div style="font-family:${SERIF};font-size:30px;letter-spacing:6px;color:${NAVY};">LUMIÈRE EAST</div>
  <div style="font-family:${SERIF};font-size:10px;letter-spacing:3px;color:${GOLD};padding-top:8px;">WHERE EAST MEETS WEST</div>
  <div style="border-top:1px solid ${GOLD};margin-top:22px;font-size:0;line-height:0;">&nbsp;</div>
</td></tr>
<tr><td style="padding:28px 40px 8px;font-family:${SANS};font-size:14px;line-height:1.6;color:${TEXT};">
  <h1 style="margin:0 0 20px;font-family:${SERIF};font-size:24px;font-weight:normal;color:${NAVY};text-align:center;">${esc(title)}</h1>
  ${body}
</td></tr>
<tr><td style="padding:0 40px 36px;">
  <div style="border-top:1px solid ${GOLD};font-size:0;line-height:0;">&nbsp;</div>
  <p style="margin:24px 0 18px;font-family:${SANS};font-size:13px;color:${TEXT};text-align:center;">Questions? Email <a href="mailto:${site.email}" style="color:${NAVY};">${site.email}</a> — we reply personally.</p>
  <p style="margin:0;font-family:${SERIF};font-size:14px;line-height:1.6;color:${NAVY};text-align:center;">Best,<br>Polly Duo · LUMIÈRE EAST<br><a href="${WEBSITE}" style="color:${GOLD};">www.lumiereeast.com</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function sectionHeading(text: string): string {
  return `<p style="margin:28px 0 10px;font-family:${SERIF};font-size:13px;letter-spacing:2px;color:${NAVY};">${esc(text.toUpperCase())}</p>`;
}

function centered(html: string): string {
  return `<p style="margin:0 0 14px;text-align:center;">${html}</p>`;
}

// One row per item: photo, "Name × qty", and optionally the line amount.
function itemRows(items: OrderItem[], currency?: Order["currency"]): string {
  return items
    .map(
      (item) => `<tr>
  <td width="96" style="padding:12px 0;border-bottom:1px solid ${LINE};vertical-align:middle;">
    ${
      item.image_url
        ? `<img src="${esc(item.image_url)}" width="84" height="84" alt="${esc(item.name)}" style="display:block;width:84px;height:84px;object-fit:cover;border:1px solid ${LINE};">`
        : ""
    }
  </td>
  <td style="padding:12px 8px;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:13px;color:${TEXT};vertical-align:middle;">${esc(item.name)} × ${item.quantity}</td>
  ${
    currency
      ? `<td align="right" style="padding:12px 0;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:13px;color:${TEXT};vertical-align:middle;white-space:nowrap;">${money(item.amount, currency)}</td>`
      : ""
  }
</tr>`,
    )
    .join("");
}

// labelSpan: 2 when the table's item rows have three columns (photo, name, amount).
function detailRow(label: string, value: string, bold = false, labelSpan = 1): string {
  const weight = bold ? "font-weight:bold;" : "";
  return `<tr>
  <td colspan="${labelSpan}" style="white-space:nowrap;padding:10px 0;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:13px;color:${TEXT};${weight}">${label}</td>
  <td align="right" style="padding:10px 0;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:13px;color:${TEXT};${weight}">${value}</td>
</tr>`;
}

function table(rows: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${LINE};">${rows}</table>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto;">
<tr><td style="background:${NAVY};"><a href="${esc(href)}" style="display:inline-block;padding:13px 28px;font-family:${SANS};font-size:13px;font-weight:bold;color:#ffffff;text-decoration:none;">${esc(label)}</a></td></tr>
</table>`;
}

function small(html: string): string {
  return `<p style="margin:0 0 14px;font-size:12px;line-height:1.6;color:${MUTED};">${html}</p>`;
}

const link = (href: string, text: string) => `<a href="${href}" style="color:${NAVY};">${text}</a>`;

// ─── Email 1: order confirmation ───────────────────────────────────────────

export function confirmationEmail(order: Order) {
  const ref = orderNumber(order);
  const date = longDate(order.paid_at);
  const shippingValue = order.amount_shipping > 0 ? money(order.amount_shipping, order.currency) : "Complimentary";
  const discountRow =
    order.amount_discount > 0 ? detailRow("Discount", `−${money(order.amount_discount, order.currency)}`, false, 2) : "";

  const body = `
${centered(`${greeting(order)}<br>Thank you for shopping with LUMIÈRE EAST. As a small family business, every order means a great deal to us — ${yourScarf(order)} ${yourScarf(order) === "your scarf" ? "is" : "are"} being prepared with care.`)}
${sectionHeading("Your order")}
${table(
  itemRows(order.items, order.currency) +
    detailRow("Shipping", shippingValue, false, 2) +
    discountRow +
    detailRow("Amount paid", money(order.amount_total, order.currency), true, 2),
)}
<p style="margin:20px 0 0;font-size:13px;">Order ${ref} · ${date}<br>
Ship to: ${addressLine(order.shipping_name, order.shipping_address)}<br>
Your payment receipt is attached to this email as a PDF.</p>
${sectionHeading("Shipping")}
${small(`Your order ships from Ontario, Canada within 24 hours. Complimentary shipping applies to every order placed before March 15, 2027. We will email your tracking number as soon as your parcel is on its way. We currently ship within Canada and the United States; for US orders, any duties or taxes are the recipient's responsibility.`)}
${sectionHeading("Returns")}
${small(`You may return your scarf within 60 days of delivery, unused, unwashed, and in its original condition and packaging. Please contact us first at ${link(`mailto:${site.email}`, site.email)} and we will guide you through it.`)}
${sectionHeading("Care")}
${small(`Hand wash in cool water below 30°C with a pH-neutral detergent. Do not wring — roll in a clean towel to absorb moisture, then lay flat to air dry away from direct sunlight. Store folded in a breathable pouch or box. Full guide: ${link(CARE_GUIDE, "lumiereeast.com")}`)}`;

  const text = [
    greeting(order),
    "",
    `Thank you for shopping with LUMIÈRE EAST. As a small family business, every order means a great deal to us.`,
    "",
    "YOUR ORDER",
    ...order.items.map((i) => `${i.name} × ${i.quantity} — ${money(i.amount, order.currency)}`),
    `Shipping: ${shippingValue}`,
    ...(order.amount_discount > 0 ? [`Discount: −${money(order.amount_discount, order.currency)}`] : []),
    `Amount paid: ${money(order.amount_total, order.currency)}`,
    "",
    `Order ${ref} · ${date}`,
    `Ship to: ${addressLine(order.shipping_name, order.shipping_address).replace(/&amp;/g, "&")}`,
    "Your payment receipt is attached to this email as a PDF.",
    "",
    "SHIPPING: Ships from Ontario, Canada within 24 hours. Complimentary shipping on every order placed before March 15, 2027. We will email your tracking number when your parcel is on its way. We ship within Canada and the United States; for US orders, any duties or taxes are the recipient's responsibility.",
    "",
    `RETURNS: Within 60 days of delivery, unused, unwashed, in original condition and packaging. Please contact us first at ${site.email}.`,
    "",
    `CARE: Hand wash in cool water below 30°C with a pH-neutral detergent. Do not wring; lay flat to dry away from sunlight. Full guide: ${CARE_GUIDE}`,
    "",
    `Questions? Email ${site.email} — we reply personally.`,
    "",
    "Best,",
    "Polly Duo · LUMIÈRE EAST",
    WEBSITE,
  ].join("\n");

  return {
    subject: "Thank you for your order — LUMIÈRE EAST",
    html: layout({ preheader: `Order ${ref} confirmed.`, title: "Thank you for your order", body }),
    text,
  };
}

// ─── Email 2: tracking ─────────────────────────────────────────────────────

export function shippedEmail(order: Order) {
  const ref = orderNumber(order);
  const url = trackingUrl(order);
  const carrier = order.carrier ?? "Carrier";

  const body = `
${centered(greeting(order))}
${centered(`Good news — ${yourScarf(order)} ${yourScarf(order) === "your scarf" ? "has" : "have"} shipped and ${yourScarf(order) === "your scarf" ? "is" : "are"} on ${yourScarf(order) === "your scarf" ? "its" : "their"} way to you.`)}
${sectionHeading("Your shipment")}
${table(itemRows(order.items) + detailRow("Carrier", esc(carrier)) + detailRow("Tracking number", esc(order.tracking_number)))}
${url ? button(url, "Track your parcel") : ""}
${small(`Order ${ref} · Delivery estimates for your destination are shown on the tracking page. If your parcel hasn't moved for several days, email us and we will look into it for you.`)}`;

  const text = [
    greeting(order),
    "",
    "Good news — your order has shipped and is on its way to you.",
    "",
    ...order.items.map((i) => `${i.name} × ${i.quantity}`),
    `Carrier: ${carrier}`,
    `Tracking number: ${order.tracking_number}`,
    ...(url ? [`Track your parcel: ${url}`] : []),
    "",
    `Order ${ref} · Delivery estimates for your destination are shown on the tracking page. If your parcel hasn't moved for several days, email us and we will look into it for you.`,
    "",
    `Questions? Email ${site.email} — we reply personally.`,
    "",
    "Best,",
    "Polly Duo · LUMIÈRE EAST",
    WEBSITE,
  ].join("\n");

  return {
    subject: "Your order is on its way — LUMIÈRE EAST",
    html: layout({ preheader: `Order ${ref} has shipped. Tracking: ${order.tracking_number}`, title: "Your order is on its way", body }),
    text,
  };
}

// ─── Email 3: "Arrived!" ───────────────────────────────────────────────────

export function arrivedEmail(order: Order) {
  const ref = orderNumber(order);
  const delivered = order.delivered_at ? longDate(order.delivered_at) : "";

  const body = `
${centered(greeting(order))}
${centered(`${yourScarf(order) === "your scarf" ? "Your scarf has" : "Your scarves have"} arrived — we hope you love ${yourScarf(order) === "your scarf" ? "it" : "them"} as much as we enjoyed preparing ${yourScarf(order) === "your scarf" ? "it" : "them"} for you.`)}
${sectionHeading("Delivered")}
${table(
  itemRows(order.items) +
    detailRow("Delivered on", esc(delivered)) +
    detailRow("Tracking number", esc(order.tracking_number)),
)}
${sectionHeading("Care")}
${small(`To keep the silk at its best: hand wash in cool water with a pH-neutral detergent, never wring, and lay flat to dry away from direct sunlight. Full guide: ${link(CARE_GUIDE, "lumiereeast.com")}`)}
${sectionHeading("Share your style")}
${small(`We would love to see how you wear it. Tag ${link(INSTAGRAM, "@lumiere.east")} on Instagram with your styling photo.`)}
${small(`Order ${ref}`)}`;

  const text = [
    greeting(order),
    "",
    "Your order has arrived — we hope you love it as much as we enjoyed preparing it for you.",
    "",
    ...order.items.map((i) => `${i.name} × ${i.quantity}`),
    `Delivered on: ${delivered}`,
    `Tracking number: ${order.tracking_number}`,
    "",
    `CARE: Hand wash in cool water with a pH-neutral detergent, never wring, and lay flat to dry away from direct sunlight. Full guide: ${CARE_GUIDE}`,
    "",
    "We would love to see how you wear it. Tag @lumiere.east on Instagram with your styling photo.",
    "",
    `Order ${ref}`,
    "",
    `Questions? Email ${site.email} — we reply personally.`,
    "",
    "Best,",
    "Polly Duo · LUMIÈRE EAST",
    WEBSITE,
  ].join("\n");

  return {
    subject: "Your order has arrived — LUMIÈRE EAST",
    html: layout({ preheader: `Order ${ref} was delivered.`, title: "Your order has arrived", body }),
    text,
  };
}
