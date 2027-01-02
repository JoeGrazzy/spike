# SPIKE Cloudflare environment and secret audit

**Date:** 2 January 2027  
**Scope:** Repository-side verification only; no Cloudflare account or secret-manager access was available.

## Verified from the source package

- `wrangler.jsonc` identifies Worker `spike`, entrypoint `worker.js`, static asset directory `.`, and binding `ASSETS`.
- The current Worker reads only `env.ASSETS`; no Cloudflare environment variables or secrets are consumed by `worker.js`.
- The browser configuration targets the approved fresh Supabase project and uses a `sb_publishable_` key. No service-role/secret key or JWT credential appears in that browser config.
- Owner-session smoke-test variables (`SPIKE_SUPABASE_URL`, `SPIKE_SUPABASE_ANON_KEY`, `SPIKE_OWNER_ACCESS_TOKEN`) are used by the local smoke-test script, not by the Worker runtime.
- No `.env`, `.env.*`, `.dev.vars*`, PEM/key, or credentials JSON files were present in the inspected source tree. Ignore rules exclude local environment and Wrangler/Supabase state.
- The owner access token was not present in HTML, CSS, or browser JavaScript source files.

## Not verifiable from this runtime

- Cloudflare account identity and account-level permissions.
- Actual deployed Worker identity and current production deployment state.
- Git integration target, branch, root directory, and deploy command in the Cloudflare dashboard.
- Whether production and preview environments are separately configured.
- Secret-manager inventory and whether any unused/stale secrets exist.

No Cloudflare secrets were read, created, changed, or deleted. No deployment was performed.

## Release decision

**Repository-side configuration: PASS. Cloudflare control-plane review: NOT VERIFIED.**

The Worker currently has no runtime secret bindings to provision. Do not treat local owner-session smoke-test variables as Cloudflare Worker secrets. Before release, independently inspect the Cloudflare dashboard for account/project identity, Git integration, production/preview separation, and secret inventory.
