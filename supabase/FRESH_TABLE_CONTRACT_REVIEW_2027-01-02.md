# SPIKE table contract review — source-backed inventory

Generated: 2027-01-02T10:05:30.093Z

## Scope and safety

This is a source-backed review index, not deployable SQL. It consolidates frontend-selected/filter/order columns, source locations, table-level RLS intent, and the current fresh-baseline contract status. Frontend call sites do not establish PostgreSQL types, nullability, defaults, primary keys, foreign keys, check constraints, indexes, grants, or trigger behavior. Those fields remain explicitly unresolved until authoritative schema and feature contracts are reviewed.

- Frontend table references: **26**
- Distinct frontend column references: **169**
- Table definitions currently present in active migrations: **6**
- RPC call names: **74**

## Per-table contracts

### `app_documents`

- Frontend references: 1
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | user-profile.html:192 |
| `data` | UNRESOLVED / UNRESOLVED / UNRESOLVED | user-profile.html:192 |
| `path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | user-profile.html:192 |

### `blocks`

- Frontend references: 4
- RLS intent: Only blocker manages own block edges; blocked relationship must affect reads and actions.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `blocked_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-friends-controller.js:146<br>js/spike-profile-runtime.js:102<br>js/spike-settings-restrictions.js:44 |
| `blocker_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-friends-controller.js:147<br>js/spike-profile-runtime.js:102<br>js/spike-settings-restrictions.js:44 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-friends-controller.js:146<br>js/spike-friends-controller.js:147 |
| `muted_user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:102<br>js/spike-settings-restrictions.js:44 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:102<br>js/spike-settings-restrictions.js:44 |

### `comments`

- Frontend references: 6
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `author_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-social-actions.js:19 |
| `body` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-social-actions.js:19 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-social-actions.js:19<br>js/spike-social-actions.js:19 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-social-actions.js:10<br>js/spike-social-actions.js:19<br>js/spike-social-actions.js:24 |
| `post_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:146<br>js/spike-feed-features.js:146<br>js/spike-social-actions.js:10<br>js/spike-social-actions.js:19 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:146<br>js/spike-social-actions.js:10<br>js/spike-social-actions.js:19 |

### `conversation_members`

- Frontend references: 8
- RLS intent: Read only within same conversation; clients must not self-add arbitrary participants.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `conversation_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:220<br>js/spike-messages.js:229<br>js/spike-messages.js:229<br>js/spike-messages.js:560<br>js/spike-messages.js:564<br>js/spike-messages.js:564<br>js/spike-messages.js:580<br>js/spike-messages.js:580<br>js/spike-messages.js:978<br>js/spike-messages.js:984<br>js/spike-messages.js:1364 |
| `last_read_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:220<br>js/spike-messages.js:984<br>js/spike-messages.js:1364 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:220<br>js/spike-messages.js:229<br>js/spike-messages.js:229<br>js/spike-messages.js:560<br>js/spike-messages.js:564<br>js/spike-messages.js:580<br>js/spike-messages.js:978<br>js/spike-messages.js:984<br>js/spike-messages.js:1364 |

### `conversations`

- Frontend references: 3
- RLS intent: Only members; membership changes must be controlled by RPC and membership invariants.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:224<br>js/spike-messages.js:224<br>js/spike-messages.js:568<br>js/spike-messages.js:568<br>js/spike-messages.js:1365<br>js/spike-messages.js:1365 |
| `kind` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:224<br>js/spike-messages.js:568<br>js/spike-messages.js:1365 |
| `title` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:224<br>js/spike-messages.js:1365 |
| `updated_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:224<br>js/spike-messages.js:224 |

### `follows`

- Frontend references: 12
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `author_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:51 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-friends-controller.js:78<br>js/spike-friends-controller.js:107<br>js/spike-friends-controller.js:108<br>js/spike-friends-controller.js:111<br>js/spike-friends-controller.js:112<br>js/spike-messages.js:403<br>js/spike-messages.js:406<br>js/spike-platform-bootstrap.js:377<br>js/spike-platform-bootstrap.js:382 |
| `follower_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:50<br>js/spike-friends-controller.js:79<br>js/spike-friends-controller.js:83<br>js/spike-friends-controller.js:84<br>js/spike-friends-controller.js:107<br>js/spike-friends-controller.js:112<br>js/spike-messages.js:403<br>js/spike-platform-bootstrap.js:267<br>js/spike-platform-bootstrap.js:276<br>js/spike-platform-bootstrap.js:378<br>js/spike-platform-bootstrap.js:382<br>js/spike-platform-bootstrap.js:383<br>js/spike-rooms-controller.js:76 |
| `following_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:50<br>js/spike-friends-controller.js:78<br>js/spike-friends-controller.js:84<br>js/spike-friends-controller.js:108<br>js/spike-friends-controller.js:111<br>js/spike-messages.js:403<br>js/spike-platform-bootstrap.js:267<br>js/spike-platform-bootstrap.js:276<br>js/spike-platform-bootstrap.js:377<br>js/spike-platform-bootstrap.js:383<br>js/spike-rooms-controller.js:76 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-platform-bootstrap.js:276 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:50<br>js/spike-friends-controller.js:79<br>js/spike-friends-controller.js:84<br>js/spike-friends-controller.js:108<br>js/spike-friends-controller.js:112<br>js/spike-messages.js:405<br>js/spike-platform-bootstrap.js:267<br>js/spike-platform-bootstrap.js:276<br>js/spike-platform-bootstrap.js:378<br>js/spike-platform-bootstrap.js:383<br>js/spike-rooms-controller.js:76 |

