# SPIKE Hamburger Drawer Audit — 2026-12-29

## Audit results

| Item | Result | Reason / action |
|---|---|---|
| Header card / View profile | WORKING — kept | `profile.html` route exists; drawer now loads signed-in `profiles` identity and uses `SPIKE_IDENTITY` avatar rendering. |
| Search SPIKE | REMOVED | Duplicated the feed-header `#feedHeaderSearch`; header search remains the single entry point. |
| Friends | WORKING — kept | `friends.html` exists and contains the Friends surface. |
| Wallet | WORKING — kept | `wallet.html` and `js/spike-wallet-readonly.js` provide authenticated balance and ledger reads. |
| Saved | WORKING — kept, limited | Handler reads the authenticated user's `saved_posts` and matching `posts`; current drawer panel is a basic saved-post text list, not a full collection manager. |
| Settings | WORKING — kept | `settings.html` exists and has its own controller. |
| Safety Center | BROKEN — removed | Drawer handler tried to activate `[data-v2-panel="safety"]`, which is not present in the feed hub. Safety-related controls remain available from their existing pages/settings. |
| SPIKE Policy | WORKING — kept | `policy.html` is present and contains the canonical policy reference and search. |
| More tools / Theme | WORKING — kept | `theme.js` exposes `SPIKE_THEME.next()`; handler updates theme. |
| More tools / Close Friends | STUBBED — removed | Existing handler explicitly disabled the control because private-audience support was not configured. |
| More tools / Help Center | WORKING — kept | `help.html` exists and provides help topics and navigation. |
| Log Out | WORKING — kept | Opens confirmation; `spike-supabase-guard.js` performs authenticated local sign-out and routes to signed-out entry. |

## Changes

- Removed duplicate Search SPIKE from the drawer.
- Removed broken Safety Center drawer action.
- Removed disabled Close Friends and changed More tools subtitle to “Theme and Help”.
- Removed hidden Admin row from the user drawer.
- Replaced colored emoji/text symbols with consistent Font Awesome monochrome line icons using the existing feed icon library.
- Replaced hard-coded identity placeholders with signed-in user/profile data and avatar rendering.
- Added regression tests for drawer entries, identity loading, and icon consistency.

## Limitations

This is a source-level route/handler audit. It does not represent an end-to-end browser session against every production account or database row. Saved remains functional at the existing basic-list level; a richer Saved/Collections experience is a separate improvement. No live deployment was performed.
