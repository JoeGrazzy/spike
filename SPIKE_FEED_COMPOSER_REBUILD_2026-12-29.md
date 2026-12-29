# SPIKE Feed Composer — Clean Architecture Rebuild

## Scope and implementation
This update replaces the previous compressed composer controller with four explicit layers and a dedicated stylesheet. It is a source rebuild of the composer UI and lifecycle, not a redesign of the Supabase schema or post data model.

### 1. Composer core — `js/spike-feed-composer-core.js`
- Owns supported MIME types, audience values, character/file limits, media classification, byte formatting and draft validation.
- Contains no DOM construction, event handlers, upload calls or database calls.

### 2. Media manager — `js/spike-feed-composer-media.js`
- Owns selected-file state, multi-selection, duplicate selection prevention, media previews, per-file removal and object-URL cleanup.
- Uses the same core validation rules as publish-time validation.
- Supports image, video and audio preview controls.

### 3. View layer — `js/spike-feed-composer-view.js`
- Owns semantic DOM construction for the composer, media picker and controls.
- Does not call Supabase or publish posts.
- Provides responsive layout hooks, labels and live status regions.

### 4. Lifecycle/controller — `js/spike-feed-composer.js`
- Owns mount idempotency, open/close, audience/location dependencies, media picker keyboard dismissal/focus handling, publish busy state, geolocation and feedback.
- Captures the draft and location intent before asynchronous work so the published payload cannot drift if controls change.
- Prevents duplicate submissions and disables draft controls during publishing.

### 5. Publishing service — `js/spike-post-publisher.js`
- Remains the single Supabase persistence owner.
- Preserves the existing post insert, private Storage upload, `post_media` persistence, optional location record and best-effort rollback path.
- Existing 6 MB per-file and 8-file limits remain because increasing them without confirming Storage and server-side policy limits would be unsafe.

### 6. Styling — `css/spike-feed-composer.css`
- Replaced with one dedicated responsive visual system for the composer, media cards and centered picker.
- Includes keyboard focus, reduced-motion support, mobile layouts and disabled/busy states.

## Integration and duplicate audit
- `feed.html` loads core, media, view and controller in dependency order before `spike-feed-supabase.js` boots.
- The feed data/runtime module does not construct or handle the composer.
- Only one composer view creates the audience selector and publish action.
- No database migration or staging branch was created.
- No production deployment was performed.

## Verification
- `npm test`: 96 tests passed, including updated composer architecture and regression tests plus messaging-page smoke tests.
- `npm run check`: passed; 68 JavaScript files, 28 HTML pages and 68 CSS files checked.
- `node --check` passed for the new core, media, view and controller modules.
- Live authenticated Supabase publishing, storage-policy behaviour and physical-device camera/gallery behaviour have not been claimed as verified.
