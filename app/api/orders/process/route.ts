import { syncChitChats } from "@/lib/chitchats";
import { processPendingEmails } from "@/lib/orders";

export const maxDuration = 300;

// The order job, run on a schedule:
//   1. checks Chit Chats for labels and deliveries of open orders (lib/chitchats.ts)
//   2. sends every order email that is now due and not yet sent: the tracking email once
//      a tracking number is on the order, the "Arrived!" email once delivered_at is set,
//      and any confirmation whose first attempt failed. Each email goes out only once.
//
// Callers must send the CRON_SECRET as a Bearer token. Vercel Cron does this by itself
// (vercel.json, once a day on the Hobby plan); Supabase runs it every 30 minutes
// (supabase/order-schedule.sql).
async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let chitchats;
  try {
    chitchats = await syncChitChats();
  } catch (error) {
    // Still send what's due from tracking numbers already saved.
    console.error("Order job: Chit Chats sync failed", error);
    chitchats = { error: String(error) };
  }
  const emails = await processPendingEmails();
  const failed = "error" in chitchats || emails.failed.length > 0;
  return Response.json({ chitchats, emails }, { status: failed ? 500 : 200 });
}

export const GET = handle;
export const POST = handle;
