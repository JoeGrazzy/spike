# SPIKE RPC argument evidence — frontend callsites only

Generated: 2027-01-02T10:05:30.276Z

This report groups literal argument-property names observed at frontend `supabase.rpc(...)` callsites. It does not establish PostgreSQL parameter types, defaults, overload resolution, return types, authorization, grants, side effects, or correctness. Dynamic/spread expressions may not be fully represented.

- Distinct RPC names: **74**
- Call sites: **86**
- Inventory/callsite name mismatches: **0**

## Per-RPC observed argument keys

### `can_message_spike_user`

- Call sites: 1
- Observed literal keys: `p_recipient`, `p_sender`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-messages.js | 158 | `{ p_sender: user.id, p_recipient: recipientId }` |

### `create_conversation`

- Call sites: 1
- Observed literal keys: `conversation_title`, `participant_ids`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-messages.js | 164 | `{ participant_ids: participantIds, conversation_title: title }` |

### `delete_own_post`

- Call sites: 1
- Observed literal keys: `p_post_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-profile-runtime.js | 112 | `{p_post_id:post.id}` |

### `dm_block_user`

- Call sites: 2
- Observed literal keys: `p_other_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-social-connections.js | 352 | `{ p_other_user_id: id }` |
| user-profile.html | 328 | `{p_other_user_id:state.uid}` |

### `dm_unblock_user`

- Call sites: 2
- Observed literal keys: `p_other_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-profile-runtime.js | 106 | `{p_other_user_id:person.id}` |
| js/spike-settings-restrictions.js | 54 | `{p_other_user_id:person.id}` |

### `get_friends_public`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_offset`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 35 | `{p_limit:100,p_offset:offset}` |

### `get_public_profile_posts_v4`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_owner`

| Source | Line | Argument expression |
|---|---:|---|
| user-profile.html | 231 | `{p_owner:state.uid,p_limit:30}` |

### `get_public_profiles`

- Call sites: 6
- Observed literal keys: `p_user_ids`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 246 | `{ p_user_ids: clean }` |
| js/spike-profile-runtime.js | 653 | `{p_user_ids:[state.user.id]}` |
| js/spike-room-bootstrap.js | 42 | `{p_user_ids:[row.owner_id,row.active_host_id||row.owner_id]}` |
| js/spike-room-chat.js | 19 | `{p_user_ids:missing}` |
| js/spike-room-features.js | 25 | `{p_user_ids:missing}` |
| js/spike-rooms-controller.js | 20 | `{p_user_ids:ids}` |

### `get_spike_follow_counts`

- Call sites: 1
- Observed literal keys: `p_owner`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 251 | `{ p_owner: ownerId }` |

### `get_spike_follow_list`

- Call sites: 1
- Observed literal keys: `p_kind`, `p_limit`, `p_offset`, `p_owner`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 257 | `{         p_owner: ownerId, p_kind: kind, p_limit: options.limit || 30, p_offset: options.offset || 0       }` |

### `get_spike_view_profile`

- Call sites: 1
- Observed literal keys: `p_owner`

| Source | Line | Argument expression |
|---|---:|---|
| user-profile.html | 202 | `{p_owner:state.uid}` |

### `spike_accept_friend_request`

- Call sites: 1
- Observed literal keys: `p_from_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 317 | `{ p_from_user_id: fromUserId }` |

### `spike_admin_approve_purchase`

- Call sites: 1
- Observed literal keys: `p_order_id`, `p_payment_reference`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 877 | `{ p_order_id: order.id, p_payment_reference: null }` |

### `spike_admin_get_account_actions`

- Call sites: 1
- Observed literal keys: `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 525 | `{p_user_id:user.id}` |

### `spike_admin_get_audit_centre`

- Call sites: 1
- Observed literal keys: `p_days`, `p_limit`, `p_search`, `p_source`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 163 | `{p_source:$('auditSource')?.value||'all',p_search:$('auditSearch')?.value?.trim()||'',p_days:Number($('auditDays')?.value||90),p_limit:250}` |

