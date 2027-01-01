# SPIKE Learning & Support Centre — Release Readiness

**Source build:** 1 January 2027  
**Scope:** Help Centre, User Guidebook, Academy, What's New, shared navigation and related tests.

## Included in this source build

- Preserved the existing searchable Help Centre, FAQs, troubleshooting, support guidance and feedback interaction.
- Preserved the existing 13-chapter User Guidebook.
- Added the six-path, 18-step self-paced Academy with per-path and overall progress.
- Hardened progress feedback: when browser storage is blocked, the page explicitly says selections are temporary rather than claiming they were saved.
- Added a What's New page with source-grounded release notes for the Learning & Support improvements and saved-account switching.
- Connected Help Centre, Guidebook, Academy and What's New through their navigation and resource links.
- Registered What's New in the shared header registry and template system.
- Corrected duplicated brand-icon cache parameters across all HTML pages and shared header templates.

## Local verification

- `npm test`: **383 passed, 0 failed**; includes the messaging-page smoke test.
- `npm run check`: passed; 79 JavaScript files, 33 HTML pages and 87 CSS files checked.
- ZIP archive integrity: checked after packaging.

## Not yet release-complete

1. **Admin content management:** the live Supabase project currently has no Help/Academy/release-note content tables. A secure shared publishing workflow needs a reviewed migration, RLS policies, owner/MFA-gated editor, revision history and integration tests. No live schema changes were made.
2. **Video tutorials:** no verified SPIKE-owned or approved tutorial video assets were included. The What's New page deliberately does not invent video URLs or embed unverified third-party videos.
3. **Production verification:** no deployment was performed. The new page and links require a deployed preview/browser check on Android and desktop before production release.
4. **Provider-dependent behaviour:** Google/GitHub OAuth availability and live support contact delivery still require real environment checks; this source build cannot certify provider configuration or mailbox delivery.

## Safety boundary

No production deployment, Supabase DDL, Auth provider configuration, user-data mutation, account deletion, Storage cleanup or financial-data operation was performed.

## Recommended remaining sequence

1. Review and implement the owner/MFA-protected learning-content schema and editor in a development branch.
2. Add versioned content publishing, draft preview, revision restore, and audit records.
3. Add verified video assets with captions/transcripts and mobile playback checks.
4. Run browser/device accessibility, responsive, link and content review.
5. Deploy only after explicit approval and successful preview verification.
