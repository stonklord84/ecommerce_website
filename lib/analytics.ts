import { getCurrency } from "./currency";

// Google Analytics 4 and the Pinterest tag. Both IDs are public.
export const GA_ID = "G-Y625GE41H5";
export const PINTEREST_TAG_ID = "2613301699751";

type Tracker = (...args: unknown[]) => void;

declare global {
  interface Window {
    // Missing when the tags didn't load (see components/AnalyticsTags.tsx).
    gtag?: Tracker;
    pintrk?: Tracker;
  }
}

export type TrackedProduct = { slug: string; name: string; price_cad: number; price_usd: number };

// Reports one product to both services, in the shopper's currency.
function trackProduct(gaEvent: string, pinterestEvent: string, product: TrackedProduct) {
  const currency = getCurrency();
  const price = currency === "usd" ? product.price_usd : product.price_cad;
  const code = currency.toUpperCase();

  window.gtag?.("event", gaEvent, {
    currency: code,
    value: price,
    items: [{ item_id: product.slug, item_name: product.name, price, quantity: 1 }],
  });
  window.pintrk?.("track", pinterestEvent, {
    currency: code,
    value: price,
    order_quantity: 1,
    line_items: [
      { product_id: product.slug, product_name: product.name, product_price: price, product_quantity: 1 },
    ],
  });
}

export function trackProductView(product: TrackedProduct) {
  trackProduct("view_item", "pagevisit", product);
}

export function trackAddToCart(product: TrackedProduct) {
  trackProduct("add_to_cart", "addtocart", product);
}

export type Purchase = {
  id: string;
  currency: string;
  // What was paid for the items after discounts; shipping and tax are separate.
  value: number;
  shipping: number;
  tax: number;
  items: { slug: string; name: string; price: number; quantity: number }[];
};

const REPORTED_KEY = "reported_purchase";

export function trackPurchase({ id, currency, value, shipping, tax, items }: Purchase) {
  if (!window.gtag && !window.pintrk) return;
  try {
    // Refreshing the thank-you page must not count the sale again.
    if (localStorage.getItem(REPORTED_KEY) === id) return;
    localStorage.setItem(REPORTED_KEY, id);
  } catch {
    // Storage blocked: GA4 still ignores repeats of the same transaction_id.
  }

  window.gtag?.("event", "purchase", {
    transaction_id: id,
    currency,
    value,
    shipping,
    tax,
    items: items.map((item) => ({
      item_id: item.slug,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });
  window.pintrk?.("track", "checkout", {
    event_id: id,
    order_id: id,
    currency,
    value,
    order_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    line_items: items.map((item) => ({
      product_id: item.slug,
      product_name: item.name,
      product_price: item.price,
      product_quantity: item.quantity,
    })),
  });
}
