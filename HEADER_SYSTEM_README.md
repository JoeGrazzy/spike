# SPIKE Header System (v2)

## Purpose
SPIKE now stores every registered primary page-header fragment in one shared template registry. Each page contains a lightweight mount point instead of a repeated copy of its primary header markup. Existing element IDs, controls, accessibility labels and permission-related attributes are retained inside the central templates.

Feature-local headers for dialogs, editors, camera/scanner surfaces and fullscreen tools remain local by design. They are not duplicate primary navigation headers and should not be forced into the global component.

## Files
- `js/spike-header-templates.js` — the single source of truth for primary header markup; its custom element replaces page mount points synchronously during HTML parsing.
- `js/spike-header-config.js` — page registry: selector and accessible label for each primary header.
- `js/spike-header.js` — shared controller and `window.SpikeHeader` read-only API.
- `css/spike-header-system.css` — shared positioning, safe-area tokens, control sizing and compact Feed treatment.
- `HEADER_SYSTEM_MAINTENANCE.md` — step-by-step maintenance guidance.

## Add a page
1. Add its primary header markup to the `templates` object in `js/spike-header-templates.js`.
2. Add its filename, unique selector and accessible label to `SPIKE_HEADER_CONFIG.pages` in `js/spike-header-config.js`.
3. Add one `<spike-header data-spike-template="page.html"></spike-header>` mount where the header belongs.
4. Ensure the synchronous `spike-header-templates.js` loader is present in the document head before body parsing.
5. Set `data-spike-page` on `<body>` only when a page-specific styling contract needs it.
6. Keep modal/editor/fullscreen headers out of the primary registry.
7. Run `npm test` and `npm run check` before packaging.

## Update the shared design
Edit shared geometry and responsive rules in `css/spike-header-system.css`. Edit markup and controls in the relevant template entry. Do not add another page-level override for global height, top offset, z-index or safe-area handling.

## Runtime API
`window.SpikeHeader.version`, `.page`, `.element`, `.refresh()` and `.getConfig()` are available after the deferred controller runs. Listen for `spike:header-ready` when another feature needs the registered header.

## Compatibility note
The component loader is intentionally synchronous and lightweight. It replaces the mount while the HTML parser reaches it, so legacy inline page scripts still find the original header controls and IDs. Do not move it to `defer` unless all dependent page scripts are migrated to a post-mount lifecycle.
