-- Run in the Supabase SQL editor after enabling pg_cron and pg_net.
select cron.schedule(
  'purity-notification-scheduler',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/notify-scheduler',
    headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.settings.service_role_key'))
  );
  $$
);
