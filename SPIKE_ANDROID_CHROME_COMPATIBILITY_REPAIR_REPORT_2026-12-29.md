# SPIKE Android Chrome compatibility repair report

Date: 29 December 2026
Working baseline: `SPIKE_MOBILE_PROFILE_LOADER_FIX_2026-12-29.zip` (416 archive entries)

## Scope completed in this pass

- Recovered and integrity-checked the three prior SPIKE ZIP archives from the user's Library.
- Used the latest profile-loader archive as the working baseline.
- Ran the repository's project validator across 30 HTML pages, 80 CSS files and 73 first-party JavaScript files.
- Ran the existing automated regression suite and messaging-page smoke checks.
- Reviewed Feed startup ordering, the shared loader controller, Feed boot, and profile boot/loader handling.
- Added a Feed startup watchdog recovery path and a regression test.

## Confirmed Feed startup issue in the baseline

The Feed page has a 14-second watchdog. If the Feed boot script or a prerequisite fails before its `finally` block can call `SPIKE_HIDE_FEED_LOADER`, the watchdog changes the full-screen loader into an error state. That error state still occupies the entire viewport and can leave the rest of the page inaccessible. The baseline watchdog also did not identify failed local script or stylesheet resources.

This is a confirmed weakness in failure handling. It does not, by itself, prove which remote request or script failed on the user's physical handset.

## Changes made

- Added capture of failed local script and stylesheet resource loads.
- When Feed startup exceeds the watchdog threshold, the page now displays a compact inline error panel with a retry action.
- The watchdog releases the full-screen overlay so the rest of the page and navigation are not trapped behind it.
- The panel reports a failed asset filename when the browser exposes one; otherwise it gives a general startup/connection message.
- Added a regression test for the watchdog's non-blocking failure behaviour.
- Preserved existing authentication checks, Supabase access, and security guard code; no account or database policy was weakened.

## Automated verification

- `npm run check`: passed. Project validator reports 30 HTML pages, 80 CSS files and 73 JavaScript files checked; local references and Worker/migration consistency passed.
- `npm test`: passed, 201 tests, 0 failures; messaging-page smoke checks passed.
- ZIP archive integrity: checked after packaging; no corrupt entry reported.

## Not verified

- No physical Android handset or remote browser session was available in this pass. This release has not been proven on the user's small Android phone.
- No live Supabase credentials/session or production backend requests were exercised.
- No production deployment was performed.
- Other app surfaces have existing automated coverage and responsive styles, but a complete interactive device-by-device audit of every feature is not claimed.

## Recommended acceptance test on the target phone

1. Deploy this ZIP to the existing hosting pipeline.
2. Open the site in Chrome on the small Android phone and sign in.
3. Confirm the Feed appears normally. If a startup dependency fails, confirm the full-screen loader clears and the inline error panel identifies the failed asset when available.
4. Test profile, messages, rooms, notifications, settings and bottom navigation; test portrait mode and the on-screen keyboard.
5. Capture the exact inline error text and failed asset filename if Feed startup still fails. That evidence is required to isolate the remaining runtime or network cause.
