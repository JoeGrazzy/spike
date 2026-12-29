# SPIKE Global Feedback System — Audit and Release Notes

Date: 2026-12-29

## Objective

Make success, warning, error and informational feedback use one SPIKE-branded, animated surface at the exact centre of the viewport across every SPIKE page. Keep confirmations and destructive-action prompts in the same centred in-app dialog system. Avoid button-anchored, bottom-corner and competing page-specific toast systems.

## Platform-wide changes

- Upgraded `js/spike-dialog.js` to feedback engine v7.
- Loaded the shared engine exactly once on all 28 HTML pages, including entry, compatibility redirects and the 404 page. Updated cache-busting query strings.
- Forced the notification host to cover the full viewport (`inset: 0 !important`) and removed conflicting safe-area bottom offsets. Equal overlay padding keeps the notification geometrically centred on mobile and desktop.
- Kept the existing one-at-a-time queue, duplicate suppression, accessible live regions, dismiss control, pause-on-hover/focus, reduced-motion support and type-specific display durations.
- Kept confirmations, prompts and alerts in the centred SPIKE dialog surface.
- Added one global uncaught-error and unhandled-rejection handler in the shared engine. Existing network guards can mark a rejection handled before the global fallback reports it, preventing duplicate network warnings.
- Removed the older inline notification CSS and fallback toast implementations from `profile.html` and `friends.html`.
- Routed legacy notification surfaces on Notifications, Followers/Following, public profiles and the header theme action through the shared engine.
- Removed unused page-local toast containers where their handlers now use the shared engine.

## Action feedback coverage

- Feed post publishing: success only after the post publish operation succeeds; errors are central. If the feed refresh fails after publishing, SPIKE reports that distinction instead of falsely claiming the post failed.
- Comments: posted/failed outcomes use central feedback; refresh failure after a successful insert is reported separately.
- Post likes/reactions and saved-post actions: success and failure use central feedback.
- Profile post reactions, profile editing, avatar upload/crop, cover upload/framing and profile actions use the shared engine.
- Direct-message success/error notices, including message reactions, now use the central feedback surface.
- Room chat message send and reactions use central feedback; room connection state remains in its dedicated status label.
- Notifications, social connections, media routing, network state and global runtime errors use the shared engine.

## Intentional contextual UI

- Field-level validation stays beside the field that needs correction so users can identify the exact input.
- Upload progress, loading states, persistent connection indicators and page-specific data/status panels remain contextual; they are not duplicate completion popups.
- The incoming direct-message preview (`msg-toast`) remains a distinct actionable message preview, not a success/error notification.

## Validation

- `npm test`: 97 passed, 0 failed; messaging page smoke tests passed.
- `npm run check`: passed; validates 61 JavaScript files, 28 HTML pages, 65 CSS files, local references, Worker configuration and known migration baseline.
- No database migration was added or applied.
- No production deployment was performed.
- Browser/device visual testing and live authenticated action testing remain outstanding.
