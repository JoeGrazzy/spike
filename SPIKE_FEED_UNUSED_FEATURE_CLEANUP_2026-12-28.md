# SPIKE Feed unused-feature cleanup — 2026-12-28

## Removed
- The unreachable `data-v2-panel="safety"` panel, including three permanently disabled content-classification toggles. Those classification toggles remain visibly unavailable in Settings, where the app already explains that the post schema does not support them.
- The duplicate, inaccessible Feed-only controls for Following-only and muted keywords. Their supported controls remain in Settings, and the feed query continues to apply those saved preferences.
- The unused Feed Ranking v3 experiment class/config block. It was only declared in `feed.html`, was not exported or invoked, and had no external references.
- The obsolete permanent feature-removal MutationObserver. It continuously scanned the entire document and removed broad story/composer selectors; the current composer is the dedicated `#spikeNativeComposer` surface and is not one of those selectors.
- The retired story stubs (`publishStory` / `openStory`).
- The non-functional Reels fullscreen shell and media long-press sheet. No JavaScript implementation or action handler existed for either. The actual Reels discovery panel remains.
- The adaptive-navigation probe for the removed long-press sheet and a retired Coffee-runtime placeholder comment.

## Preserved
- The active native post composer and publishing runtime.
- Feed filtering, Following-only and muted-keyword preference application.
- Explore, Moments, Trending, Reels discovery, Nearby, and Top Picks.
- Post actions, Share/Pass flows, reporting, profile sheets, image viewer, AI search, and notification controls.
- Existing settings controls and all prepared security/migration files. No migration was applied and no database changes were made.

## Validation
- Automated test suite: 70 tests passed (including 3 new Feed cleanup regression tests).
- `npm run check`: passed.
- Live authenticated browser testing was not performed in this environment.
