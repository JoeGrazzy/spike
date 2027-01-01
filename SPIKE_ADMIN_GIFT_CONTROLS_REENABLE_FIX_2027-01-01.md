# SPIKE Admin gifting controls re-enable fix — 2027-01-01

## Change
- The Gifts & Rewards control previously exposed only `Pause gifting`.
- Once gifting was paused, the control became disabled, leaving no way to re-enable gifting from the Admin Control Center.
- The control now reflects the server-confirmed `gifts_enabled` state and toggles between `Pause gifting` and `Enable gifting`.
- A change is reported as successful only after the protected RPC completes and a refreshed owner-only overview confirms the requested state.
- RPC errors, timeouts, invalid confirmations, or stale state remain visible as failures; the control is restored for retry.
- The existing `spike_admin_set_gifts_enabled` RPC is reused; no authorization policy or migration was changed.

## Verification
- `npm test`: 338 tests passed; Messages smoke tests passed.
- `npm run check`: passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- This is a source-only change. No live Supabase mutation or production deployment was performed.
