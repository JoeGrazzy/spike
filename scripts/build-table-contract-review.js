import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const supabaseDir = path.join(root, 'supabase');
const contract = JSON.parse(fs.readFileSync(path.join(supabaseDir, 'FRESH_BASELINE_CONTRACT_V1.json'), 'utf8'));
const columns = JSON.parse(fs.readFileSync(path.join(supabaseDir, 'FRESH_DATABASE_COLUMN_CONTRACT.json'), 'utf8'));
const rls = JSON.parse(fs.readFileSync(path.join(supabaseDir, 'FRESH_RLS_SECURITY_MATRIX_V1.json'), 'utf8'));
const rpc = JSON.parse(fs.readFileSync(path.join(supabaseDir, 'SPIKE_RPC_CONTRACT_MATRIX.json'), 'utf8'));
const inventory = JSON.parse(fs.readFileSync(path.join(supabaseDir, 'SPIKE_DATABASE_CONTRACT_INVENTORY.json'), 'utf8'));

const names = Object.keys(inventory.table_references).sort();
const lines = [
  '# SPIKE table contract review — source-backed inventory',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Scope and safety',
  '',
  'This is a source-backed review index, not deployable SQL. It consolidates frontend-selected/filter/order columns, source locations, table-level RLS intent, and the current fresh-baseline contract status. Frontend call sites do not establish PostgreSQL types, nullability, defaults, primary keys, foreign keys, check constraints, indexes, grants, or trigger behavior. Those fields remain explicitly unresolved until authoritative schema and feature contracts are reviewed.',
  '',
  `- Frontend table references: **${names.length}**` ,
  `- Distinct frontend column references: **${columns.column_count}**`,
  `- Table definitions currently present in active migrations: **${JSON.parse(fs.readFileSync(path.join(supabaseDir, 'FRESH_BASELINE_COVERAGE_AUDIT_2027-01-02.json'), 'utf8')).active_migration_table_definitions.length}**`,
  `- RPC call names: **${rpc.referenced_rpc_count}**`,
  '',
  '## Per-table contracts',
  ''
];
for (const name of names) {
  const t = contract.tables[name] ?? {};
  const c = columns.tables[name] ?? {};
  const r = rls.tables[name] ?? {};
  const fieldNames = Object.keys(c.columns ?? t.columns ?? {}).sort();
  lines.push(`### \`${name}\``,'');
  lines.push(`- Frontend references: ${t.frontend_reference_count ?? 'not recorded'}`);
  lines.push(`- RLS intent: ${r.policy_design ?? 'not yet specified'}`);
  lines.push(`- RLS status: ${r.status ?? 'not reviewed'}`);
  lines.push(`- Migration status: ${t.migration_status ?? 'not recorded'}`);
  lines.push(`- Primary key: ${t.primary_key ?? 'UNRESOLVED'}`);
  lines.push(`- Foreign keys: ${t.foreign_keys ?? 'UNRESOLVED'}`);
  lines.push(`- Constraints: ${t.constraints ?? 'UNRESOLVED'}`);
  lines.push(`- Indexes: ${t.indexes ?? 'UNRESOLVED'}`);
  lines.push('');
  if (fieldNames.length) {
    lines.push('| Column | Type / nullability / default | Evidence |','|---|---|---|');
    for (const field of fieldNames) {
      const item = (c.columns ?? t.columns ?? {})[field] ?? {};
      const evidence = (item.evidence ?? []).map(e => `${e.file}:${e.line}`).join('<br>');
      const status = [item.type ?? 'UNRESOLVED', item.nullability ?? 'UNRESOLVED', item.default ?? 'UNRESOLVED'].join(' / ');
      lines.push(`| \`${field}\` | ${status} | ${evidence || 'No source location recorded'} |`);
    }
    lines.push('');
  } else {
    lines.push('_No column projection evidence was available in the generated contract._','');
  }
}
lines.push('## Deployment gate','',
  'No table in this review is approved for deployment merely because it appears in frontend code. Before a fresh baseline can be applied, every table needs a reviewed type/nullability/default contract, primary and foreign keys, check/unique constraints, indexes, ownership semantics, RLS policies, API grants, and integration tests. RPC contracts must independently define exact signatures, return shapes, authorization, grants, side effects, and idempotency where relevant. The baseline must then pass a disposable clean-install test and cross-user security tests.','');
const out = path.join(supabaseDir, 'FRESH_TABLE_CONTRACT_REVIEW_2027-01-02.md');
fs.writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${path.relative(root, out)} (${names.length} tables, ${columns.column_count} columns).`);
