# SPIKE Profile Upgrade — 2026-12-28

## Scope

Profile page structure, presentation, social-count accuracy, profile editing flow, and regression coverage. Existing Supabase schemas, data, RPC definitions, storage buckets, and production configuration were not changed.

## Changes

- Reworked the Profile content layout into a single vertical flow; removed the misleading two-column arrangement that mixed Presence, tabs, and panels.
- Replaced the Add statistic and capped mutual-friend count with Posts, Followers, and Following. Post counts use an exact count query; follower/following counts use the existing `get_spike_follow_counts` social helper.
- Added discoverable count privacy guidance while preserving the existing press-and-hold hide/reveal preference.
- Added Posts, Media, and About tabs. Posts render in the actual Profile page, including text-only posts, media previews, and existing post actions.
- Replaced the inaccurate Presence explanation with actual `presence_visible` / active-account status and an explicit public/private profile indicator linked to Settings.
- Added a final responsive Profile stylesheet for the cover, avatar, identity, actions, statistics, status strip, tabs, posts, and mobile layout.
- Consolidated profile editing around the profile runtime's loaded profile. Removed the second independent profile fetch and duplicate edit-action creation.
- Added username and website validation, normalized bare website hostnames to HTTPS, and added an in-app unsaved-changes warning.
- Profile updates are broadcast back to the runtime so identity and About details refresh without reloading the page.
- Added automated Profile regression tests.

## Preserved

- Existing Supabase integration and deployed RPC contracts.
- Existing avatar and cover image editing/cropping and upload flows.
- Existing QR, sharing, friends, blocked-member, rewards, wallet, and media-viewer features.
- Prepared Security Definer hardening migration remains present in the package but unapplied.
- DM security patch remains prepared but unapplied.

## Verification

- `npm test`: 63 tests passed, 0 failed.
- `npm run check`: passed; JavaScript syntax, HTML/CSS references, Worker configuration, and known migration baseline validated.
- Profile HTML checked for duplicate IDs.
- ZIP integrity checked after packaging.

## Not performed

- No Supabase migration or SQL patch was applied.
- No staging branch was created.
- No production database changes were made.
- No live authenticated browser session or production data mutation test was performed.
