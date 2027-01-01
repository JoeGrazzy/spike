# SPIKE — Current Source Version Alignment

**Snapshot:** `SPIKE_LEARNING_SUPPORT_CENTRE_UPDATE_2027-01-01_v3.zip`  
**Snapshot date:** 1 January 2027  
**Canonical source tree:** this directory (`spike_work/`)  
**Status:** locally verified source snapshot; not a production deployment.

## Source-of-truth rule

For this snapshot, the complete checked-out source tree is authoritative. Feature reports below are historical implementation records; their original baseline names and test counts describe the checkpoint at which each feature was introduced. They must not be interpreted as separate current application versions or as proof of production deployment.

## Integrated feature lineage

1. `SPIKE_ACCOUNT_ERASURE_FAIL_CLOSED_SOURCE_UPDATE_2027-01-01.zip` — earlier account-erasure safety work and fail-closed safeguards.
2. `SPIKE_MULTI_ACCOUNT_MANAGER_SOURCE_UPDATE_2027-01-01.zip` — saved-account picker and re-authentication flow, built on the preceding source.
3. `SPIKE_USER_GUIDEBOOK_SOURCE_UPDATE_2027-01-01.zip` — 13-chapter user guide and Help Centre integration, built on the multi-account source.
4. `SPIKE_LEARNING_SUPPORT_CENTRE_UPDATE_2027-01-01_v2.zip` — Academy, What's New, shared navigation, storage-failure feedback, brand URL correction and the combined learning/support source.
5. This v3 snapshot — adds this alignment record and packages the verified combined source without changing production configuration or user data.

## Current included surfaces

- Existing SPIKE application pages and shared systems retained in the source tree.
- Saved-account manager: local convenience labels only; switching requires re-authentication. It does not store passwords, access tokens, refresh tokens or parallel live sessions.
- Help Centre: existing searchable help, FAQs and troubleshooting.
- User Guidebook: 13 chapters, with links to existing SPIKE features.
- Academy: six learning paths and 18 steps; progress is browser-local. If storage is unavailable, the interface identifies progress as temporary.
- What's New: release notes limited to changes supported by the source; no invented tutorial-video URLs.
- Shared header registry and templates include the What's New route.

## Version identifiers

The repository currently contains several independently scoped identifiers: npm package version (`package.json`), shared-header config version (`js/spike-header-config.js`), and client-info strings. They are not a single coordinated product-release number. This snapshot therefore uses its explicit archive/build name as its source identity and does not silently rewrite those identifiers or imply a semantic application release.

## Verification performed for this snapshot

- `npm test`: **383 passed, 0 failed**; includes the messaging-page smoke test.
- `npm run check`: passed; 79 JavaScript files, 33 HTML pages and 87 CSS files checked.
- ZIP integrity: checked after packaging.

These are local source-level checks. They do not certify live OAuth provider configuration, production Supabase migration parity, browser/device rendering, email delivery, or production deployment.

## Known release gates — do not represent as complete

- Admin-managed Help/Academy/release-note publishing: no corresponding live content tables were found in the prior read-only schema check. Requires a reviewed development migration, RLS, owner/MFA authorization, revision history, safe rendering and integration tests.
- Tutorial video library: no verified SPIKE-owned or approved video assets were supplied in this source set.
- Google/GitHub OAuth: live provider credentials, callback allow-lists and real identity-switching flows require environment/device verification.
- Production readiness: Android and desktop browser checks and a deployed preview have not been completed.
- Account erasure: preserve fail-closed safeguards. Do not claim permanent erasure, financial anonymisation, shared-content handling or storage cleanup is production-ready without the corresponding backend implementation and disposable-account integration evidence.

## Safety boundary

This snapshot does not deploy, change live Supabase schema or Auth settings, alter production users/sessions, delete accounts, clean Storage, modify financial records, or change production Worker assets. Production deployment and destructive account-erasure activation remain disabled pending explicit approval and complete release verification.

## Design and UI alignment update — 2027-01-01
The current source now includes `css/spike-design-authority.css` on all 33 HTML pages and versioned `spike-modern-finish.css` on all pages except the dedicated entry page (`index.html`), which intentionally retains its separate entry experience under an existing regression test. Registered primary headers now share theme-aware surface, border, focus and responsive translucency treatment without changing their geometry or feature behavior. See `SPIKE_DESIGN_UI_ALIGNMENT_REPORT_2027-01-01.md`. Automated verification: 385 tests passed; project validation passed. Browser visual QA and Android device QA remain outstanding.
