# SPIKE fresh database baseline — requirements inventory

Status: **requirements extracted; deployable schema not yet approved**. This is a new baseline specification, not a recovered migration history. It was generated from current frontend call sites and is a static inventory; it does not infer column definitions, constraints, grants, or authorization rules.

Source scan: 109 JavaScript/HTML files.

## Data API table references

These names are observed in `.from(...)` calls after separating Storage API calls. Every table still needs its exact columns, keys, constraints, ownership model, RLS policy, and required indexes specified from feature behavior and trusted source contracts.

- `app_documents` — 1 call-site reference(s)
- `blocks` — 4 call-site reference(s)
- `comments` — 6 call-site reference(s)
- `conversation_members` — 8 call-site reference(s)
- `conversations` — 3 call-site reference(s)
- `follows` — 12 call-site reference(s)
- `message_reactions` — 5 call-site reference(s)
- `messages` — 13 call-site reference(s)
- `notifications` — 5 call-site reference(s)
- `post_likes` — 9 call-site reference(s)
- `post_locations` — 3 call-site reference(s)
- `post_media` — 6 call-site reference(s)
- `posts` — 13 call-site reference(s)
- `profiles` — 31 call-site reference(s)
- `reports` — 5 call-site reference(s)
- `room_invites` — 2 call-site reference(s)
- `room_members` — 5 call-site reference(s)
- `room_messages` — 1 call-site reference(s)
- `rooms` — 5 call-site reference(s)
- `saved_posts` — 8 call-site reference(s)
- `spike_muted_users` — 8 call-site reference(s)
- `spike_notification_preferences` — 3 call-site reference(s)
- `spike_push_subscriptions` — 3 call-site reference(s)
- `spike_verified_subscriptions` — 2 call-site reference(s)
- `wallet_accounts` — 3 call-site reference(s)
- `wallet_ledger` — 2 call-site reference(s)

## RPC references

Every RPC must be specified with argument and return types, auth requirements, ownership checks, transaction behavior, `search_path`, execution grants, and error contract. Do not expose privileged operations through public `SECURITY DEFINER` functions.

