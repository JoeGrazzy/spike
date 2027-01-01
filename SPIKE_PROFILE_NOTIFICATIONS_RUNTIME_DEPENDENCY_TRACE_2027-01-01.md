# SPIKE — Profile & Notifications Runtime Dependency Trace

**Date:** 1 January 2027  
**Source:** `SPIKE_FEED_STARTUP_RELIABILITY_2027-01-01.zip`  
**Method:** Static source inspection of HTML script order, runtime globals, module imports, event listeners and boot boundaries.  
**Change class:** Audit/documentation only. No runtime code, database, RLS, Worker or deployment configuration changed.

## Executive result

The Profile and Notifications pages already have clear feature owners. Their startup chains depend on the shared Supabase bootstrap and several ordered classic scripts. No evidence in this static audit justifies changing script order, adding `async`/`defer`, merging files or deleting assets.

The key maintenance risk is not proven duplication: it is the number of cross-file globals and event contracts that must be ready before each page's DOM-ready boot. Preserve the existing sequence until browser traces verify actual execution and failure behaviour.

## Profile — confirmed critical chain

```text
js/supabase.min.js
  └─ window.supabase SDK
      ↓
js/spike-platform-bootstrap.js
  ├─ creates shared Supabase client
  ├─ publishes SPIKE_SUPABASE / db / SPIKE_SUPABASE_READY
  ├─ publishes SPIKE.social helpers
  └─ publishes SPIKE_PRESENCE lifecycle service
      ↓
js/spike-cloudinary-storage.js
  └─ publishes SPIKE_CLOUDINARY upload service
      ↓
js/spike-media-routing.js
  └─ publishes SPIKE_MEDIA; consumes Cloudinary + shared DB
      ↓
js/spike-loader-core.js
  └─ publishes SpikeLoader
      ↓
js/spike-dialog.js
  └─ publishes SPIKEPremiumDialog / toast facilities
      ↓
js/spike-cover-framing.js
  └─ publishes SPIKE_COVER_FRAMING
      ↓
js/spike-cover-service.js
  └─ consumes COVER_FRAMING + CLOUDINARY + shared DB/auth
      ↓
js/spike-cover-studio.js
  └─ consumes COVER_FRAMING + COVER_SERVICE; publishes COVER_STUDIO
      ↓
js/spike-profile-runtime.js
  ├─ consumes shared DB, SPIKE.social, SpikeLoader, COVER_STUDIO
  ├─ boot() runs at DOMContentLoaded
  ├─ emits spike:profile-loaded / spike:profile-updated / media events
  └─ publishes SPIKE_PROFILE
      ↓
js/spike-profile-editor.js
  └─ listens for profile events; owns edit form save/cancel lifecycle
      ↓
js/spike-supabase-guard.js (ES module)
  └─ imports spike-supabase-client.js facade; facade captures early bootstrap client
```

### Profile dependency classifications

| Provider / resource | Classification | Consumer / reason |
|---|---|---|
| Supabase SDK + platform bootstrap | Required at startup | Shared DB, auth/session, social helpers and presence. |
| Cloudinary storage | Required for profile media features | Media routing and cover service upload path. Not needed for read-only profile text. |
| Media routing | Feature-required / shared | Profile avatar and media flows; also contains message attachment hooks, so do not remove based on Profile-only usage. |
| Loader core | Optional enhancement with fallback | Profile runtime has a direct loader fallback if registration is unavailable. |
| Dialog/toast service | Feature-required | Profile editor discard confirmation, post actions and user feedback. |
| Cover framing → cover service → cover studio | Required for cover editing/display integration | Explicit provider/consumer order; service persists image and frame, with rollback attempt on frame-save failure. |
| Profile runtime | Required page controller | Owns profile data, posts, media, lists and boot; publishes `SPIKE_PROFILE`. |
| Profile editor | Required editor feature | Subscribes to profile lifecycle events and owns edit form. Must be registered before runtime emits its initial loaded event. |
| QR generator / jsQR CDN utilities | Optional, lazy-loaded | Profile runtime loads these only when the relevant QR/scanner utility is requested. Their failure should not block base profile display. |
| Theme, navigation, header, adaptive/surface/future/select scripts | Shared UI / enhancement | Retain current ownership; no evidence here supports treating them as dead. |

### Profile ordering conclusions

1. Bootstrap must remain before every consumer that reads the shared client or social helpers.
2. Cloudinary storage precedes media routing and cover service; do not swap them.
3. Cover framing precedes cover service; cover service precedes Cover Studio; Cover Studio precedes Profile Runtime.
4. Profile Editor is loaded before DOMContentLoaded and listens for profile events. Moving its registration later risks missing the initial `spike:profile-loaded` event.
5. Profile Runtime currently registers a bounded loader retry that calls `boot()` again. Any retry changes must first prove boot cleanup/idempotency for channels, listeners and in-flight requests.
6. QR utilities are intentionally lazy-loaded; do not convert them into startup-critical dependencies.
7. The Supabase guard module imports a facade that captures the early classic bootstrap client. Do not defer or move bootstrap without browser-level proof.