### `message_reactions`

- Frontend references: 5
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `message_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:895<br>js/spike-messages.js:895<br>js/spike-messages.js:970<br>js/spike-messages.js:970<br>js/spike-messages.js:1032<br>js/spike-messages.js:1032<br>js/spike-messages.js:1035 |
| `reaction` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:895<br>js/spike-messages.js:970<br>js/spike-messages.js:1032<br>js/spike-messages.js:1035 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-messages.js:895<br>js/spike-messages.js:970<br>js/spike-messages.js:1032<br>js/spike-messages.js:1035 |

### `messages`

- Frontend references: 13
- RLS intent: Only conversation members; sender identity must match auth.uid(); private attachment access follows membership.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `attachment_path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:1483 |
| `attachment_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:1444<br>js/spike-messages.js:1483 |
| `body` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:896<br>js/spike-messages.js:944<br>js/spike-messages.js:1444<br>js/spike-messages.js:1446 |
| `conversation_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:204<br>js/spike-messages.js:855<br>js/spike-messages.js:858<br>js/spike-messages.js:861<br>js/spike-messages.js:876<br>js/spike-messages.js:896<br>js/spike-messages.js:944<br>js/spike-messages.js:1445<br>js/spike-messages.js:1484<br>js/spike-notifications.js:46 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:205<br>js/spike-messages.js:860<br>js/spike-messages.js:863<br>js/spike-messages.js:877<br>js/spike-messages.js:1444<br>js/spike-messages.js:1447<br>js/spike-messages.js:1483<br>js/spike-messages.js:1485 |
| `deleted_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:896<br>js/spike-messages.js:944<br>js/spike-messages.js:1444<br>js/spike-messages.js:1445<br>js/spike-messages.js:1485 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:855<br>js/spike-messages.js:860<br>js/spike-messages.js:863<br>js/spike-messages.js:878<br>js/spike-messages.js:896<br>js/spike-messages.js:896<br>js/spike-messages.js:944<br>js/spike-messages.js:944<br>js/spike-messages.js:1060<br>js/spike-messages.js:1060<br>js/spike-messages.js:1444<br>js/spike-messages.js:1483<br>js/spike-notifications.js:46<br>js/spike-notifications.js:46 |
| `is_edited` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192 |
| `reply_to_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192 |
| `sender_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-media-routing.js:192<br>js/spike-messages.js:203<br>js/spike-messages.js:1060<br>js/spike-messages.js:1444<br>js/spike-messages.js:1483 |

### `notifications`

- Frontend references: 5
- RLS intent: Only recipient reads; inserts are server/trigger controlled, not arbitrary client inserts.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `actor_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `body` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133<br>js/spike-notifications.js:133 |
| `entity_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `entity_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notification-badges.js:31<br>js/spike-notifications.js:90<br>js/spike-notifications.js:133<br>js/spike-notifications.js:134<br>js/spike-notifications.js:135 |
| `is_read` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notification-badges.js:31<br>js/spike-notifications.js:133 |
| `title` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notifications.js:133 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-notification-badges.js:31<br>js/spike-notifications.js:90<br>js/spike-notifications.js:133<br>js/spike-notifications.js:133<br>js/spike-notifications.js:134<br>js/spike-notifications.js:135 |

