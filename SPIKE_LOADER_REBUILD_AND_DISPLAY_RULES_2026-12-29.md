# SPIKE Loader Rebuild — 29 December 2026

## What changed
- Rebuilt the shared loader presentation as the SPIKE Signal Loader: layered orbit mark, glass-like panel, restrained violet/cyan/pink signal palette, progress beam, stage label, mobile-safe sizing and reduced-motion support.
- Rebuilt `SpikeLoader` as a single lifecycle owner (v2) with idempotent registration, scoped operation tokens, update/show/hide/fail/dispose methods, minimum display timing, stall messaging, retry handling and page-exit cleanup.
- Reworked the pre-entry launch screen to use the same signal visual language and clearer session/MFA/recovery states. It remains independent of `index.html`.
- Connected Feed, own Profile, public Profile and Notifications to the shared lifecycle controller.
- Moved the own-profile loader release until the initial profile, counts and post/media work has settled.
- Added retry and stall feedback to profile and notification boot states.
- Removed external Google Fonts from the pre-entry launcher so the session check does not wait on a third-party font request.

## Display rules
| Context | Full-screen loader? | Show | Hide |
| --- | --- | --- | --- |
| Root launch `/` | Yes, dedicated launch document | Immediately before any sign-in page request | After session check routes to Feed, MFA, login, or password recovery |
| Feed | Yes, once per page boot | While the first authenticated Feed startup is initializing | When initial Feed startup reports ready; watchdog remains as a fail-safe |
| Own Profile | Yes, once per page boot | While account/profile identity and initial profile content are fetched | After profile identity and initial counts/posts/media settle; error stays visible with retry |
| Public Profile | Yes, once per page boot | While visibility, relationship and initial public profile data are fetched | After initial render; failures remain visible with retry |
| Notifications | Yes, once per page boot | While session and first notification batch are checked | After first notification load or a visible error fallback |
| Other pages and routine actions | No global full-screen overlay by default | Use local skeletons, button busy states or inline progress only when needed | When that specific operation completes |

## Non-goals / safety
- No database migration or schema change.
- No auth/session policy change; existing MFA and recovery routing remain in place.
- No full-screen loader should reappear for ordinary refreshes, likes, comments, message sends, notification read-state changes or other small actions.
- The launch route still does not request `index.html` for a returning user.

## Verification
- `npm test` — 118 tests passed, including four loader-orchestration regression tests; message-page smoke tests passed.
- `npm run check` — passed: 70 JavaScript files, 30 HTML pages and 70 CSS files checked.
- This is a source package; no Cloudflare production deployment or live Supabase/browser session test is claimed.
