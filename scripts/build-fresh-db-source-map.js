import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const ignored = new Set(['node_modules', '.git', 'dist', 'coverage']);
const sourceExtensions = new Set(['.js', '.mjs', '.cjs', '.html']);
const patterns = {
  table: /\.from\(\s*(['"])([^'"]+)\1\s*\)/g,
  rpc: /\.rpc\(\s*(['"])([^'"]+)\1/g,
  storage: /\.storage\.from\(\s*(['"])([^'"]+)\1\s*\)/g,
};
const storageNames = new Set(['avatars', 'chat-attachments', 'identity-documents', 'post-media']);
const refs = { table: {}, rpc: {}, storage: {} };
let sourceFilesScanned = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) walk(path.join(dir, entry.name));
      continue;
    }
    const file = path.join(dir, entry.name);
    if (!sourceExtensions.has(path.extname(file).toLowerCase())) continue;
    sourceFilesScanned++;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const [kind, pattern] of Object.entries(patterns)) {
        pattern.lastIndex = 0;
        for (const match of line.matchAll(pattern)) {
          const name = match[2];
          if (kind === 'table' && storageNames.has(name)) continue;
          (refs[kind][name] ??= []).push({ file: path.relative(root, file).replaceAll(path.sep, '/'), line: index + 1, source: line.trim().slice(0, 240) });
        }
      }
    });
  }
}

walk(root);
for (const group of Object.values(refs)) {
  for (const name of Object.keys(group)) group[name].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json'), 'utf8'));
const expected = {
  table: Object.keys(inventory.table_references).sort(),
  rpc: Object.keys(inventory.rpc_references).sort(),
  storage: Object.keys(inventory.storage_bucket_references).sort(),
};
const actual = Object.fromEntries(Object.entries(refs).map(([kind, values]) => [kind, Object.keys(values).sort()]));
const diff = Object.fromEntries(Object.keys(expected).map(kind => [kind, {
  missing_from_source_scan: expected[kind].filter(name => !actual[kind].includes(name)),
  missing_from_inventory: actual[kind].filter(name => !expected[kind].includes(name)),
}]));
const report = { generated_at: new Date().toISOString(), source_files_scanned: sourceFilesScanned, counts: Object.fromEntries(Object.entries(refs).map(([kind, values]) => [kind, Object.keys(values).length])), inventory_diff: diff, references: refs };
fs.writeFileSync(path.join(root, 'supabase/FRESH_DATABASE_SOURCE_MAP.json'), `${JSON.stringify(report, null, 2)}\n`);
const hasDrift = Object.values(diff).some(group => group.missing_from_source_scan.length || group.missing_from_inventory.length);
console.log(`Fresh database source map generated: ${sourceFilesScanned} source files; ${report.counts.table} tables, ${report.counts.rpc} RPCs, ${report.counts.storage} Storage buckets.`);
if (hasDrift) {
  console.error('Source-map inventory drift detected:', JSON.stringify(diff));
  process.exitCode = 1;
} else {
  console.log('Source-map names match the checked-in feature inventory. This proves reference coverage only, not schema correctness.');
}
