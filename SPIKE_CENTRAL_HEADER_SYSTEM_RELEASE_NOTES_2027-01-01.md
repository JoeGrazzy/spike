# SPIKE Central Header System — v2 release notes

## Completed
- Migrated 19 primary page-header fragments into `js/spike-header-templates.js`.
- Replaced those fragments in their page HTML with one `<spike-header>` mount each.
- Centralised markup, page registry, controller and shared geometry into a maintainable structure.
- Corrected three previously invalid selectors for Messages, Room and Rooms.
- Added Password Recovery to the primary-header registry.
- Updated cache versions for the shared header system.
- Added a test fixture that evaluates page markup after the central component replaces its mount.
- Added maintenance documentation and regression coverage.

## Preserved
- Existing header IDs, controls, labels and action attributes.
- Feature-specific headers used inside dialogs, profile/cover editors, room feature sheets and contact pickers.
- Existing Admin Shield authorization and UI behaviour.
- Feed's 68px pinned geometry and its content spacing rules.

## Remaining deliberately local elements
Some header elements are not primary page headers. Examples include the message contact picker heading, profile editor and Cover Studio headings, profile theme/share sheets, room feature sheet and Rooms modal. They remain local to their feature so their modal/fullscreen lifecycle is not broken.

## Verification
- `npm test`: 289 tests passed, including message page smoke tests.
- `npm run check`: passed for 30 HTML pages, 78 JavaScript files and 84 CSS files.
- No live deployment, authenticated browser session or physical Android device test was performed in this environment.