### `post_likes`

- Frontend references: 9
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `post_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:145<br>js/spike-feed-features.js:145<br>js/spike-profile-runtime.js:109<br>js/spike-social-actions.js:9<br>js/spike-social-actions.js:14<br>js/spike-social-actions.js:14<br>js/spike-social-actions.js:85 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:109<br>js/spike-social-actions.js:9<br>js/spike-social-actions.js:14<br>js/spike-social-actions.js:85 |

### `post_locations`

- Frontend references: 3
- RLS intent: Only expose coordinates when parent post visibility and explicit location-sharing consent permit it.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `author_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:315<br>js/spike-post-publisher.js:124 |
| `post_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-post-publisher.js:124 |

### `post_media`

- Frontend references: 6
- RLS intent: Access must follow parent post visibility and owner; storage object authorization is not yet established.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `byte_size` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-post-publisher.js:113 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-post-publisher.js:113 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:85<br>js/spike-feed-supabase.js:67<br>js/spike-post-publisher.js:113<br>js/spike-profile-runtime.js:86<br>user-profile.html:235 |
| `media_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:85<br>js/spike-feed-features.js:133<br>js/spike-feed-supabase.js:67<br>js/spike-post-publisher.js:113<br>js/spike-profile-runtime.js:86<br>user-profile.html:235 |
| `mime_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-post-publisher.js:113 |
| `object_path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:85<br>js/spike-feed-supabase.js:67<br>js/spike-post-publisher.js:113<br>js/spike-profile-runtime.js:86<br>user-profile.html:235 |
| `owner_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-post-publisher.js:113 |
| `position` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:85<br>js/spike-feed-features.js:85<br>js/spike-feed-supabase.js:67<br>js/spike-feed-supabase.js:67<br>js/spike-post-publisher.js:113<br>js/spike-profile-runtime.js:86<br>js/spike-profile-runtime.js:86<br>user-profile.html:235<br>user-profile.html:235 |
| `post_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:85<br>js/spike-feed-features.js:85<br>js/spike-feed-features.js:133<br>js/spike-feed-features.js:133<br>js/spike-feed-supabase.js:67<br>js/spike-feed-supabase.js:67<br>js/spike-post-publisher.js:113<br>js/spike-profile-runtime.js:86<br>js/spike-profile-runtime.js:86<br>user-profile.html:235<br>user-profile.html:235 |

### `posts`

