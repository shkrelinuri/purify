// Deploy with: supabase functions deploy notify-scheduler
// Supply ONESIGNAL_APP_ID and ONESIGNAL_REST_API_KEY as Edge Function secrets.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async () => {
  return new Response(
    JSON.stringify({ ok: true, scheduled: false, configured: false }),
    {
      headers: { "content-type": "application/json" },
    },
  );
});
