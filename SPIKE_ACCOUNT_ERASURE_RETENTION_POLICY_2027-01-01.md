# SPIKE account-erasure retention decisions — 1 January 2027

## Status and governing rule

This is the implementation policy for the account-erasure workstream. It is deliberately narrower than a blanket deletion or blanket retention rule. The Nigeria Data Protection Act 2023 requires purpose limitation, data minimisation and storage limitation (s.24), and recognises erasure and restriction rights (s.34). Where SPIKE is operated by a company subject to the Companies and Allied Matters Act 2020, accounting records required by s.374 must be preserved for six years from the date made (s.375(2)). The six-year period applies to required accounting records, not every item of user data.

A legal hold, open dispute, investigation, unpaid balance, chargeback or pending payout overrides routine destruction only for the minimum records needed for that matter. Holds must have an owner, reason, start date and review date; review at least every 90 days. No indefinite hold without a documented basis.

## Retention decisions by data class

| Data class / SPIKE records | Decision on erasure | Retained fields / safeguards | Release condition |
|---|---|---|---|
| Authentication credentials, identities, refresh sessions, MFA factors, device locks and push endpoints | Delete / revoke | No credential or session survives completion. Revoke refresh sessions before cleanup; Auth identity is deleted last. | Only after all database and Storage phases are verified. |
| Profile identity and account preferences | Erase or irreversibly de-identify | Remove email, phone, display name, biography, avatar references, location, preference payloads and other direct identifiers. A random erasure receipt reference may remain; it must not be reversible to the old user ID. | Immediately when no legal hold requires a specific field. |
| User-generated posts, comments, reactions, follows, saves, private messages and ephemeral activity | Delete target-owned personal content | Preserve other users' independently authored content. Do not cascade-delete shared conversations or rooms merely because the target was their creator. Remove target-authored messages/media and detach the target membership. | Shared resource ownership must be safely transferred or resource archived first. Unknown dependencies block. |
| Shared conversations and rooms | Reassign or archive; never silently destroy | Transfer ownership to a consenting, active successor with explicit owner approval, or archive the resource while preserving other participants' content. Clear target host/owner references. | A valid successor or an approved archive action is recorded. |
| Wallet ledger, coin purchase lots, purchase orders/events, verified subscriptions, creator earnings and gift settlement events | Retain accounting evidence; pseudonymise subject/actor references | Preserve transaction ID, amount, currency, transaction type, status, timestamps, provider/payment reference and minimum reconciliation fields. Replace direct account references with a fresh random erasure reference. Do not retain email, phone, name, payout credentials or free-text notes containing personal data unless required for a specific claim. | Six years from record creation where CAMA s.375 applies; longer only for a documented legal/tax/dispute hold. Then securely delete or irreversibly de-identify. |
| Withdrawal requests and payout details | Retain transaction evidence; redact payout PII | Preserve amount, currency, status, settlement/payment reference and timestamps. Remove bank account number, account name, phone and other payout destination details after payout/denial and reconciliation. A pending withdrawal blocks final erasure until resolved or cancelled. | Six-year accounting window where applicable; legal hold reviewed every 90 days. |
| Financial request events and purchase review events | Retain minimum audit evidence; pseudonymise actor | Preserve decision, request reference, timestamp and payment evidence. Null/de-identify actor identity; scrub free-text notes of personal data. | Six-year accounting window where applicable; then delete unless legal hold. |
| Moderation, reports, suspension and Admin audit history | Retain minimum evidence; pseudonymise actor and subject | Preserve action, category, decision, timestamp and necessary case evidence. Remove direct user identifiers and redact unnecessary personal details from reasons/notes. Keep access restricted to owner/MFA-protected review functions. | Internal default: 24 months after case closure; longer only for a documented legal claim, safety investigation or statutory requirement. |
| Identity verification documents | Delete document bytes; retain minimal outcome only | Delete the uploaded document and derived copies. Retain only verification outcome, decision timestamp and minimal audit reference. Never retain document images merely because the account once passed verification. | Pending verification or an active legal/regulatory hold blocks final erasure until resolved; hold must identify the lawful basis and review date. |
| Supabase Storage objects | Delete exact verified target-owned object keys | Enumerate by authoritative Storage ownership metadata and verified application references. Delete in bounded batches; treat already-missing objects as success; record each bucket/batch checkpoint. Unknown ownership or unindexed objects block rather than guess. | After references and retention holds are checked. Cloudinary is explicitly excluded from this workstream. |
| Deletion request and completion receipt | Keep privacy-safe receipt only | Keep request UUID, random erasure reference, requested/completed timestamps, outcome and non-identifying phase evidence. Clear actor/target Auth UUIDs and free-text notes after completion. Never recreate an FK to the erased identity. | Receipt retained for 24 months for operational proof, unless a documented claim requires longer. |