- `can_message_spike_user` — 1 call-site reference(s)
- `create_conversation` — 1 call-site reference(s)
- `delete_own_post` — 1 call-site reference(s)
- `dm_block_user` — 2 call-site reference(s)
- `dm_unblock_user` — 2 call-site reference(s)
- `get_friends_public` — 1 call-site reference(s)
- `get_public_profile_posts_v4` — 1 call-site reference(s)
- `get_public_profiles` — 6 call-site reference(s)
- `get_spike_follow_counts` — 1 call-site reference(s)
- `get_spike_follow_list` — 1 call-site reference(s)
- `get_spike_view_profile` — 1 call-site reference(s)
- `spike_accept_friend_request` — 1 call-site reference(s)
- `spike_admin_approve_purchase` — 1 call-site reference(s)
- `spike_admin_get_account_actions` — 1 call-site reference(s)
- `spike_admin_get_audit_centre` — 1 call-site reference(s)
- `spike_admin_get_enforcement_dashboard` — 1 call-site reference(s)
- `spike_admin_get_platform_overview` — 1 call-site reference(s)
- `spike_admin_get_report_review_events` — 1 call-site reference(s)
- `spike_admin_get_suspension_history` — 1 call-site reference(s)
- `spike_admin_get_user_activity` — 1 call-site reference(s)
- `spike_admin_get_user_timeline` — 2 call-site reference(s)
- `spike_admin_get_verification_actions` — 1 call-site reference(s)
- `spike_admin_get_verified_activity` — 1 call-site reference(s)
- `spike_admin_list_financial_requests` — 1 call-site reference(s)
- `spike_admin_list_purchase_orders` — 1 call-site reference(s)
- `spike_admin_list_verification_users` — 1 call-site reference(s)
- `spike_admin_phase14_overview` — 1 call-site reference(s)
- `spike_admin_reject_purchase` — 1 call-site reference(s)
- `spike_admin_request_account_deletion` — 1 call-site reference(s)
- `spike_admin_review_financial_request` — 1 call-site reference(s)
- `spike_admin_review_report` — 1 call-site reference(s)
- `spike_admin_set_account_status` — 1 call-site reference(s)
- `spike_admin_set_gifts_enabled` — 1 call-site reference(s)
- `spike_admin_set_user_verified` — 2 call-site reference(s)
- `spike_admin_upsert_gift` — 1 call-site reference(s)
- `spike_block_member` — 1 call-site reference(s)
- `spike_cancel_friend_request` — 1 call-site reference(s)
- `spike_decline_friend_request` — 1 call-site reference(s)
- `spike_discover_public_members` — 1 call-site reference(s)
- `spike_get_friend_recommendations` — 1 call-site reference(s)
- `spike_get_friends_presence` — 2 call-site reference(s)
- `spike_get_messaging_presence` — 2 call-site reference(s)
- `spike_get_room_gift_catalog` — 1 call-site reference(s)
- `spike_is_current_android_device` — 1 call-site reference(s)
- `spike_is_member_blocked` — 1 call-site reference(s)
- `spike_list_incoming_friend_requests` — 1 call-site reference(s)
- `spike_list_mutual_friends` — 1 call-site reference(s)
- `spike_list_outgoing_friend_requests` — 1 call-site reference(s)
- `spike_my_creator_earnings` — 2 call-site reference(s)
- `spike_nearby_posts` — 1 call-site reference(s)
- `spike_register_android_device` — 1 call-site reference(s)
- `spike_room_accept_invite` — 1 call-site reference(s)
- `spike_room_get_reactions` — 1 call-site reference(s)
- `spike_room_moderate_member` — 1 call-site reference(s)
- `spike_room_react_message` — 1 call-site reference(s)
- `spike_room_report` — 1 call-site reference(s)
- `spike_room_send_invites` — 1 call-site reference(s)
- `spike_room_send_message` — 1 call-site reference(s)
- `spike_room_send_reply` — 1 call-site reference(s)
- `spike_room_transfer_host` — 1 call-site reference(s)
- `spike_room_update_appearance` — 1 call-site reference(s)
- `spike_room_update_settings_v2` — 1 call-site reference(s)
- `spike_rooms_end` — 1 call-site reference(s)
- `spike_rooms_leave` — 1 call-site reference(s)
- `spike_rooms_start` — 1 call-site reference(s)
- `spike_send_friend_request` — 1 call-site reference(s)
- `spike_send_room_gift` — 1 call-site reference(s)
- `spike_submit_abuse_report` — 1 call-site reference(s)
- `spike_submit_identity_verification` — 1 call-site reference(s)
- `spike_submit_withdrawal_request` — 1 call-site reference(s)
- `spike_touch_activity` — 1 call-site reference(s)
- `spike_unblock_member` — 1 call-site reference(s)
- `spike_unfriend` — 1 call-site reference(s)
- `spike_user_get_request_status` — 1 call-site reference(s)

## Storage buckets

- `avatars` — 3 call-site reference(s)
- `chat-attachments` — 5 call-site reference(s)
- `identity-documents` — 3 call-site reference(s)
- `post-media` — 4 call-site reference(s)

## Required baseline sections

- Extensions and private schemas (only where required).
- Tables, enums, primary/foreign keys, unique/check constraints, and FK indexes.
- Triggers and audited business invariants.
- RLS enabled on every exposed application table, with per-operation policies based on verified ownership/role rules.
- Least-privilege table, sequence, and function grants.
- RPC signatures and ACLs, with fixed `search_path` and invoker security by default.
- Storage buckets, size/MIME restrictions, object path ownership, and policies.
- Realtime publication and private-channel authorization where required.
- Auth profile provisioning, admin identity source, MFA/AAL2 gates, and account deletion lifecycle.
- Clean-install assertions and negative cross-user authorization tests.

## Known non-negotiable safety rules

- Do not use user-editable `raw_user_meta_data` as an authorization source.
- Do not use `SECURITY DEFINER` to bypass RLS; isolate unavoidable privileged routines in a non-exposed schema and explicitly restrict EXECUTE.
- UPDATE policies require both `USING` and `WITH CHECK`, plus a matching SELECT policy.
- Storage upsert requires INSERT, SELECT, and UPDATE permissions.
- Browser code uses only the fresh project publishable key; service-role/secret keys remain server-side.
- Account erasure must stay fail-closed until a reviewed retention policy and tested executor are complete.

## Build gate

The active SQL files in `migrations/` are incremental changes, not a complete baseline. The no-op/retired history remains quarantined. No migration has been applied to the fresh project. A clean reconstructed baseline must be written in new versioned files, tested against disposable PostgreSQL/Supabase, and independently reviewed before remote deployment.
