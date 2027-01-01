# SPIKE Learning & Support Centre — Implementation Report

**Date:** 1 January 2027  
**Baseline:** `SPIKE_USER_GUIDEBOOK_SOURCE_UPDATE_2027-01-01.zip` (then extended in this build)  
**Scope:** Integrate the existing Help Centre and Guidebook with a new self-paced Academy. No production deployment, live Supabase changes, or user-data changes were performed.

## Existing systems preserved

- Existing `help.html` remains the central Help Centre, retaining its searchable topics, FAQ, troubleshooting, contact/support section, feedback interaction, mobile topic navigation, and shared SPIKE header.
- Existing `guidebook.html` remains the 13-chapter detailed User Guidebook.
- Existing support contact details and guidance were not replaced.
- Both existing resources now link to the Academy, and the Help Centre has a new learning-resources section connecting quick answers, Guidebook, and Academy.

## Added

- `academy.html`: responsive, self-paced SPIKE Academy page using the shared header system.
- `whats-new.html`: source-grounded product release notes, connected to the Help Centre, Guidebook and Academy.
- Six practical paths: getting started; connecting with people; creating and sharing; communicating; account protection; and Wallet safety.
- Eighteen independently checkable lesson steps linked to existing SPIKE pages and relevant Guidebook/Help Centre sections.
- Overall and per-path progress indicators, path search, explicit progress reset, accessible progress announcements, and responsive mobile layouts.
- Progress uses a versioned browser-local key (`spike.academy.progress.v1`). It does not store credentials, session tokens, account identifiers, or server-side personal data. It is not synced across devices and is a self-reported completion marker, not proof that an action was completed.
- Shared responsive styling in `css/spike-learning-centre.css`.
- Regression coverage in `scripts/learning-centre-readiness.test.js`.

## Verification

- Full Node test suite and messaging page smoke test: **383 passed, 0 failed**.
- Project validator: passed; 79 JavaScript files, 33 HTML pages and 87 CSS files checked, including local references, Worker configuration and checked-in migration manifest consistency.
- Focused Guidebook, learning-centre and shared-header tests: passed.
- Archive integrity checked after packaging.

## Limitations / not claimed

- No live browser/device visual test was run.
- No shared Admin publishing CMS was added: the live Supabase schema has no learning-content tables, and no production DDL was applied. See `SPIKE_LEARNING_SUPPORT_CENTRE_RELEASE_READINESS_2027-01-01.md`.
- No verified SPIKE video assets were included; the release-notes page explicitly avoids fabricated video links.
- No live production OAuth, Supabase, or support-channel verification was performed.
- Academy progress is device-local only; there is no user-account sync or admin lesson analytics. If browser storage is blocked, lesson selections remain temporary and the page now says so explicitly.
- No video library or release-news feed was invented. Those should be added only when verified video assets and a maintained release source exist.
- No deployment or production configuration changes were performed.
