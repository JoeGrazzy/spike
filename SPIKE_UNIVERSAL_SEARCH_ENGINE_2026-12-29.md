# SPIKE Universal Search Engine — 29 December 2026

## What changed

- Rebuilt the Feed header search as a dedicated `SPIKE Search` dialog instead of a shortcut that immediately closed and forwarded the query to Explore.
- Added All, People, Posts and Topics tabs, with inline results and an Explore hand-off for the existing full result surface.
- Added debounced search-as-you-type, explicit submit, input normalization and stale-response protection so an older request cannot overwrite a newer query.
- Search covers profile display names and usernames, plus published post text. Topic results are derived from hashtags found in the matching published posts; this is not a separate hashtag database/index.
- Added paged post results with a Load more action, profile links, safe text rendering, retry on query failure and a no-results state.
- Added up to six locally stored recent searches with a visible Clear action. The history stays in the browser's local storage and is not sent to Supabase.
- Added Escape/backdrop dismissal, focus restoration, keyboard focus containment, arrow-key tab navigation, accessible dialog/tab semantics, mobile safe-area sizing and reduced-motion support.
- Fixed the existing Explore search to use its normalized query consistently for post and profile matching.

## Security and data boundaries

- Search uses the existing Supabase client and normal authenticated queries; it does not introduce service-role credentials, privileged endpoints, schema changes or RLS changes.
- Post results are restricted to `status = published`. Supabase Row Level Security remains responsible for deciding which profile and post rows the current session may read.
- No live database migration or production deployment was performed.

## Verification

- `npm test`: 218 tests passed, 0 failed; messaging-page smoke tests passed.
- `npm run check`: passed; 75 JavaScript files, 30 HTML pages and 81 CSS files checked, plus local references, Worker configuration and migration-baseline consistency.
- JavaScript syntax checks passed for the new search controller and modified feed/menu controllers.

## Not claimed

These are source-level automated checks. Live Supabase behaviour, real production traffic, and physical Android/desktop browser interaction have not been exercised in this build environment. Search relevance is currently substring-based (not semantic/AI search), and topic discovery is based on hashtags present in matching posts.