- Frontend references: 13
- RLS intent: Visibility-aware reads; only author may create/update/delete own posts; block and privacy relationships must be enforced.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `author_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-supabase.js:46<br>js/spike-post-publisher.js:125<br>js/spike-profile-runtime.js:74<br>js/spike-profile-runtime.js:83<br>js/spike-profile-runtime.js:83<br>js/spike-profile-runtime.js:111<br>js/spike-social-actions.js:62<br>js/spike-social-actions.js:63<br>js/spike-social-actions.js:64<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179 |
| `body` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-features.js:127<br>js/spike-feed-supabase.js:46<br>js/spike-header-menu.js:73<br>js/spike-profile-runtime.js:83<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179<br>js/spike-universal-search.js:179 |
| `comments_enabled` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-supabase.js:46<br>js/spike-profile-runtime.js:83 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-features.js:124<br>js/spike-feed-features.js:126<br>js/spike-feed-supabase.js:46<br>js/spike-feed-supabase.js:46<br>js/spike-header-menu.js:73<br>js/spike-profile-runtime.js:83<br>js/spike-profile-runtime.js:83<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179<br>js/spike-universal-search.js:179 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-supabase.js:46<br>js/spike-feed-supabase.js:46<br>js/spike-header-menu.js:73<br>js/spike-header-menu.js:73<br>js/spike-post-publisher.js:125<br>js/spike-profile-runtime.js:74<br>js/spike-profile-runtime.js:83<br>js/spike-profile-runtime.js:111<br>js/spike-social-actions.js:62<br>js/spike-social-actions.js:62<br>js/spike-social-actions.js:63<br>js/spike-social-actions.js:63<br>js/spike-social-actions.js:64<br>js/spike-social-actions.js:64<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-features.js:123<br>js/spike-feed-supabase.js:46<br>js/spike-feed-supabase.js:46<br>js/spike-profile-runtime.js:74<br>js/spike-profile-runtime.js:83<br>js/spike-profile-runtime.js:83<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179<br>js/spike-universal-search.js:179 |
| `visibility` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-features.js:122<br>js/spike-feed-supabase.js:46<br>js/spike-profile-runtime.js:83<br>js/spike-universal-search.js:139<br>js/spike-universal-search.js:179 |

### `profiles`

- Frontend references: 31
- RLS intent: No broad SELECT. Separate self/private profile reads from minimal public projection; admin reads require server-side owner/AAL2 authorization.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `account_status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:379<br>js/spike-admin-controller.js:997<br>js/spike-owner-admin-entry.js:99<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653<br>js/spike-settings-controller.js:38<br>js/spike-supabase-guard.js:123 |
| `avatar_path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-feed-features.js:84<br>js/spike-feed-features.js:166<br>js/spike-feed-features.js:167<br>js/spike-feed-supabase.js:66<br>js/spike-friends-controller.js:152<br>js/spike-header-menu.js:41<br>js/spike-messages.js:142<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:246<br>js/spike-profile-runtime.js:653<br>js/spike-settings-restrictions.js:38<br>js/spike-universal-search.js:137<br>js/spike-universal-search.js:138 |
| `bio` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653 |
| `cover_path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-cover-service.js:28<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:376<br>js/spike-admin-controller.js:773<br>js/spike-admin-controller.js:774 |
| `display_name` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:745<br>js/spike-feed-features.js:84<br>js/spike-feed-features.js:166<br>js/spike-feed-features.js:167<br>js/spike-feed-features.js:167<br>js/spike-feed-supabase.js:66<br>js/spike-friends-controller.js:152<br>js/spike-header-menu.js:41<br>js/spike-messages.js:142<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:246<br>js/spike-profile-runtime.js:653<br>js/spike-settings-controller.js:38<br>js/spike-settings-restrictions.js:38<br>js/spike-social-actions.js:23<br>js/spike-universal-search.js:137<br>js/spike-universal-search.js:137<br>js/spike-universal-search.js:138<br>js/spike-universal-search.js:154<br>js/spike-universal-search.js:185 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:745<br>js/spike-admin-controller.js:745<br>js/spike-admin-controller.js:997<br>js/spike-auth.js:251<br>js/spike-cover-service.js:28<br>js/spike-cover-service.js:28<br>js/spike-cover-service.js:35<br>js/spike-cover-service.js:35<br>js/spike-feed-features.js:84<br>js/spike-feed-features.js:84<br>js/spike-feed-features.js:166<br>js/spike-feed-features.js:167<br>js/spike-feed-supabase.js:66<br>js/spike-feed-supabase.js:66<br>js/spike-friends-controller.js:152<br>js/spike-friends-controller.js:152<br>js/spike-header-menu.js:41<br>js/spike-header-menu.js:41<br>js/spike-media-routing.js:107<br>js/spike-messages.js:142<br>js/spike-messages.js:142<br>js/spike-owner-admin-entry.js:99<br>js/spike-profile-editor.js:73<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:246<br>js/spike-profile-runtime.js:247<br>js/spike-profile-runtime.js:634<br>js/spike-profile-runtime.js:653<br>js/spike-profile-runtime.js:653<br>js/spike-purchase-flow.js:60<br>js/spike-settings-controller.js:38<br>js/spike-settings-controller.js:38<br>js/spike-settings-controller.js:71<br>js/spike-settings-controller.js:71<br>js/spike-settings-restrictions.js:38<br>js/spike-settings-restrictions.js:38<br>js/spike-social-actions.js:23<br>js/spike-social-actions.js:23<br>js/spike-supabase-guard.js:123<br>js/spike-universal-search.js:137<br>js/spike-universal-search.js:138<br>js/spike-universal-search.js:154<br>js/spike-universal-search.js:154<br>js/spike-universal-search.js:185<br>js/spike-universal-search.js:185 |
| `is_private` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653<br>js/spike-settings-controller.js:38 |
| `is_verified` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-feed-supabase.js:66<br>js/spike-purchase-flow.js:60<br>js/spike-social-actions.js:23 |
| `location` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653 |
| `message_privacy` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-settings-controller.js:38 |
| `presence_visible` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653<br>js/spike-settings-controller.js:38 |
| `role` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:380<br>js/spike-admin-controller.js:997<br>js/spike-owner-admin-entry.js:99<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653<br>js/spike-supabase-guard.js:123 |
| `spike_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:745<br>js/spike-auth.js:251<br>js/spike-messages.js:142<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:246<br>js/spike-profile-runtime.js:653 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:770<br>js/spike-admin-controller.js:771<br>js/spike-admin-controller.js:772<br>js/spike-admin-controller.js:774 |
| `suspension_expires_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375 |
| `suspension_issued_by` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375 |
| `suspension_reason` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375 |
| `suspension_started_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375 |
| `updated_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375 |
| `username` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-admin-controller.js:745<br>js/spike-feed-features.js:84<br>js/spike-feed-features.js:166<br>js/spike-feed-features.js:166<br>js/spike-feed-features.js:167<br>js/spike-feed-supabase.js:66<br>js/spike-friends-controller.js:152<br>js/spike-header-menu.js:41<br>js/spike-messages.js:142<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:246<br>js/spike-profile-runtime.js:653<br>js/spike-settings-controller.js:38<br>js/spike-settings-restrictions.js:38<br>js/spike-social-actions.js:23<br>js/spike-universal-search.js:137<br>js/spike-universal-search.js:138<br>js/spike-universal-search.js:138<br>js/spike-universal-search.js:154<br>js/spike-universal-search.js:185 |
| `website` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:375<br>js/spike-profile-editor.js:73<br>js/spike-profile-runtime.js:653 |

