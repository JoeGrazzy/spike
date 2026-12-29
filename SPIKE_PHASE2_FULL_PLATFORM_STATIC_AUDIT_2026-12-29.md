# SPIKE Full-Platform Optimization — Phase 2 Static Audit
Date: 29 December 2026
Baseline: `SPIKE_OPTIMIZATION_PHASE1_BASELINE_2026-12-29.zip`

## Phase 2 outcome
The source-level inventory and regression baseline have been rechecked. The project currently passes all 201 automated tests, the messaging-page smoke test, and the project validator. This confirms source contracts and internal references, not browser performance or live-service behaviour.

## Platform inventory
- 30 HTML pages
- 80 CSS files
- 73 first-party JavaScript files (validator count)
- 201 automated tests passed; 0 failed
- Messaging-page smoke test passed
- Project validator passed

## Cross-page loading findings
A static HTML scan found parser-blocking external script tags (external scripts without `defer`, `async`, or module loading) on all 30 pages. Counts are not equivalent to independent network requests because some scripts intentionally establish globals used by later scripts. Do not add `defer` indiscriminately: changing execution order could break authentication, shared bootstrap, navigation, or page controllers.

Pages with the highest observed parser-blocking external-script counts:
- Feed: 10
- Profile: 11
- Notifications: 11
- User profile: 10
- Settings: 9
- Rooms: 8

Feed remains the most important startup reliability target because it combines authentication/bootstrap, composer, loader, data, social actions, navigation, and feature controllers. Its watchdog currently provides a non-blocking fallback when startup fails, but cannot identify every failure mode or repair a broken dependency.

## Responsive CSS findings
The stylesheet inventory contains many fixed-width declarations. Most are likely component dimensions or modal bounds and cannot be classified as defects from text inspection alone. The presence of media queries and viewport metadata does not prove absence of horizontal overflow at 320–390 CSS-pixel widths. A real browser layout pass is still required for Feed, Profile, Messages, Rooms, Discover, Wallet, Notifications, and Settings.

## Safe decisions
1. Preserve script execution order until dependency graphs and browser traces establish which scripts can be deferred.
2. Do not change Supabase authentication, RLS, storage permissions, or database schema as a performance shortcut.
3. Measure transfer size, cache behaviour, LCP, INP, CLS, long tasks, and request waterfalls on representative Android devices before removing or splitting assets.
4. Test the on-screen keyboard, viewport resize, safe-area insets, scroll locking, touch targets, dialogs, media picker, and offline/reconnect flows in an actual Android Chrome session.

## Phase 2 status
**Static source inventory: COMPLETE.**
**Automated regression baseline: PASS (201/201).**
**Runtime performance measurement: BLOCKED pending browser/device access.**
**Small-screen visual and interaction acceptance: OPEN.**
**Production deployment: NOT PERFORMED.**

## Required next phase
Build a dependency-aware loading map, then run browser-based measurements and narrow-viewport interaction checks. Only make loading-order changes where the browser trace and dependency map prove they are safe. Re-run all tests and validator after each targeted change.
