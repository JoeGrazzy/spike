# SPIKE UI/UX and Frontend Audit Refactor — 2026-12-29

## Completed

### Feed / header / navigation
- Retained the existing feed header spacing and safe-area padding layer, the centered owner/viewer post overflow dialog, and the five-item bottom navigation.
- Verified `MeYou` is the fifth item in `feed.html` and `notifications.html`; the feed retains its five distinct Home, Discover, Rooms, Messages, and MeYou icons.
- Preserved the existing `⋯` trigger and post action handlers, including Edit, Change audience, Copy, Delete, Save, Hide, Mute, Block, and Report.
- Existing feed footer and scroll container retain bottom clearance for the floating navigation and device safe area.

### Composer / AudienceSheet
- Kept one visible audience trigger and one audience bottom sheet.
- Explicitly marked the hidden audience state select `data-native-select` and `data-spike-surface-skip`, preventing both global select enhancers from creating competing dialogs.
- Added shared audience mapping for `public`, `followers`, `only_me`, and `private`.
- Audience sheet title is `Post audience`, with a drag handle, close button, human descriptions, and one selected check indicator.
- Textarea has no `autofocus`/`autoFocus` and is never focused on composer mount. Existing focus calls are limited to deliberate dialog/button focus management.
- Preserved Add media, Add location, local drafts, character count, and existing publish flow.

### Notifications
- Shared event label/icon formatter is used by both notification list cards and toast cards.
- Snapshot counters now count loaded inbox notifications by category; unread total remains separate in the status strip.
- Snapshot remains in loading state until the initial request completes and resets to placeholders on load failure.
- Added safe-area-aware notifications header styling to prevent the SPIKE wordmark from clipping.
- `message`, `follow_accepted`, and `friend_request` map to Message, New follower, and Friend request; their icons are 💬, 👤+, and 🤝. System and announcements use 🔔.

## Shared mappings

- Audiences: public → 🌐 Public / Anyone on Spike; followers → 👥 Followers / People who follow you; only_me/private → 🔒 Only me / Only visible to you.
- Notification types: message → 💬 Message; follow_accepted → 👤+ New follower; friend_request → 🤝 Friend request; announcement/system → 🔔.

## Files changed
- `js/spike-display-formatters.js`
- `js/spike-feed-composer-view.js`
- `js/spike-feed-composer.js`
- `js/spike-notifications.js`
- `notifications.html`
- `css/spike-feed-composer.css`
- `css/spike-notifications-header-fix.css`
- `scripts/spike-ui-consistency.test.js`

## Verification
- JavaScript syntax checks passed for the changed runtime files.
- `npm test`: 153 tests passed, 0 failed.
- Messaging page smoke tests passed.
- This is a project-file update; it has not been deployed to the live SPIKE site.