### `reports`

- Frontend references: 5
- RLS intent: Submitter can create/read own submission only as required; moderation access is private admin only.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727<br>js/spike-admin-controller.js:728 |
| `details` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:523<br>js/spike-admin-controller.js:524<br>js/spike-admin-controller.js:727 |
| `reason` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727 |
| `reporter_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:523<br>js/spike-admin-controller.js:727 |
| `reviewed_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727 |
| `reviewed_by` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727<br>js/spike-admin-controller.js:733 |
| `target_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:524<br>js/spike-admin-controller.js:727 |
| `target_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:727<br>js/spike-admin-controller.js:734 |

### `room_invites`

- Frontend references: 2
- RLS intent: Invite sender/recipient and room host rules; no arbitrary client creation.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `invitee_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:19<br>js/spike-room-features.js:35 |
| `room_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:19<br>js/spike-room-features.js:35 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:19<br>js/spike-room-features.js:35<br>js/spike-room-features.js:35 |

### `room_members`

- Frontend references: 5
- RLS intent: Membership-scoped access; host/moderator changes via guarded RPC.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `joined_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:58<br>js/spike-room-chat.js:58<br>js/spike-room-features.js:26<br>js/spike-room-features.js:26 |
| `left_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:32<br>js/spike-room-chat.js:58<br>js/spike-room-chat.js:58<br>js/spike-room-features.js:26<br>js/spike-room-features.js:26 |
| `member_role` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:32<br>js/spike-room-chat.js:58<br>js/spike-room-features.js:26 |
| `room_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:32<br>js/spike-room-bootstrap.js:32<br>js/spike-room-bootstrap.js:39<br>js/spike-room-chat.js:58<br>js/spike-room-chat.js:58<br>js/spike-room-features.js:26<br>js/spike-room-features.js:26 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:32<br>js/spike-room-bootstrap.js:32<br>js/spike-room-bootstrap.js:39<br>js/spike-room-chat.js:58<br>js/spike-room-features.js:26 |

### `room_messages`

- Frontend references: 1
- RLS intent: Only room members; sender must match auth.uid(); moderation operations via guarded RPC.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `body` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25<br>js/spike-room-chat.js:25 |
| `deleted_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |
| `edited_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |
| `pinned_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |
| `room_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25<br>js/spike-room-chat.js:25 |
| `sender_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-chat.js:25 |

### `rooms`

