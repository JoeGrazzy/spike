import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceRoots = ['js'];
const extensions = new Set(['.js', '.html']);
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (extensions.has(path.extname(full))) files.push(full);
  }
}
for (const dir of sourceRoots) walk(path.join(root, dir));
for (const name of fs.readdirSync(root)) {
  const full = path.join(root, name);
  if (fs.statSync(full).isFile() && extensions.has(path.extname(full))) files.push(full);
}

function findCallEnd(source, openIndex) {
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = openIndex; i < source.length; i++) {
    const c = source[i], n = source[i + 1];
    if (lineComment) { if (c === '\n') lineComment = false; continue; }
    if (blockComment) { if (c === '*' && n === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && n === '/') { lineComment = true; i++; continue; }
    if (c === '/' && n === '*') { blockComment = true; i++; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return i;
  }
  return -1;
}
function splitTopLevel(source, start, end) {
  let paren = 0, brace = 0, bracket = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = start; i < end; i++) {
    const c = source[i], n = source[i + 1];
    if (lineComment) { if (c === '\n') lineComment = false; continue; }
    if (blockComment) { if (c === '*' && n === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && n === '/') { lineComment = true; i++; continue; }
    if (c === '/' && n === '*') { blockComment = true; i++; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '(') paren++; else if (c === ')') paren--;
    else if (c === '{') brace++; else if (c === '}') brace--;
    else if (c === '[') bracket++; else if (c === ']') bracket--;
    else if (c === ',' && paren === 0 && brace === 0 && bracket === 0) return i;
  }
  return -1;
}

const calls = [];
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const pattern = /\.rpc\s*\(\s*(['"])([a-zA-Z0-9_]+)\1\s*,?/g;
  let match;
  while ((match = pattern.exec(source))) {
    const open = source.indexOf('(', match.index);
    const end = findCallEnd(source, open);
    if (end < 0) continue;
    const firstArgStart = match.index + match[0].lastIndexOf(match[2]) + match[2].length + 1;
    const comma = source.indexOf(',', firstArgStart);
    let args = null;
    if (comma >= 0 && comma < end) {
      const raw = source.slice(comma + 1, end).trim();
      args = raw || null;
    }
    const line = source.slice(0, match.index).split('\n').length;
    calls.push({ name: match[2], file: path.relative(root, file).replaceAll('\\', '/'), line, argument_expression: args, evidence_only: true });
    pattern.lastIndex = end + 1;
  }
}
calls.sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file) || a.line - b.line);
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_RPC_CONTRACT_MATRIX.json'), 'utf8'));
const names = [...new Set(calls.map(x => x.name))].sort();
const expected = inventory.rpcs.map(x => x.name).sort();
const output = {
  generated_on: new Date().toISOString(),
  purpose: 'Raw frontend RPC callsite evidence only. Argument expressions are not verified PostgreSQL signatures or behavioral contracts.',
  distinct_rpc_count: names.length,
  callsite_count: calls.length,
  inventory_name_count: expected.length,
  missing_from_callsite_scan: expected.filter(x => !names.includes(x)),
  unexpected_in_callsite_scan: names.filter(x => !expected.includes(x)),
  calls
};
fs.writeFileSync(path.join(root, 'supabase/FRESH_RPC_CALLSITE_EVIDENCE.json'), JSON.stringify(output, null, 2) + '\n');
console.log(`RPC callsite evidence generated: ${names.length} distinct RPCs, ${calls.length} callsites. No SQL signatures inferred.`);
