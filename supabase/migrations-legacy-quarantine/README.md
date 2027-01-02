# Legacy migration quarantine — never auto-apply

These SQL files were moved out of `supabase/migrations/` so the Supabase CLI cannot mistake historical no-op/retired placeholders for a complete fresh-project schema. They are retained only as forensic/source-history evidence. Do not move them back or apply them to any project.

The exact file list and SHA-256 checksums are recorded in `../FRESH_PROJECT_MIGRATION_INVENTORY.json`. A placeholder filename is not proof of its original SQL body or database effect. Build a new, reviewed baseline instead.