### `spike_admin_get_enforcement_dashboard`

- Call sites: 1
- Observed literal keys: `p_expiring_hours`, `p_limit`, `p_search`, `p_status`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 201 | `{p_status:$('enforcementStatusFilter')?.value||'all',p_search:$('enforcementSearch')?.value?.trim()||'',p_expiring_hours:Number($('enforcementWindow')?.value||72),p_limit:250}` |

### `spike_admin_get_platform_overview`

- Call sites: 1
- Observed literal keys: `p_today_end`, `p_today_start`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 284 | `{ p_today_start: todayStart, p_today_end: todayEnd }` |

### `spike_admin_get_report_review_events`

- Call sites: 1
- Observed literal keys: `p_report_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 801 | `{ p_report_id: reportId }` |

### `spike_admin_get_suspension_history`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 528 | `{p_user_id:user.id,p_limit:50}` |

### `spike_admin_get_user_activity`

- Call sites: 1
- Observed literal keys: `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 517 | `{p_user_id:user.id}` |

### `spike_admin_get_user_timeline`

- Call sites: 2
- Observed literal keys: `p_limit`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 527 | `{p_user_id:user.id,p_limit:150}` |
| js/spike-admin-controller.js | 534 | `{p_user_id:user.id,p_limit:150}` |

### `spike_admin_get_verification_actions`

- Call sites: 1
- Observed literal keys: `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 526 | `{p_user_id:user.id}` |

### `spike_admin_get_verified_activity`

- Call sites: 1
- Observed literal keys: `p_category`, `p_limit`, `p_search`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 554 | `{p_limit:150,p_search:escapeLike($('verifiedActivitySearch')?.value||''),p_category:$('verifiedActivityCategory')?.value||'all'}` |

### `spike_admin_list_financial_requests`

- Call sites: 1
- Observed literal keys: `p_kind`, `p_status`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 600 | `{p_kind:'all',p_status:filter}` |

### `spike_admin_list_purchase_orders`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 912 | `No argument expression captured` |

### `spike_admin_list_verification_users`

- Call sites: 1
- Observed literal keys: `p_filter`, `p_search`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 576 | `{p_filter:$('verifyFilter')?.value||'all',p_search:escapeLike($('verifySearch')?.value||'')}` |

### `spike_admin_phase14_overview`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 963 | `No argument expression captured` |

### `spike_admin_reject_purchase`

- Call sites: 1
- Observed literal keys: `p_order_id`, `p_reason`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 900 | `{ p_order_id: order.id, p_reason: reason.trim() }` |

### `spike_admin_request_account_deletion`

- Call sites: 1
- Observed literal keys: `p_reason`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 475 | `{p_user_id:user.id,p_reason:reason.trim()}` |

### `spike_admin_review_financial_request`

- Call sites: 1
- Observed literal keys: `p_admin_note`, `p_decision`, `p_kind`, `p_payment_reference`, `p_request_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 639 | `{p_kind:kind==='identity'?'identity':'withdrawal',p_request_id:id,p_decision:decision,p_admin_note:note||null,p_payment_reference:reference}` |

### `spike_admin_review_report`

- Call sites: 1
- Observed literal keys: `p_next_status`, `p_report_id`, `p_review_reason`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 828 | `{     p_report_id: reportId,     p_next_status: nextStatus,     p_review_reason: reviewReason   }` |

### `spike_admin_set_account_status`

- Call sites: 1
- Observed literal keys: `p_duration_hours`, `p_reason`, `p_status`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 447 | `{p_user_id:user.id,p_status:next,p_reason:reason.trim(),p_duration_hours:durationHours}` |

### `spike_admin_set_gifts_enabled`

- Call sites: 1
- Observed literal keys: `p_enabled`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 983 | `{p_enabled:enabled}` |

### `spike_admin_set_user_verified`

