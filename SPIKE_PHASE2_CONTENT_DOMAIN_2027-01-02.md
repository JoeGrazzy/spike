# SPIKE Phase Two — content domain continuation

Date: 2027-01-02
Status: SOURCE CONTRACT REVIEWED; SQL DEPLOYMENT NOT APPROVED

## Completed in this pass

- Added `supabase/FRESH_CONTENT_DOMAIN_CONTRACT_V1.json` and its readable companion.
- Reconciled source-observed fields and operations for posts, comments, post likes, saved posts, post media and post locations.
- Recorded post visibility, author ownership, comment eligibility, private media, object namespace, location consent and coordinate integrity requirements.
- Documented observed delete-own-post RPC argument evidence without inventing its return type.
- Added four focused regression tests.

## Verification

- Focused content-domain tests: 4 passed.
- Full `npm test`: 422 passed, 0 failed; Messages pages smoke test passed.
- `npm run check`: passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- The fresh baseline remains blocked until typed schema, RLS, Storage authorization and clean-install validation are complete.

## Safety boundary

No migration was applied. No remote schema, Auth, Storage, Realtime or project settings were changed. The content contract is source evidence, not final DDL. Exact PostgreSQL types, full comment write paths, final visibility semantics, storage policy expressions, indexes, RLS and grants still require verification.