## Notifications — confirmed critical chain

```text
js/supabase.min.js
  ↓
js/spike-platform-bootstrap.js
  └─ shared DB/auth + presence lifecycle
      ↓
js/spike-theme-bootstrap.js / navigation / notification sound
  └─ sound helper publishes SPIKENotificationSound (gesture-unlocked, optional)
      ↓
js/spike-dialog.js
  └─ publishes confirmation/toast facilities
      ↓
js/spike-loader-core.js
  └─ publishes SpikeLoader (loader fallback exists)
      ↓
js/spike-display-formatters.js
  └─ publishes SPIKE_DISPLAY (labels, titles, semantic icons)
      ↓
js/spike-notifications.js
  ├─ captures optional display/sound helpers at evaluation
  ├─ boot() at DOMContentLoaded (or immediately if already ready)
  ├─ verifies current user before querying notifications
  ├─ owns filters, read state, delete confirmation, realtime channel
  └─ handles online/pageshow/visibility refresh and real pagehide cleanup
      ↓
js/spike-supabase-guard.js (ES module)
  └─ imports the early bootstrap client facade
```

### Notifications dependency classifications

| Provider / resource | Classification | Consumer / reason |
|---|---|---|
| Supabase SDK + platform bootstrap | Required at startup | Authenticated notification query/update/delete and realtime subscription. |
| Dialog service | Feature-required | Destructive notification deletion calls its confirmation API. |
| Loader core | Optional enhancement with fallback | Page can hide the loader directly if registration is unavailable. |
| Display formatters | Optional enhancement | Notifications has safe fallback labels/titles/icons if formatter global is absent. |
| Notification sound | Optional enhancement | Playback uses optional chaining and is gesture-unlocked; sound failure must not block inbox. |
| Notifications controller | Required page controller | Owns notification state, rendering, filters, actions and realtime lifecycle. |
| Supabase guard module | Shared security/interaction layer | Must retain the existing early bootstrap facade contract. |

### Notifications ordering conclusions

1. Supabase SDK and platform bootstrap must remain first.
2. Dialog, loader, display formatter and sound helpers are loaded before the Notifications controller; preserve that order.
3. `SPIKE_DISPLAY` and `SPIKENotificationSound` are captured when the controller script evaluates. Moving providers after it would silently select fallback/no-sound behaviour for that page lifetime.
4. Notifications boot is DOMContentLoaded-gated, with a safe immediate path if parsing has already completed.
5. The page already has bounded auth lookup, a visible reload recovery action, realtime reconnect refresh, online/pageshow/visibility refresh, and channel cleanup on non-BFCache pagehide.
6. Reconnect and retry improvements must guard against duplicate loads/subscriptions and must not duplicate destructive actions.

## Cross-page findings relevant to the next phase

- Messages consumes the same platform-provided `SPIKE_PRESENCE`, `SPIKE_SUPABASE` and dialog facilities. Its existing single messaging controller should remain the sole owner.
- Friends consumes platform social RPC wrappers, shared presence, and dialog confirmation. It waits a bounded period for `SPIKE_SUPABASE_READY`; do not replace that wait with a second bootstrap.
- The platform bootstrap itself owns shared auth, presence, heartbeat and Android device lifecycle. Feature pages should consume these services rather than create parallel copies.
- `spike-media-routing.js` is shared by profile and messaging attachment flows; profile-only searches are insufficient to judge its reachability.

## Unresolved / browser verification required

- Actual browser execution order and timing across blocking classic scripts, DOMContentLoaded listeners and the ES module guard.
- Whether Profile boot retry is safe after partial initialization, including realtime channel cleanup and event listener duplication.
- Network/CDN failure behaviour for Cloudinary and lazy QR utilities on low-end Android Chrome.
- Live Supabase auth, RLS, storage signed-URL behaviour and notification realtime subscription status.
- Real-device keyboard, image decode, upload, BFCache and reconnect behaviour.

## Safe next steps

1. Capture Android Chrome and desktop traces for Profile and Notifications without changing script attributes.
2. Instrument boot milestones with non-sensitive timing/status only; never log tokens, profile contents or private notification data.
3. Test blocked/slow SDK, bootstrap failure, CDN failure, signed-out session, timeout, realtime reconnect, BFCache return and partial Profile retry.
4. Add regression tests for any confirmed failure before changing runtime code.
5. Trace Messages and Friends next, then reconcile all critical pages into one concise dependency/ownership index.

**Decision:** preserve current source order and feature ownership. This trace is evidence for safer future work, not authorization to reorder, merge or remove resources.

## Verification of this audit package

- `npm test`: **291 passed, 0 failed**; messaging-page smoke tests passed.
- `npm run check`: **passed**; 78 JavaScript files, 30 HTML pages and 84 CSS files validated, including local references, Worker configuration and the checked-in migration manifest.
- ZIP integrity: **passed**; the packaged project contains 497 entries including this report.
- Scope note: these are local source/test checks. They do not establish live browser/device, production Supabase, or deployment status.