## Retry and failure rules

1. One immutable request UUID and one random erasure reference identify the workflow. A retry must resume the same job, never create a second deletion.
2. Every phase is checkpointed: `approved`, `sessions_revoked`, `storage_cleanup`, `database_anonymised`, `auth_deleted`, `receipt_finalised`.
3. Storage removals are idempotent: a confirmed missing object counts as removed; transient provider failures remain retryable. A batch is checkpointed only after all removals in that batch are confirmed.
4. The Auth identity is deleted only after the database transaction has removed every FK blocker and all Storage batches are confirmed. If Auth deletion fails, the job retains only the minimum service-only retry key and resumes without repeating destructive database work.
5. Any unknown FK, trigger, storage key, retention hold, pending payout, or shared-resource ownership conflict fails closed. No best-effort deletion and no success response.
6. Completion receipt must not contain the original user UUID, email, phone, IP address, document path, or free-text reason.
7. Owner access remains restricted to the configured owner identity, active profile and existing MFA/AAL2 guard. The target owner account is never eligible for erasure.

## Release blockers still requiring implementation evidence

- The live schema has both `public.profiles` and `auth.users` foreign keys with `RESTRICT` / `NO ACTION`; every affected column and trigger must be migrated consistently to the retention model above. This policy file does not itself change those constraints.
- Shared conversation and room ownership transitions need an explicit, tested successor/archive mechanism.
- The five Storage buckets need an authoritative ownership manifest and real object-removal tests. Cloudinary remains excluded.
- Disposable-account tests must prove retry after failure at each phase and verify retained accounting evidence plus absence of target identity.
- An authenticated owner-session browser/Admin smoke test requires a live owner JWT; it cannot be truthfully marked passed using static tests.

## Legal references

- Nigeria Data Protection Act 2023, ss.24 and 34: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Companies and Allied Matters Act 2020, ss.374–375: https://neiti.gov.ng/cms/wp-content/uploads/2023/01/Companies-and-Allied-Matters-Act-2020-CAMA-1.pdf

This is an engineering retention schedule, not a legal opinion. Counsel should confirm the entity's regulatory status, tax/payment-provider obligations and any applicable sector-specific periods before enabling production erasure.

## Live FK and trigger disposition matrix (read-only catalog reconciliation, 2027-01-01)

The following matrix supplements the policy with the live catalog constraints. It does not authorise execution. Any row marked **migration required** remains a hard blocker until its schema change is reviewed and proven on a disposable database.

### References to `auth.users` (44 live FKs)

