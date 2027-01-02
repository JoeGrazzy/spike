import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const skip = new Set(['node_modules', '.git', 'dist', 'coverage']);
const files = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(item.name)) continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (/\.(?:js|mjs|cjs|html)$/.test(item.name)) files.push(full);
  }
}
walk(root);
const queries = [];
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const re = /\.from\(\s*(['"])profiles\1\s*\)/g;
  let match;
  while ((match = re.exec(source))) {
    const tail = source.slice(match.index, Math.min(source.length, match.index + 900));
    const select = tail.match(/\.select\(\s*(['"])(.*?)\1/s);
    if (!select) continue;
    const line = source.slice(0, match.index).split('\n').length;
    const projection = select[2].split(',').map(x => x.trim()).filter(Boolean);
    queries.push({
      file: path.relative(root, file).split(path.sep).join('/'),
      line,
      projection,
      wildcard: projection.includes('*'),
      query_context: tail.slice(0, Math.min(tail.indexOf(select[0]) + select[0].length + 180, 420)).replace(/\s+/g, ' ').trim()
    });
  }
}
const unique = new Map();
for (const q of queries) unique.set(`${q.file}:${q.line}:${q.projection.join(',')}`, q);
const records = [...unique.values()].sort((a,b) => a.file.localeCompare(b.file) || a.line-b.line);
const publicFiles = new Set([
  'js/spike-feed-features.js', 'js/spike-feed-supabase.js',
  'js/spike-friends-controller.js', 'js/spike-messages.js',
  'js/spike-settings-restrictions.js', 'js/spike-social-actions.js',
  'js/spike-universal-search.js'
]);
const adminFiles = new Set(['js/spike-admin-controller.js']);
const selfFiles = new Set([
  'js/spike-auth.js', 'js/spike-cover-service.js', 'js/spike-header-menu.js',
  'js/spike-owner-admin-entry.js', 'js/spike-profile-editor.js',
  'js/spike-profile-runtime.js', 'js/spike-purchase-flow.js',
  'js/spike-settings-controller.js', 'js/spike-supabase-guard.js'
]);
const restrictedColumns = new Set(['role', 'account_status', 'suspension_started_at', 'suspension_expires_at', 'suspension_reason', 'suspension_issued_by']);
for (const read of records) {
  read.access_intent = publicFiles.has(read.file) ? 'public-facing' : adminFiles.has(read.file) ? 'administrative' : selfFiles.has(read.file) ? 'self-or-session' : 'unclassified';
  read.restricted_columns = read.projection.filter(column => restrictedColumns.has(column));
  read.requires_backend_boundary = read.access_intent === 'public-facing' || read.access_intent === 'administrative';
}
const projections = {};
for (const q of records) {
  const key = q.projection.join(',');
  projections[key] ??= { columns: q.projection, occurrences: 0, evidence: [] };
  projections[key].occurrences++;
  projections[key].evidence.push({ file: q.file, line: q.line });
}
const result = {
  generated_at: new Date().toISOString(),
  purpose: 'Static evidence inventory of direct public.profiles read projections. Not a schema or authorization specification.',
  direct_read_count: records.length,
  distinct_projection_count: Object.keys(projections).length,
  wildcard_read_count: records.filter(x => x.wildcard).length,
  access_intent_counts: Object.fromEntries(['public-facing','administrative','self-or-session','unclassified'].map(intent => [intent, records.filter(x => x.access_intent === intent).length])),
  public_reads_with_restricted_columns: records.filter(x => x.access_intent === 'public-facing' && x.restricted_columns.length).map(x => ({ file: x.file, line: x.line, columns: x.restricted_columns })),
  projections,
  reads: records
};
fs.writeFileSync(path.join(root, 'supabase/FRESH_PROFILES_READ_CONTRACT.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(`Generated profile read contract: ${result.direct_read_count} direct reads, ${result.distinct_projection_count} projections, ${result.wildcard_read_count} wildcard reads.`);
