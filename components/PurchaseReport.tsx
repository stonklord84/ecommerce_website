import { getPurchase } from "@/lib/purchase";
import TrackPurchase from "./TrackPurchase";

// Looks up a paid order and reports it to GA4 and Pinterest. Shows nothing.
export default async function PurchaseReport({ sessionId }: { sessionId: string }) {
  const purchase = await getPurchase(sessionId);
  return purchase && <TrackPurchase purchase={purchase} />;
}
