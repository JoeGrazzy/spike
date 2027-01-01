# SPIKE Admin Control Center

## Page and module ownership

- `admin.html` owns the semantic page structure, navigation labels, section mounts, dialogs, and script/style entry points.
- `css/spike-admin-overview.css` owns the overview metric grid and metric-detail dialog presentation.
- `css/spike-admin-layout.css` owns the page shell, workspace layouts, responsive breakpoints, focus states, and reduced-motion presentation extracted from the page markup without changing cascade order.
- `css/spike-admin-hybrid.css` owns command search and dashboard quick-access presentation.
- `css/spike-admin-backend.css`, `css/spike-admin-dialogs.css`, `css/spike-admin-motion.css`, `css/spike-admin-compact-intelligence.css`, and `css/spike-admin-wallet-polish.css` remain focused feature/polish layers. Do not merge them based on filename similarity; verify selector ownership and rendered effects first.
- `js/spike-admin-controller.js` owns admin navigation, data loading, and admin workflows.
- `js/spike-admin-dialogs.js` owns shared admin dialog interactions.
- `js/spike-owner-admin-entry.js` and the independent database/RPC guards remain the authorization boundary. Hiding an entry or section is not authorization.

## Navigation map

| Workspace | Backing view sections |
| --- | --- |
| Dashboard | `viewOverview` |
| User management | `viewUsers`, `viewEnforcement` |
| Finance centre | `viewVerification`, `viewPurchases` |
| Gifts & rewards | `viewMonetization` |
| Moderation | `viewReports` |
| Security & audit | `viewAudit` |

The command search and quick-access actions must target existing section/workspace IDs only. Add a new workflow only after its backend contract, owner authorization, and regression coverage are confirmed.

## Security and compatibility invariants

- Preserve the existing Supabase client/bootstrap order and all current RPC/table contracts.
- Preserve Owner checks, MFA enforcement, server-side authorization, RLS, and audit logging. Client-side visibility is never a security boundary.
- Keep destructive account actions behind their existing explicit confirmation and server-side preflight/approval checks.
- Do not introduce schema changes, production migrations, or deployment as part of a presentation-only refactor.
- Keep all admin styles in the dedicated CSS modules; preserve stylesheet order when moving rules between files.

## Verification

Run `npm test` and `npm run check` after every Admin change. The automated suite verifies source contracts; it does not prove live Supabase permissions, an authenticated production session, or real-device rendering. Those require staging/live acceptance checks.

## Navigation accessibility update — 1 January 2027

- The six workspace buttons expose explicit `aria-controls` targets matching their existing view sections.
- The workspace navigation has a concise accessible description explaining that one workspace group is shown at a time.
- Keyboard focus indicators and mobile touch target heights are maintained in `spike-admin-layout.css`.
- `scripts/admin-modular-shell.test.js` verifies all six unique workspace mappings resolve to existing section IDs.


## Markup hygiene update — 1 January 2027

- Removed all seven one-off inline style attributes from `admin.html`; their spacing/panel presentation now belongs to named rules in `css/spike-admin-layout.css`.
- Moved the Admin global error and unhandled-rejection reporting bootstrap into `js/spike-admin-error-reporting.js`, leaving no embedded inline script block in the page.
- Corrected the duplicated SVG favicon cache-buster.
- Added `scripts/admin-markup-hygiene.test.js` to prevent inline presentation/scripts, duplicate class attributes, and the favicon regression from returning.
- No Supabase RPC, migration, authorization, or destructive account workflow was changed.

Verification after this update: `npm test` — 344 tests passed; `npm run check` — passed (79 JavaScript files, 30 HTML pages, 86 CSS files).
