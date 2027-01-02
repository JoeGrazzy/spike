> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE Web Push implementation report — 2026-12-29

## Implemented in source

- Added a device-level opt-in control to Settings → Notifications.
- Added a dedicated root-scope service worker for push display and notification-click routing.
- Added browser enrollment with the standards Push API and VAPID public key.
- Added per-user device subscription storage and per-user notification preference sync. Each browser endpoint is globally unique, preventing one browser subscription from being attached to multiple SPIKE accounts.
- Added Cloudflare Worker cache headers for the service worker script.
- Added a Supabase Edge Function using pinned `web-push@3.6.7` to encrypt and deliver Web Push payloads.
- Kept the existing in-app notification inbox, notification rows, Realtime events, and social/message triggers intact.
- Added automatic removal of expired push endpoints (HTTP 404/410).
- No Firebase SDK, Firebase project, or FCM token path was added.

## Applied to the linked Supabase project

Project: `[historical project reference redacted]`

- Applied migrations `spike_web_push_notifications_rebuild_v2` and `spike_push_subscription_single_account_v1`.
- Enabled `pg_net` and added one asynchronous `INSERT` dispatch trigger on `public.notifications`.
- Created `public.spike_push_subscriptions` with RLS, four owner-scoped policies, and a global unique endpoint constraint to prevent cross-account device notification leakage.
- Created `public.spike_notification_preferences` with RLS and one owner-scoped policy.
- Created `public.spike_web_push_get_secrets()`; execution is denied to `anon` and `authenticated`, and granted only to `service_role`.
- Deployed `send-web-push` Edge Function version 2 with custom webhook-token validation and JWT verification disabled at the gateway.

## Verification results

- Supabase migration recorded in production migration history.
- `pg_net` HTTP POST function available.
- Exactly one push dispatch trigger on `public.notifications`.
- `anon` and `authenticated` cannot execute the Vault secret reader; `service_role` can.
- `npm run check` passed.
- `npm test` passed: 182 tests, 0 failures; messages page smoke tests passed.
- JavaScript syntax checks passed for the push client, worker, settings controller and Cloudflare Worker.
- VAPID P-256 public/private key pair mathematically verified.

## Remaining activation steps

- Provision five generated configuration values in Supabase Vault using the separate confidential SQL file. The tool permission boundary prevented writing these secret values directly through the connected Supabase SQL tool; no secret values were inserted into a migration or source archive.
- Deploy this frontend source package to the existing Cloudflare Worker.
- On a supported physical browser/device, open Settings → Notifications and opt in.
- Send a real test notification while SPIKE is closed. Live device delivery has not yet been demonstrated.

The feature is therefore implemented and backend-wired, but not yet live for users until Vault provisioning, frontend deployment, and a physical-device delivery test are completed.
