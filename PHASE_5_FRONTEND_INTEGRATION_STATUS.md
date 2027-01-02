# Phase 5 — frontend integration status

Status: **new-project endpoint configured; runtime integration awaits the database baseline**.

- `js/spike-config.js` now points to `https://becydkeobeascweqagde.supabase.co` and uses that project's publishable key.
- The client bootstrap remains the single shared Supabase client for the existing SPIKE controllers.
- The frontend does not contain a service-role/secret key.
- Cloudflare Worker config contains no Supabase credentials; Worker secrets must be provisioned through the deployment secret manager.
- The current application makes 26 distinct PostgREST table references, 74 distinct RPC references, and 4 distinct Storage bucket references. The exact static inventory is `supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json`.

Do not deploy the frontend against the empty application schema yet: Auth may initialize, but feature data operations and RPCs will fail until the schema and policies are deployed and verified.
