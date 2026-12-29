# SPIKE UI Consistency Refactor — 2026-12-29

## Scope
Refactored the existing vanilla JavaScript / HTML / CSS implementation. No React conversion, Supabase schema change, migration, or production deployment was performed.

## Changed files
- `js/spike-display-formatters.js` — shared enum-to-display-copy and notification icon mapping.
- `js/spike-social-actions.js` — compact post action row; Like/Liked state copy; action order Like, Comment, Share on the left and Save on the right.
- `css/spike-social-actions.css` — action row styling and compact mobile spacing.
- `js/spike-feed-composer-view.js` — one audience trigger and one accessible audience bottom sheet; location icon/chip.
- `js/spike-feed-composer.js` — audience sheet state, selection, focus restoration, location chip state; retains draft and publishing lifecycle.
- `css/spike-feed-composer.css` — non-resizable mobile textarea, audience sheet, and location chip styling.
- `js/spike-feed-supabase.js` — 🌐 / 👥 / 🔒 visibility pill icons.
- `feed.html` — monochrome outline header bell and five semantic navigation icons; shared display formatter and final consistency stylesheet.
- `js/spike-notifications.js` — formatted event labels/titles, differentiated notification icons, accurate loaded unread snapshot, neutral loading/error states, and list-matched realtime notification toast.
- `notifications.html` — formatted header bell, five-tab navigation, snapshot loading placeholders, notification toast host, shared consistency stylesheet and formatter.
- `css/spike-ui-consistency.css` — final shared header, dock, safe-area, compact action-row and toast rules.
- `rooms.html`, `messages.html`, `friends.html`, `room.html` — aligned the primary navigation destinations and icon meanings.
- `scripts/dialogs.test.js`, `scripts/feed-composer.test.js`, `scripts/spike-ui-consistency.test.js` — updated and added regression coverage.

## Event display mapping
- `message` → `Message` / 💬
- `follow_accepted` → `New follower` / 👤+
- `friend_request` → `Friend request` / 🤝
- `announcement` → `Announcement` / 🔔
- `system` → `System` / ⚙️
- `security` → `Security` / 🛡️
- `mention` → `Mention` / @
- `like` → `Like` / ♥
- `comment` → `Comment` / 💬

## Navigation mapping
- Home → house
- Discover → compass
- Rooms → users/group
- Messages → comments
- MeYou → user/profile

## Verification
- JavaScript syntax checks passed for the changed runtime files.
- `npm test`: 143 tests passed, 0 failed (including messages page smoke tests).
- `npm run check`: passed; static references, Worker configuration and migration baseline validated.
- No Supabase migration was applied and no production deployment was performed.
- Screenshots named 992259 etc. were not present as accessible attachments in this run; the refactor follows the user's written screenshot-by-screenshot requirements and inspected V10 source.
