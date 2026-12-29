# SPIKE Admin Centre — Audit Export Upgrade

Date: 2026-12-29
Baseline: `SPIKE_UNIVERSAL_SEARCH_ENGINE_2026-12-29.zip`

## Delivered

- Added an explicit CSV export action to Security & Audit.
- Export remains disabled until the owner-protected audit RPC has returned valid event data.
- Export includes only the currently loaded event rows (maximum 250 per request); it does not imply a complete or unlimited audit history.
- Export columns mirror the event details already displayed: timestamp, source, action, actor, affected account, SP ID, state transition and reason/context.
- CSV quoting escapes embedded double quotes; spreadsheet formula prefixes are neutralized to prevent formula injection.
- Download uses a temporary object URL and revokes it after use.
- No database schema, RPC permissions, owner guards or production data were changed.

## Verification

- `npm test`: 222 tests passed, 0 failed; messaging page smoke test passed.
- `npm run check`: passed; 75 JavaScript files, 30 HTML pages and 81 CSS files checked, including local references, Worker configuration and migration consistency.
- ZIP archive integrity checked after packaging.

## Verification boundary

These are source-level automated checks. They do not prove live Supabase RPC execution, database policy behavior in the deployed environment, real payment settlement, or physical Android browser rendering. No deployment or live database mutation was performed.
