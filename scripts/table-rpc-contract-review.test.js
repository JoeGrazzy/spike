import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();

test('source-backed table review covers all 26 tables and 169 frontend columns without inventing SQL types', () => {
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json'), 'utf8'));
  const columns = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_DATABASE_COLUMN_CONTRACT.json'), 'utf8'));
  const report = fs.readFileSync(path.join(root, 'supabase/FRESH_TABLE_CONTRACT_REVIEW_2027-01-02.md'), 'utf8');
  assert.equal(Object.keys(inventory.table_references).length, 26);
  assert.equal(columns.column_count, 169);
  assert.match(report, /frontend table references: \*\*26\*\*/i);
  assert.match(report, /distinct frontend column references: \*\*169\*\*/i);
  assert.match(report, /not deployable SQL/i);
  assert.match(report, /UNRESOLVED/);
});

test('RPC argument report covers 74 RPCs and 86 callsites without treating arguments as signatures', () => {
  const evidence = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_RPC_CALLSITE_EVIDENCE.json'), 'utf8'));
  const report = fs.readFileSync(path.join(root, 'supabase/FRESH_RPC_ARGUMENT_EVIDENCE_2027-01-02.md'), 'utf8');
  assert.equal(evidence.distinct_rpc_count, 74);
  assert.equal(evidence.callsite_count, 86);
  assert.equal(evidence.missing_from_callsite_scan.length, 0);
  assert.equal(evidence.unexpected_in_callsite_scan.length, 0);
  assert.match(report, /does not establish PostgreSQL parameter types/i);
  assert.match(report, /Signature acceptance gate/);
});
