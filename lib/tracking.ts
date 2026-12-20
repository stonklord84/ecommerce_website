import type { Order } from "./orders";

// The carrier's public tracking page for a tracking number, for the "Track your parcel"
// button. A tracking_url saved on the order (e.g. from the Chit Chats API) always wins.
const CARRIER_PAGES: [RegExp, (n: string) => string][] = [
  [/chit\s*chats/i, (n) => `https://chitchats.com/tracking/${n}`],
  [/canada\s*post|postes/i, (n) => `https://www.canadapost-postescanada.ca/track-reperez/en#/search?searchFor=${n}`],
  [/usps/i, (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`],
  [/ups/i, (n) => `https://www.ups.com/track?tracknum=${n}`],
  [/fedex/i, (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}`],
  [/purolator/i, (n) => `https://www.purolator.com/en/shipping/tracker?pin=${n}`],
  [/dhl/i, (n) => `https://www.dhl.com/ca-en/home/tracking.html?tracking-id=${n}`],
];

export function trackingUrl(order: Pick<Order, "carrier" | "tracking_number" | "tracking_url">): string | null {
  if (order.tracking_url) return order.tracking_url;
  if (!order.tracking_number) return null;
  const number = encodeURIComponent(order.tracking_number.trim());
  const page = CARRIER_PAGES.find(([pattern]) => pattern.test(order.carrier ?? ""));
  return page ? page[1](number) : null;
}
