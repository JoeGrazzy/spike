import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const map = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_DATABASE_SOURCE_MAP.json'), 'utf8'));
const result = { generated_at: new Date().toISOString(), purpose: 'Evidence-backed frontend column requirements; not a complete schema definition.', tables: {} };
const files = new Set();
for (const refs of Object.values(map.references.table)) for (const ref of refs) files.add(ref.file);
const add = (table, column, kind, file, line) => {
  if (!column || /^(\*|count|distinct)$/i.test(column)) return;
  const entry = result.tables[table] ??= { columns: {} };
  const col = entry.columns[column] ??= { evidence: [] };
  const evidence = { kind, file, line };
  if (!col.evidence.some(x => x.kind === kind && x.file === file && x.line === line)) col.evidence.push(evidence);
};
for (const rel of files) {
  const lines = fs.readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/);
  let current = null;
  lines.forEach((line, i) => {
    const from = [...line.matchAll(/\.from\(\s*['"]([^'"]+)['"]\s*\)/g)];
    if (from.length) current = from[from.length - 1][1];
    if (!current || !map.references.table[current]) return;
    for (const m of line.matchAll(/\.select\(\s*['"]([^'"]+)['"]/g)) {
      for (const raw of m[1].split(',')) {
        const col = raw.trim().split(/[.(\s]/)[0];
        if (/^[a-zA-Z_][\w]*$/.test(col)) add(current, col, 'select', rel, i + 1);
      }
    }
    for (const m of line.matchAll(/\.(?:eq|neq|gt|gte|lt|lte|like|ilike|is|in|order)\(\s*['"]([^'"]+)['"]/g)) {
      const col = m[1].trim();
      if (/^[a-zA-Z_][\w]*$/.test(col)) add(current, col, 'filter_or_order', rel, i + 1);
    }
  });
}
for (const table of Object.keys(map.references.table)) result.tables[table] ??= { columns: {} };
for (const entry of Object.values(result.tables)) {
  for (const col of Object.values(entry.columns)) col.evidence.sort((a,b) => a.file.localeCompare(b.file) || a.line-b.line);
}
result.table_count = Object.keys(result.tables).length;
result.column_count = Object.values(result.tables).reduce((n,t) => n + Object.keys(t.columns).length, 0);
fs.writeFileSync(path.join(root, 'supabase/FRESH_DATABASE_COLUMN_CONTRACT.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(`Generated evidence-backed frontend column contract: ${result.table_count} tables, ${result.column_count} distinct columns.`);
console.log('This is a requirements trace, not a deployable schema; types, constraints, defaults, relationships and authorization still require review.');
