# SPIKE icon and emoji consistency pass — 2026-12-29

## Applied
- Replaced ambiguous text glyphs in the Room feature menu with consistent Font Awesome 7 semantic icons: chat, people, invite, information, share, report, customize, settings, host controls, end room, and leave room.
- Kept the gift emoji on the gifting action because it is a clear, expressive match for that feature rather than a generic navigation/action symbol.
- Replaced the contact-picker close glyph with the standard `fa-xmark` icon and retained its accessible name/title.
- Decorative icons are marked `aria-hidden="true"`; action controls retain visible text or accessible labels.

## Usage standard for subsequent SPIKE work
- Prefer one consistent icon family (the project's Font Awesome 7 setup or existing inline SVG icon system) within a given surface.
- Choose icons by action meaning, not visual novelty; do not use ambiguous chess pieces, geometric marks, or unrelated Unicode symbols for functional controls.
- Use emoji sparingly for expressive content (e.g. gifts, celebrations, room categories), not as substitutes for core navigation or critical actions.
- Icon-only buttons must have an accessible name (`aria-label` and/or a meaningful title); decorative icons must be hidden from assistive technology.
- Avoid duplicate icon libraries and do not add another dependency where the existing Font Awesome or inline SVG assets already cover the need.

## Verification
- Added automated semantic-icon regression tests for the Room feature menu and contact-picker close action.
- Full project test suite and project validation are rerun as part of this pass.