- Call sites: 2
- Observed literal keys: `p_reason`, `p_user_id`, `p_verified`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 429 | `{p_user_id:user.id,p_verified:!user.is_verified,p_reason:reason.trim()}` |
| js/spike-admin-controller.js | 592 | `{p_user_id:user.id,p_verified:!user.is_verified,p_reason:reason.trim()}` |

### `spike_admin_upsert_gift`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-admin-controller.js | 976 | `args` |

### `spike_block_member`

- Call sites: 1
- Observed literal keys: `p_target_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-friends-controller.js | 452 | `{ p_target_id: userId }` |

### `spike_cancel_friend_request`

- Call sites: 1
- Observed literal keys: `p_target_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 331 | `{ p_target_user_id: targetId }` |

### `spike_decline_friend_request`

- Call sites: 1
- Observed literal keys: `p_from_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 324 | `{ p_from_user_id: fromUserId }` |

### `spike_discover_public_members`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_offset`, `p_query`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-friends-controller.js | 176 | `{       p_query: state.discoverQuery || null,       p_limit: 40,       p_offset: start     }` |

### `spike_get_friend_recommendations`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_offset`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-friends-controller.js | 205 | `{       p_limit: 12,       p_offset: 0     }` |

### `spike_get_friends_presence`

- Call sites: 2
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-friends-controller.js | 137 | `No argument expression captured` |
| user-profile.html | 248 | `No argument expression captured` |

### `spike_get_messaging_presence`

- Call sites: 2
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-messages.js | 132 | `No argument expression captured` |
| js/spike-platform-bootstrap.js | 166 | `No argument expression captured` |

### `spike_get_room_gift_catalog`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 48 | `No argument expression captured` |

### `spike_is_current_android_device`

- Call sites: 1
- Observed literal keys: `p_device_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 109 | `{ p_device_id: getAndroidDeviceId() }` |

### `spike_is_member_blocked`

- Call sites: 1
- Observed literal keys: `p_target_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-profile-runtime.js | 208 | `{       p_target_user_id: userId     }` |

### `spike_list_incoming_friend_requests`

- Call sites: 1
- Observed literal keys: `p_limit`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 338 | `{ p_limit: limit }` |

### `spike_list_mutual_friends`

- Call sites: 1
- Observed literal keys: `p_limit`, `p_offset`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 369 | `{ p_limit: limit, p_offset: offset }` |

### `spike_list_outgoing_friend_requests`

- Call sites: 1
- Observed literal keys: `p_limit`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 344 | `{ p_limit: limit }` |

### `spike_my_creator_earnings`

- Call sites: 2
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-financial-requests.js | 16 | `No argument expression captured` |
| js/spike-wallet-readonly.js | 91 | `No argument expression captured` |

### `spike_nearby_posts`

- Call sites: 1
- Observed literal keys: `p_latitude`, `p_limit`, `p_longitude`, `p_radius_meters`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-feed-features.js | 266 | `{         p_latitude: state.nearbyLocation.latitude,         p_longitude: state.nearbyLocation.longitude,         p_radius_meters: 25000,         p_limit: 50       }` |

### `spike_register_android_device`

- Call sites: 1
- Observed literal keys: `p_device_id`, `p_user_agent`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 119 | `{         p_device_id: getAndroidDeviceId(), p_user_agent: navigator.userAgent || 'Android'       }` |

### `spike_room_accept_invite`

- Call sites: 1
- Observed literal keys: `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-bootstrap.js | 24 | `{p_room_id:roomId}` |

### `spike_room_get_reactions`

- Call sites: 1
- Observed literal keys: `p_message_ids`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-chat.js | 38 | `{p_message_ids:ids}` |

### `spike_room_moderate_member`

- Call sites: 1
- Observed literal keys: `p_action`, `p_room_id`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 96 | `{p_room_id:state.room.id,p_user_id:id,p_action:action}` |

### `spike_room_react_message`

- Call sites: 1
- Observed literal keys: `p_message_id`, `p_reaction`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-chat.js | 96 | `{p_message_id:message,p_reaction:reaction}` |

### `spike_room_report`

- Call sites: 1
- Observed literal keys: `p_details`, `p_reason`, `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 42 | `{p_room_id:state.room.id,p_reason:d.get('reason'),p_details:String(d.get('details')||'').trim()}` |

