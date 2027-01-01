# SPIKE Dead-Feature Cleanup — 2027-01-01

## Baseline and scope
- Source: `SPIKE_SECURITY_HEADERS_VERIFIED_2027-01-01.zip`.
- Audited 30 HTML pages, 75 first-party JavaScript files and 82 CSS files.
- The project validator found no broken local references, duplicate IDs/includes, or unreferenced CSS. A cross-reference scan found no unreferenced JavaScript files.

## Removed
- Removed the obsolete Feed CSS rule targeting the already-deleted `data-v2-panel="safety"` panel. The active `forYou` panel rule remains.
- Removed the retired global CSS suppression block for legacy Stories and old Feed composer markup. The old markup and runtime hooks were already absent; the current Signal Studio composer and publishing runtime remain untouched. This avoids retaining permanent hide-rules for features that no longer exist.

## Preserved
- Active Signal Studio composer and post publishing.
- Feed discovery surfaces: Discover, Moments, Trending, Reels discovery, Nearby and Top Picks.
- Feed filters and Settings-backed Following-only and muted-keyword preferences.
- Messaging long-press actions (active message interactions, not the retired Feed media long-press shell).
- SP ID, QR/scanner, DM, Rooms, Wallet, Admin, authentication, security headers and backend migrations.

## Verification
- Project validator passed.
- Full Node regression suite passed before cleanup: 275 tests, 0 failures.
- Focused cleanup regression tests now assert obsolete CSS suppression does not return and active Feed surfaces remain.
- No database changes, migrations, production deployment, or destructive removal of backend objects.

## Caution
A static audit cannot establish whether a rarely used feature is unwanted by users. Features were removed only where the project already documented retirement and corresponding markup/runtime was absent. No page, JavaScript module, stylesheet, or database migration was deleted in this pass.
