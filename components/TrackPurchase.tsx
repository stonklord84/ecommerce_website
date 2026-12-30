"use client";

import { useEffect } from "react";
import { type Purchase, trackPurchase } from "@/lib/analytics";

export default function TrackPurchase({ purchase }: { purchase: Purchase }) {
  useEffect(() => {
    trackPurchase(purchase);
  }, [purchase]);

  return null;
}
