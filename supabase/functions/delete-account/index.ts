// Deploy with: supabase functions deploy delete-account
// Supply SUPABASE_SERVICE_ROLE_KEY as an Edge Function secret.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async () => {
  return new Response(
    JSON.stringify({
      ok: false,
      error: "Configure service-role deletion before use",
    }),
    {
      status: 501,
      headers: { "content-type": "application/json" },
    },
  );
});