| Live referencing relation / column | Live delete rule | Required disposition | Gate |
|---|---|---|---|
| `auth.identities.user_id`, `auth.sessions.user_id`, `auth.mfa_factors.user_id`, `auth.mfa_recovery_code_sets.user_id`, `auth.one_time_tokens.user_id`, `auth.oauth_authorizations.user_id`, `auth.oauth_consents.user_id`, `auth.webauthn_credentials.user_id`, `auth.webauthn_challenges.user_id` | CASCADE | Delete as part of final Auth identity removal; revoke sessions before data cleanup. | Final phase only |
| `auth.scim_users.user_id` | SET NULL | Allow Auth deletion to null the link; verify SCIM lifecycle and external provisioning semantics. | Verify SCIM use first |
| `private.spike_creator_earnings.creator_id` | NO ACTION | Retain accounting amounts/status/timestamps; migrate identity reference to random erasure reference. | Migration required |
| `private.spike_financial_request_events.actor_id` | NO ACTION | Retain decision/payment evidence; pseudonymise actor and redact free-text notes. | Migration required |
| `private.spike_gift_events.sender_id`, `recipient_id` | NO ACTION | Retain settlement evidence; pseudonymise sender/recipient references. Do not remove room/gift settlement evidence. | Migration required |
| `private.spike_identity_verification_requests.reviewed_by` | NO ACTION | Null or pseudonymise reviewer identity while retaining minimal decision evidence. | Migration required |
| `private.spike_identity_verification_requests.user_id` | RESTRICT | Resolve pending review; delete document bytes; retain only minimal outcome; migrate direct user FK to erasure reference. | Pending verification blocks; migration required |
| `private.spike_monetization_settings.updated_by` | NO ACTION | Preserve global settings; null or pseudonymise updater identity. | Migration required |
| `private.spike_report_review_events.actor_id` | RESTRICT | Retain case decision evidence; replace direct actor FK with pseudonymous actor reference. | Migration required |
| `private.spike_user_activity.user_id`, `private.spike_user_presence.user_id`, `private.spike_verified_activity_events.user_id` | CASCADE | Delete ephemeral/personal activity; ensure no trigger recreates identity-linked activity during cleanup. | Trigger gate required |
| `private.spike_withdrawal_requests.reviewed_by` | NO ACTION | Retain reviewer decision and payment evidence without direct Auth reference. | Migration required |
| `private.spike_withdrawal_requests.user_id` | RESTRICT | Retain accounting evidence, redact payout destination PII; pending payout blocks; migrate subject to erasure reference. | Pending payout blocks; migration required |
| `public.profiles.id` | CASCADE | Erase profile after dependent application data is resolved; Auth deletion cascades profile row. | Final DB phase |
| `public.profiles.suspension_issued_by` | NO ACTION | Preserve necessary moderation outcome; null/pseudonymise issuer. | Migration required |
| `public.spike_account_deletion_requests.actor_id`, `target_user_id`, `reviewed_by` | NO ACTION | Retain request UUID/status/timestamps and random erasure reference only; clear all Auth UUIDs and free-text PII before Auth deletion. | Migration required; no FK receipt |
| `public.spike_account_suspension_events.actor_id`, `target_user_id` | NO ACTION | Retain minimum case evidence and pseudonymise both actor and subject. | Migration required |
| `public.spike_admin_action_events.actor_id`, `target_user_id` | NO ACTION | Retain action/outcome/timestamp; replace direct actor/subject references with pseudonymous references and scrub reasons. | Migration required |
| `public.spike_admin_verification_events.actor_id`, `target_user_id` | NO ACTION | Retain verification decision/timestamp; pseudonymise actor and subject. | Migration required |
| `public.spike_user_moderation_controls.updated_by` | NO ACTION | Remove control row for target; pseudonymise or null updater on surviving rows. | Migration required |
| `public.spike_user_moderation_controls.user_id` | CASCADE | Delete target-specific moderation control after retaining any required case evidence elsewhere. | Trigger gate required |
| `public.spike_user_moderation_events.actor_id` | NO ACTION | Retain moderation evidence; pseudonymise actor. | Migration required |
| `public.spike_user_moderation_events.target_user_id` | CASCADE | Do not allow cascade to erase retained case evidence; move required evidence to a pseudonymous case record first. | Migration required |
| `public.post_locations.author_id`, `public.spike_android_device_lock.user_id`, `public.spike_muted_users.user_id`, `public.spike_muted_users.muted_user_id`, `public.spike_notification_preferences.user_id`, `public.spike_push_subscriptions.user_id` | CASCADE | Delete personal location, device binding, mute edges, preferences and push endpoints. | Trigger/RLS gate required |

### References to `public.profiles` (35 live FKs)

