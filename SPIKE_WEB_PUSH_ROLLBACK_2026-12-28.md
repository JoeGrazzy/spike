# SPIKE Web Push rollback — 2026-12-28

The project-side Web Push feature has been removed from this source package.

Removed:
- Settings controls and controller logic for browser push enrollment and device preferences.
- Browser Push API client and VAPID public-key configuration.
- Root push service worker and push-specific tests.
- Supabase Web Push Edge Function source and its function configuration.
- Prepared Web Push SQL, setup instructions, and implementation/readiness notes.

Preserved:
- Existing in-app notification inbox, realtime updates, notification preferences, and message notification sound.
- The PWA manifest and its app-install metadata/icons; these are not push delivery code.
- The Cloudflare Worker static-asset entrypoint and all unrelated Supabase migrations.

Production rollback was performed separately. The push subscription table, dispatch trigger/function, and `pg_net` extension were removed; existing MFA protection was retained. The deployed `send-web-push` function could not be deleted with the available management interface, so it was replaced with a disabled HTTP 410 response and JWT verification enabled. No push delivery secrets were configured.

This package therefore contains no client-side Web Push implementation. Static tests validate the source package; they do not constitute a live authenticated browser/device test.
