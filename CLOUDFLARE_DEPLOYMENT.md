# SPIKE Cloudflare GitHub-connected deployment

Deploy this repository through the existing Cloudflare project connected to `JoeGrazzy/spike`.

## Cloudflare build settings

- Root directory: `/`
- Build command: None (leave blank)
- Deploy command: `npx wrangler deploy`
- Build output directory: leave empty / not applicable

## Repository layout

The repository root is the application root. `wrangler.jsonc` and `worker.js` are at `/`, and the static website assets are served from `.` as configured in `wrangler.jsonc`. Do not set the root directory to `SPIKE`, `spike_audit`, or a nested folder.

## Backend

Supabase remains the only application backend. Keep Supabase project configuration, migrations, Edge Functions, and secrets in Supabase. Do not add Firebase or Firebase Cloud Messaging.

## Deploy

Commit/push the project files to the connected `JoeGrazzy/spike` repository. Cloudflare then deploys using the existing project's Git integration and the deploy command above. No separate Cloudflare project is required.
