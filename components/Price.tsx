"use client";

import { type Currency, useCurrency } from "@/lib/currency";
import { formatPrice } from "@/lib/price";

type PriceProps = {
  product: { price_cad: number; price_usd: number };
  // The currency in the page's HTML, before the shopper's own choice is read.
  prerendered?: Currency;
};

// A product's price in the currency picked in the announcement bar.
export default function Price({ product, prerendered }: PriceProps) {
  return <>{formatPrice(product, useCurrency(prerendered))}</>;
}
