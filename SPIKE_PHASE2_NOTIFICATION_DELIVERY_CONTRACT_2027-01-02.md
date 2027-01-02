# SPIKE Phase Two — Notifications, Preferences and Delivery Contract

Status: source-reconciled domain contract; not a deployable standalone baseline.

## Evidence reviewed

- `js/spike-notifications.js`: recipient-scoped inbox reads, read/unread mutations, deletion, realtime changes and preference-based display filtering.
- `js/spike-notification-badges.js`: recipient-scoped unread count.
- `js/spike-web-push.js`: cloud preference synchronization, browser subscription enrollment/removal and account-bound endpoint upsert.
- `js/spike-settings-controller.js`: ten notification preference switches.
- Existing active migrations for notification type alignment and Web Push subscriptions/preferences/dispatch.

## Contract decisions

1. `notifications.user_id` is the recipient. Every browser query and mutation must remain scoped to the authenticated recipient; RLS must independently enforce this.
2. Notification `created_at` is server-managed. Clients may update read state or delete their own notification rows only where explicitly allowed by policy.
3. Realtime must be recipient-scoped by RLS and publication configuration; a channel filter alone is not authorization.
4. Notification preference categories are likes, comments, mentions, follows, friend requests, messages, coins, purchases, announcements and system.
5. Cloud preferences are authoritative for push delivery; local storage is a UI fallback/cache and must not override cloud state during cloud hydration.
6. A browser push endpoint is globally unique and associated with one SPIKE account at a time. On account switch, the endpoint must not continue receiving the prior account's notifications.
7. Push private keys and webhook credentials remain server-side. The existing secret retrieval routine is service-role-only; the trigger dispatcher is not callable by browser roles.
8. Missing push provisioning must not roll back creation of an in-app notification. Delivery failure is distinct from notification persistence.

## Notification type constraint

The active migration currently allows: `follow_request`, `friend_request`, `follow_accepted`, `like`, `comment`, `mention`, `message`, `room_invite`, `wallet`, `system`, and `announcement`. This list is evidence from one migration, not proof that all producers have been inventoried. Do not tighten or replace it until every producer is reconciled.

## Outstanding evidence / deployment blockers

- Base DDL for `public.notifications` is absent from the active migration set inspected here.
- Notification producers and emitted type values need a complete inventory.
- `send-web-push` Edge Function source, runtime configuration and delivery/error behavior need independent verification.
- A clean-install migration sequence must create the notification base table before its additive migrations and trigger.

No remote schema, Auth, Storage, Realtime or Edge Function changes were made in this pass. The fresh database remains NO-GO for deployment.