- Frontend references: 5
- RLS intent: Public/private visibility plus membership and host controls; mutation via reviewed RPC.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `active_host_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-room-chat.js:110 |
| `appearance` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26 |
| `capacity` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `category` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `chat_enabled` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-rooms-controller.js:16<br>js/spike-rooms-controller.js:16 |
| `description` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `ended_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-room-bootstrap.js:26<br>js/spike-room-chat.js:110<br>js/spike-rooms-controller.js:16<br>js/spike-rooms-controller.js:63 |
| `owner_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `scheduled_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `started_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-room-chat.js:110<br>js/spike-rooms-controller.js:16<br>js/spike-rooms-controller.js:16 |
| `title` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-room-chat.js:110<br>js/spike-rooms-controller.js:16 |
| `visibility` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-room-bootstrap.js:21<br>js/spike-room-bootstrap.js:26<br>js/spike-rooms-controller.js:16 |

### `saved_posts`

- Frontend references: 8
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-header-menu.js:70<br>js/spike-header-menu.js:70 |
| `post_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:62<br>js/spike-feed-supabase.js:62<br>js/spike-header-menu.js:70<br>js/spike-profile-runtime.js:87<br>js/spike-profile-runtime.js:87<br>js/spike-profile-runtime.js:110<br>js/spike-social-actions.js:11<br>js/spike-social-actions.js:11<br>js/spike-social-actions.js:86 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:62<br>js/spike-profile-runtime.js:87 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-header-menu.js:70<br>js/spike-profile-runtime.js:87<br>js/spike-profile-runtime.js:87<br>js/spike-profile-runtime.js:110<br>js/spike-social-actions.js:11<br>js/spike-social-actions.js:86 |

### `spike_muted_users`

- Frontend references: 8
- RLS intent: Only owner manages own mute edges.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `avatar_path` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:106 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:106 |
| `display_name` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:106 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:106<br>js/spike-profile-runtime.js:106 |
| `muted_user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:59<br>js/spike-profile-runtime.js:103<br>js/spike-profile-runtime.js:106<br>js/spike-settings-restrictions.js:56 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-feed-supabase.js:59<br>js/spike-profile-runtime.js:103<br>js/spike-profile-runtime.js:106<br>js/spike-settings-restrictions.js:56 |
| `username` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-profile-runtime.js:106 |

### `spike_notification_preferences`

- Frontend references: 3
- RLS intent: Owner-only CRUD.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `preferences` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-web-push.js:45 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-web-push.js:45 |

### `spike_push_subscriptions`

- Frontend references: 3
- RLS intent: Owner-only CRUD; server dispatch uses service role; never expose subscription secrets to other users.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `endpoint` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-web-push.js:95 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-web-push.js:95 |

### `spike_verified_subscriptions`

- Frontend references: 2
- RLS intent: REQUIRES_EXPLICIT_OWNERSHIP_AND_FEATURE_REVIEW
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `is_verified` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:581 |
| `plan_sku` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-purchase-flow.js:61 |
| `starts_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-purchase-flow.js:61 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-purchase-flow.js:61 |
| `updated_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-admin-controller.js:529 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-purchase-flow.js:61 |
| `valid_until` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:529<br>js/spike-purchase-flow.js:61 |

### `wallet_accounts`

- Frontend references: 3
- RLS intent: Owner-scoped reads; no client direct balance writes.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `available_balance` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:521<br>js/spike-room-features.js:49<br>js/spike-wallet-readonly.js:50 |
| `currency` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:521<br>js/spike-room-features.js:49<br>js/spike-wallet-readonly.js:50 |
| `pending_balance` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:521<br>js/spike-wallet-readonly.js:50 |
| `updated_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-wallet-readonly.js:50 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:521<br>js/spike-room-features.js:49<br>js/spike-wallet-readonly.js:50 |

### `wallet_ledger`

- Frontend references: 2
- RLS intent: No client mutation; immutable append-only ledger; owner-scoped read with financial retention controls.
- RLS status: BLOCKED_NOT_APPROVED
- Migration status: NOT_IN_FRESH_BASELINE
- Primary key: UNRESOLVED
- Foreign keys: UNRESOLVED
- Constraints: UNRESOLVED
- Indexes: UNRESOLVED

| Column | Type / nullability / default | Evidence |
|---|---|---|
| `amount` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |
| `created_at` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51<br>js/spike-wallet-readonly.js:51 |
| `currency` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |
| `description` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |
| `entry_type` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |
| `id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-wallet-readonly.js:51 |
| `reference` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-wallet-readonly.js:51 |
| `status` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |
| `user_id` | UNRESOLVED / UNRESOLVED / UNRESOLVED | js/spike-admin-controller.js:522<br>js/spike-wallet-readonly.js:51 |

## Deployment gate

No table in this review is approved for deployment merely because it appears in frontend code. Before a fresh baseline can be applied, every table needs a reviewed type/nullability/default contract, primary and foreign keys, check/unique constraints, indexes, ownership semantics, RLS policies, API grants, and integration tests. RPC contracts must independently define exact signatures, return shapes, authorization, grants, side effects, and idempotency where relevant. The baseline must then pass a disposable clean-install test and cross-user security tests.