### `spike_room_send_invites`

- Call sites: 1
- Observed literal keys: `p_invitee_ids`, `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 37 | `{p_room_id:state.room.id,p_invitee_ids:ids}` |

### `spike_room_send_message`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-chat.js | 88 | `args` |

### `spike_room_send_reply`

- Call sites: 1
- Observed literal keys: `p_reply_to_message_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-chat.js | 88 | `{...args,p_reply_to_message_id:state.reply.id}` |

### `spike_room_transfer_host`

- Call sites: 1
- Observed literal keys: `p_room_id`, `p_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 96 | `{p_room_id:state.room.id,p_user_id:id}` |

### `spike_room_update_appearance`

- Call sites: 1
- Observed literal keys: `p_appearance`, `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 105 | `{p_room_id:state.room.id,p_appearance:appearance}` |

### `spike_room_update_settings_v2`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 40 | `args` |

### `spike_rooms_end`

- Call sites: 1
- Observed literal keys: `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 97 | `{p_room_id:state.room.id}` |

### `spike_rooms_leave`

- Call sites: 1
- Observed literal keys: `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 98 | `{p_room_id:state.room.id}` |

### `spike_rooms_start`

- Call sites: 1
- Observed literal keys: `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-bootstrap.js | 49 | `{p_room_id:roomId}` |

### `spike_send_friend_request`

- Call sites: 1
- Observed literal keys: `p_target_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 300 | `{ p_target_user_id: targetId }` |

### `spike_send_room_gift`

- Call sites: 1
- Observed literal keys: `p_gift_id`, `p_idempotency_key`, `p_recipient_id`, `p_room_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-room-features.js | 87 | `{p_room_id:state.room.id,p_recipient_id:recipientId,p_gift_id:giftId,p_idempotency_key:requestId}` |

### `spike_submit_abuse_report`

- Call sites: 1
- Observed literal keys: `p_category`, `p_details`, `p_source`, `p_source_id`, `p_subject_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-social-connections.js | 373 | `{         p_source: 'profile', p_source_id: String(id), p_subject_user_id: id,         p_category: 'other', p_details: reason.trim().slice(0, 500)       }` |

### `spike_submit_identity_verification`

- Call sites: 1
- Observed literal keys: `p_applicant_note`, `p_document_storage_path`, `p_document_type`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-financial-requests.js | 26 | `{p_document_type:$('identityDocumentType').value,p_document_storage_path:path,p_applicant_note:$('identityApplicantNote').value.trim()||null}` |

### `spike_submit_withdrawal_request`

- Call sites: 1
- Observed literal keys: `p_amount_ngn`, `p_payout_details`, `p_user_note`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-financial-requests.js | 32 | `{p_amount_ngn:available,p_payout_details:payout,p_user_note:$('withdrawUserNote').value.trim()||null}` |

### `spike_touch_activity`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 145 | `No argument expression captured` |

### `spike_unblock_member`

- Call sites: 1
- Observed literal keys: `p_target_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-friends-controller.js | 456 | `{ p_target_id: userId }` |

### `spike_unfriend`

- Call sites: 1
- Observed literal keys: `p_target_user_id`

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-platform-bootstrap.js | 353 | `{ p_target_user_id: targetId }` |

### `spike_user_get_request_status`

- Call sites: 1
- Observed literal keys: _No literal keys detected_

| Source | Line | Argument expression |
|---|---:|---|
| js/spike-financial-requests.js | 9 | `No argument expression captured` |

## Signature acceptance gate

For each RPC, the reviewed backend contract must independently define exact schema/name/parameter types/defaults, return type and nullability, execution mode, authorization predicates, grants (including PUBLIC revocation where required), search_path safety for privileged functions, data side effects, error behavior, and idempotency/concurrency semantics. Only then should frontend callers be typed or changed and integration-tested.
