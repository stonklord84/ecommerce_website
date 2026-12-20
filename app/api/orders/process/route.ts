import { processPendingEmails } from "@/lib/orders";

export const maxDuration = 300;

// Sends every order email that is due and not yet sent: the tracking email once a
// tracking number is on the order, the "Arrived!" email once delivered_at is set, and
// any confirmation whose first attempt failed. Each email goes out only once.
//
// Called on a schedule (Vercel Cron, see vercel.json; Vercel sends the CRON_SECRET as a
// Bearer token) and can be called right after an order is edited, with the same secret.
async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await processPendingEmails();
  return Response.json(result, { status: result.failed.length > 0 ? 500 : 200 });
}

export const GET = handle;
export const POST = handle;
