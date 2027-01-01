# SPIKE Header Consolidation Audit — 2027-01-01

- HTML pages inspected: 30
- Primary headers migrated to the shared component: 19
- Page-level primary header fragments left in page HTML: 0 for the 19 registered pages
- Each migrated page now contains exactly one `<spike-header>` mount.
- Feature-local headers remain where they belong (dialogs, editor sheets, contact picker, room feature sheet, Rooms modal, and the password recovery brand header is now centralised).

The remaining `<header>` tags in page HTML are secondary feature headings and are not primary page headers. Do not delete them as duplicates without redesigning their owning feature.

This audit covers markup centralisation. Some page-specific CSS remains and should only be consolidated after checking that the rules do not also control feed content spacing or feature-specific layout.
