import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const dir = path.join(root, 'supabase');
const evidence = JSON.parse(fs.readFileSync(path.join(dir, 'FRESH_RPC_CALLSITE_EVIDENCE.json'), 'utf8'));
const grouped = new Map();
for (const call of evidence.calls) {
  const item = grouped.get(call.name) ?? { calls: [], keys: new Set() };
  item.calls.push(call);
  // Extract literal object property labels only; do not infer value types or SQL signatures.
  for (const match of (call.argument_expression ?? '').matchAll(/(?:^|[,{\s])([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g)) item.keys.add(match[1]);
  grouped.set(call.name, item);
}
const lines = [
  '# SPIKE RPC argument evidence — frontend callsites only', '',
  `Generated: ${new Date().toISOString()}`, '',
  'This report groups literal argument-property names observed at frontend `supabase.rpc(...)` callsites. It does not establish PostgreSQL parameter types, defaults, overload resolution, return types, authorization, grants, side effects, or correctness. Dynamic/spread expressions may not be fully represented.', '',
  `- Distinct RPC names: **${grouped.size}**`,
  `- Call sites: **${evidence.callsite_count}**`,
  `- Inventory/callsite name mismatches: **${evidence.missing_from_callsite_scan.length + evidence.unexpected_in_callsite_scan.length}**`, '',
  '## Per-RPC observed argument keys', ''
];
for (const [name, item] of [...grouped.entries()].sort(([a],[b]) => a.localeCompare(b))) {
  const keys = [...item.keys].sort();
  lines.push(`### \`${name}\``, '', `- Call sites: ${item.calls.length}`, `- Observed literal keys: ${keys.length ? keys.map(k => `\`${k}\``).join(', ') : '_No literal keys detected_'}`, '');
  lines.push('| Source | Line | Argument expression |', '|---|---:|---|');
  for (const c of item.calls) lines.push(`| ${c.file} | ${c.line} | \`${(c.argument_expression ?? 'No argument expression captured').replaceAll('`','\\`').replaceAll('\n',' ')}\` |`);
  lines.push('');
}
lines.push('## Signature acceptance gate', '',
  'For each RPC, the reviewed backend contract must independently define exact schema/name/parameter types/defaults, return type and nullability, execution mode, authorization predicates, grants (including PUBLIC revocation where required), search_path safety for privileged functions, data side effects, error behavior, and idempotency/concurrency semantics. Only then should frontend callers be typed or changed and integration-tested.', '');
const out = path.join(dir, 'FRESH_RPC_ARGUMENT_EVIDENCE_2027-01-02.md');
fs.writeFileSync(out, lines.join('\n'));
if (grouped.size !== 74 || evidence.callsite_count !== 86 || evidence.missing_from_callsite_scan.length || evidence.unexpected_in_callsite_scan.length) {
  throw new Error('RPC argument evidence inventory mismatch; expected 74 names / 86 calls / no name drift.');
}
console.log(`Wrote ${path.relative(root, out)} (${grouped.size} RPCs, ${evidence.callsite_count} callsites).`);
