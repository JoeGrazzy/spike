import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'supabase', 'production-migration-baseline.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const activeDir = path.join(root, 'supabase', 'migrations');
const reviewDir = path.join(root, 'supabase', 'migrations-unapplied-review');
const errors = [];
const activeFiles = fs.readdirSync(activeDir).filter(name => name.endsWith('.sql')).sort();
const activeVersions = activeFiles.map(name => name.slice(0, 14));
const expectedVersions = [...manifest.shared_versions].sort();
const reviewFiles = fs.readdirSync(reviewDir).filter(name => name.endsWith('.sql'));
const reviewVersions = reviewFiles.map(name => name.slice(0, 14)).sort();

if (new Set(activeVersions).size !== activeVersions.length) errors.push('Duplicate active migration versions exist.');
if (JSON.stringify(activeVersions) !== JSON.stringify(expectedVersions)) {
  errors.push('Active migration sources differ from the reviewed production-shared baseline.');
}
for (const version of manifest.live_only_versions) {
  if (activeVersions.includes(version)) errors.push(`Live-only migration ${version} must not be recreated without its original SQL source.`);
}
for (const version of manifest.unapplied_review_versions) {
  if (!reviewVersions.includes(version)) errors.push(`Unapplied review migration ${version} is missing from the quarantine archive.`);
  if (activeVersions.includes(version)) errors.push(`Unapplied review migration ${version} must not be active.`);
}
for (const file of activeFiles) {
  if (!/^\d{14}_[a-z0-9_]+\.sql$/i.test(file)) errors.push(`Invalid active migration filename: ${file}`);
}
if (errors.length) {
  console.error(`SPIKE migration safety preflight failed (${errors.length} issue(s))`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`SPIKE migration safety preflight passed: ${activeFiles.length} active SQL sources match the reviewed production-shared snapshot; ${manifest.live_only_versions.length} remote-only sources remain explicitly unresolved; ${reviewVersions.length} local-only sources are quarantined.`);
