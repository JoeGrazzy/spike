# SPIKE Phase Two — messaging contract continuation

Date: 2027-01-02
Status: SOURCE CONTRACT REVIEWED; SQL DEPLOYMENT NOT APPROVED

## Completed in this pass

- Added `supabase/FRESH_MESSAGING_CONTRACT_V1.json` for direct/group conversations and live-room chat.
- Added the readable companion `supabase/FRESH_MESSAGING_CONTRACT.md`.
- Captured frontend-observed columns for conversations, memberships, messages, reactions, rooms, room memberships and room messages.
- Captured RPC argument names that are evidenced by frontend callers; return types and argument lists not proven by source remain explicitly unverified.
- Recorded membership, sender, block/privacy, private attachment, room lifecycle, RLS, grants, Realtime and Broadcast requirements.
- Added four focused regression tests in `scripts/fresh-messaging-contract.test.js`.

## Verification

- Focused messaging contract tests: 4 passed.
- Full `npm test`: 418 passed, 0 failed; Messages pages smoke test passed.
- `npm run check`: passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- `npm run supabase:readiness`: expected NO-GO. The directory has 29 active SQL files, 77 quarantined legacy placeholders and 6 historical source gaps; the complete fresh baseline is not deployable.
- Read-only remote catalog query: 0 matching messaging/room tables, 0 matching messaging RPCs, 0 matching policies and 0 relevant Realtime publication entries.

## Safety boundary

No migration was applied. No remote schema, Auth, Storage, Realtime or project settings were changed. This contract is source evidence, not a substitute for exact SQL types, constraints, complete RLS, grants, RPC bodies, private Storage policy definitions or Realtime authorization. The deployment gate remains blocked pending those reviews and a clean-install test.
