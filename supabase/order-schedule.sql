-- Runs the order job (/api/orders/process) every 30 minutes: it checks Chit Chats for
-- new labels and deliveries, then sends the tracking and "Arrived!" emails that are due.
-- Vercel's Hobby plan only allows a once-a-day schedule (vercel.json), so Supabase
-- provides the frequent one.
--
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Before running, replace PASTE_CRON_SECRET_HERE with the CRON_SECRET value from Vercel.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'lumiere-order-job',
  '*/30 * * * *',
  $$
  select net.http_post(
    url := 'https://www.lumiereeast.com/api/orders/process',
    headers := jsonb_build_object('Authorization', 'Bearer PASTE_CRON_SECRET_HERE'),
    timeout_milliseconds := 120000
  );
  $$
);

-- To stop it later:  select cron.unschedule('lumiere-order-job');
