> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE Web Push v2 setup

This source package adds opt-in standards-based Web Push to the existing SPIKE PWA. It keeps Supabase as the database/auth/backend and does not add Firebase.

## Already provisioned in the linked Supabase project

- `public.spike_push_subscriptions` with per-user RLS.
- `public.spike_notification_preferences` with per-user RLS.
- `pg_net` dispatch trigger on inserts into the existing `public.notifications` table.
- `send-web-push` Supabase Edge Function (JWT verification disabled only because it validates its own random Vault-held webhook token).

## One-time Vault setup still required

The Supabase tools available during this build did not permit writing secret values into Vault directly. Run the separate private SQL file `SPIKE_WEB_PUSH_VAULT_SETUP_PRIVATE.sql` once in the Supabase SQL Editor for project `[historical project reference redacted]`.

That file stores the project URL, publishable key, private webhook token, and VAPID key pair in Supabase Vault. It is intentionally separate from the source ZIP and must never be committed to a public repository or shared.

## Deploy the frontend

Deploy this source package to the existing Cloudflare Worker using the project's normal release process. The root `spike-push-sw.js` service worker is registered only when a signed-in user enables push in Settings → Notifications.

## User opt-in

On a supported browser, open SPIKE → Settings → Notifications and enable **Push notifications**. The browser permission prompt appears only after that user action. The device subscription is saved to Supabase under that signed-in user.

## Verification boundary

The source tests and Supabase schema/function checks pass. Real delivery still requires the Vault setup, deployment of this frontend package, and an opt-in test on a physical supported browser/device. Do not describe push delivery as live until a test notification has been received with SPIKE closed.
