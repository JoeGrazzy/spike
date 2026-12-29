# SPIKE Muted & Blocked Accounts — Settings integration

Implemented in the existing `settings.html` Privacy & Access category.

## User-facing changes
- Added a Muted & Blocked Accounts manager inside the existing Privacy panel.
- Added separate Muted and Blocked tabs with live account counts.
- Added search by display name or username.
- Account rows link to the member's SPIKE profile and show the existing avatar when available.
- Unmute deletes only the signed-in user's row from `spike_muted_users` and clears the matching device preference.
- Unblock uses the existing `dm_unblock_user` RPC and requires the shared SPIKE confirmation dialog.
- Empty, loading, retry/error, and success feedback states are included.
- Existing settings categories, privacy controls, save flow, and profile restriction manager remain intact.

## Files changed
- `settings.html`
- `css/spike-settings-restrictions.css` (new)
- `js/spike-settings-restrictions.js` (new)
- `scripts/spike-ui-consistency.test.js`

## Verification
- `npm test`: 154 passed, 0 failed; messaging smoke tests passed.
- `npm run check`: project validation passed (72 JavaScript files, 30 HTML pages, 78 CSS files).
- JavaScript syntax check passed.

The frontend feature is included in this project bundle. It has not been deployed to the live website, and live signed-in account actions were not exercised as part of this local verification.
