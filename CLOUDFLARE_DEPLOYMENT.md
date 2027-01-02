# SPIKE Cloudflare GitHub-connected deployment

Deploy this repository through the existing Cloudflare project connected to `JoeGrazzy/spike`.

## Cloudflare build settings

- Root directory: `/`
- Build command: None (leave blank)
- Deploy command: `npm run deploy` (runs project validation and fresh-project isolation checks before Wrangler).
- Do not deploy until the Cloudflare account, production environment, and required Worker secrets have been independently verified and the release is explicitly approved.
- Build output directory: leave empty / not applicable

## Repository layout

The repository root is the application root. `wrangler.jsonc` and `worker.js` are at `/`, and the static website assets are served from `.` as configured in `wrangler.jsonc`. Do not set the root directory to `SPIKE`, `spike_audit`, or a nested folder.

## Backend

Supabase remains the only application backend. Keep Supabase project configuration, migrations, Edge Functions, and secrets in Supabase. Do not add Firebase or Firebase Cloud Messaging.

## Deploy

Commit/push the project files to the connected `JoeGrazzy/spike` repository only after review. Cloudflare then uses the existing project Git integration and configured deploy command. The preflight does not verify dashboard secrets or authorize a production release. No separate Cloudflare project is required.

## Runtime binding and secret inventory

The current `worker.js` uses only the static-assets binding `ASSETS`. It does not read any Cloudflare Worker environment variables or secrets. Do not create unused Worker secrets merely because a local smoke-test script uses environment variables. If a future Worker feature needs a server-side credential, add an explicit binding contract, keep the value in Cloudflare's secret manager, and update the security review before release.

`js/spike-config.js` contains the approved Supabase project URL and a Supabase **publishable** key for browser use. These are intentionally public client configuration, not server secrets. Never put a Supabase secret/service-role key or owner access token in browser code, static assets, or `wrangler.jsonc`.

`scripts/admin-owner-session-smoke.mjs` is a separate, manually run verification utility. It expects `SPIKE_SUPABASE_URL`, `SPIKE_SUPABASE_ANON_KEY`, and `SPIKE_OWNER_ACCESS_TOKEN` in the operator's local environment. These are not consumed by the current Worker runtime. Keep the owner access token private and use a short-lived, MFA-authenticated session for the smoke test.

## Required control-plane review before release

- Confirm the Cloudflare account and Worker name are the intended production target.
- Confirm the Git-connected deployment project points to the intended repository and root directory.
- Confirm production and preview environments are separated and that no development credentials are bound to production.
- Confirm the Cloudflare dashboard contains no unused or stale secrets; if secrets are added in future, record only their names and presence/absence, never their values.
- Do not paste secret values into chat, logs, source files, or deployment reports.
