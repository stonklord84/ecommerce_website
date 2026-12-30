"use client";

import { useEffect } from "react";
import { type TrackedProduct, trackProductView } from "@/lib/analytics";

// Rendered on product pages; reports the view to GA4 and Pinterest.
export default function TrackProductView({ slug, name, price_cad, price_usd }: TrackedProduct) {
  useEffect(() => {
    trackProductView({ slug, name, price_cad, price_usd });
  }, [slug, name, price_cad, price_usd]);

  return null;
}