| Live referencing relation / column | Live delete rule | Required disposition | Gate |
|---|---|---|---|
| `public.blocks.blocker_id`, `public.blocks.blocked_id`; `public.follows.follower_id`, `public.follows.following_id` | CASCADE | Delete relationship edges. | Verify no required legal case dependency |
| `public.comments.author_id`, `public.posts.author_id`, `public.post_media.owner_id`, `public.post_likes.user_id`, `public.saved_posts.user_id` | CASCADE | Delete target-authored content/media and target-owned reactions/saves; preserve other users' content. | Verify Storage references before row deletion |
| `public.conversation_members.user_id` | CASCADE | Detach target membership only; do not delete conversation or other members. | Shared-content review required |
| `public.conversations.created_by` | RESTRICT | Transfer to an active consenting member or archive while preserving other participants; never delete solely due to creator. | Migration/reassignment required |
| `public.messages.sender_id`, `public.private_messages.sender_id`, `public.private_messages.recipient_id` | CASCADE | Delete target-authored/private user content under the approved privacy policy; preserve independent messages by other users. | Verify thread semantics and attachments |
| `public.notifications.user_id` | CASCADE | Delete target's inbox records. | Safe after dependent review |
| `public.notifications.actor_id` | SET NULL | Null actor identity on surviving notifications. | Verify |
| `public.referrals.referred_id` | CASCADE | Delete target-as-referred relationship only after settled reward evidence is preserved. | Financial review required |
| `public.referrals.referrer_id` | RESTRICT | Retain settled referral evidence; pseudonymise referrer reference. | Migration required |
| `public.reports.reporter_id` | RESTRICT | Retain report/case evidence; pseudonymise reporter identity. | Migration required |
| `public.reports.reviewed_by` | SET NULL | Null reviewer identity while retaining decision evidence. | Verify |
| `public.room_invites.inviter_id`, `public.room_invites.invitee_id`, `public.room_members.user_id`, `public.room_message_reactions.user_id`, `public.room_messages.sender_id` | CASCADE | Delete invitations/membership/reactions and target-authored room messages; preserve room and other members' content. | Shared room review required |
| `public.rooms.owner_id` | RESTRICT | Transfer to an active consenting member or archive the room; preserve messages and members. | Migration/reassignment required |
| `public.rooms.active_host_id` | SET NULL | Null active host, then transfer/close room according to explicit room state rules. | Verify |
| `public.spike_purchase_events.actor_id`, `public.spike_purchase_orders.user_id`, `public.spike_purchase_orders.reviewed_by`, `public.spike_verified_subscriptions.user_id`, `public.wallet_ledger.user_id`, `private.spike_coin_purchase_lots.user_id` | RESTRICT | Preserve required financial evidence and amounts; migrate direct profile FK to pseudonymous erasure reference. | Migration required; pending payment/benefit blocks |
| `public.wallet_accounts.user_id` | CASCADE | Remove live wallet/account balance container only after ledger reconciliation and required evidence has been preserved. | Financial phase required |

### Trigger disposition

The live catalog includes `spike_mfa_opt_in_guard` on many social, message, room, profile and wallet tables; `set_updated_at`; verified-activity logging triggers on profile/content/social/room/wallet-related records; notification dispatch triggers; moderation guards; room owner/capacity triggers; message edit tracking; the paid-coin-lot capture trigger; and `storage.protect_objects_delete`.

- Never disable triggers globally to make erasure pass.
- Treat `spike_mfa_opt_in_guard` and verified-activity logging as potential blockers on any row update; test their exact behavior under the intended server transaction and confirm they do not create new personal activity during erasure.
- Do not invoke notification or payment triggers as a side effect of anonymisation; updates must not synthesize new notifications, gifts, or ledger events.
- Preserve room capacity and owner handoff invariants when transferring or archiving rooms.
- Use the Supabase Storage API only. The live `storage.protect_objects_delete` trigger explicitly rejects direct SQL deletion from `storage.objects`.
- Any trigger not represented in the reviewed manifest blocks the job.

### Five Storage buckets

| Bucket | Object disposition | Minimum proof before deletion |
|---|---|---|
| `avatars` | Delete target's avatar/cover objects only. | `storage.objects.owner_id` matches target AND exact profile/application path reference matches. |
| `chat-attachments` | Delete only target-owned attachments; preserve other participants' attachments. | Storage owner plus exact message attachment path and sender/owner relationship. |
| `identity-documents` | Delete target's identity document bytes and derived copies after verification/hold resolution. | Storage owner plus exact private verification request path; pending review/hold blocks. |
| `post-media` | Delete target-owned media only after target-owned post/media row references are confirmed. | Storage owner plus exact `post_media.object_path` and target-owned post/media relation. |
| `room-media` | Delete target-owned media only after room ownership/member/shared-use review. | Storage owner plus exact room-media row/reference and no unresolved shared ownership. |

No Storage object may be selected by prefix alone. An unreferenced object, a row reference without matching Storage metadata, a missing owner field, an unknown bucket, or a path conflict blocks the entire relevant phase. The application does not yet have a complete authoritative object registry covering every object in all five buckets; therefore this matrix is a policy, not evidence that object deletion is ready.

### Current decision

This catalog matrix is sufficiently specific to explain intended handling, but it is **not yet an executable migration plan**. The five newer workflow migrations exist in live history but their original SQL source files are absent from this ZIP. Their exact DDL, policies and routine bodies must be recovered from the original source or reconstructed only after a reviewed schema diff. Do not repair migration history or apply a guessed migration. The live preflight still returns `safe_to_erase=false` and `permanent_erasure=false`.
