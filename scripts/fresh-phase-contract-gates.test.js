import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = name => JSON.parse(fs.readFileSync(path.join(here, '..', 'supabase', name), 'utf8'));

test('fresh database contract covers all 26 tables and 74 RPC references without inventing SQL semantics', () => {
  const contract = read('FRESH_BASELINE_CONTRACT_V1.json');
  assert.equal(contract.table_count, 26);
  assert.equal(Object.keys(contract.tables).length, 26);
  assert.equal(Object.keys(contract.rpc_contracts).length, 74);
  const columnCount = Object.values(contract.tables).reduce((sum, table) => sum + Object.keys(table.columns).length, 0);
  assert.equal(columnCount, 169);
  for (const table of Object.values(contract.tables)) {
    for (const column of Object.values(table.columns)) {
      assert.equal(column.type, 'UNRESOLVED');
      assert.ok(Array.isArray(column.evidence));
      assert.ok(column.evidence.length > 0);
    }
    assert.equal(table.rls, 'NOT_APPROVED');
  }
  assert.match(contract.deployment_gate, /^BLOCKED_/);
});

test('fresh RLS matrix blocks blanket public access and keeps unknown policies unapproved', () => {
  const matrix = read('FRESH_RLS_SECURITY_MATRIX_V1.json');
  assert.equal(Object.keys(matrix.tables).length, 26);
  assert.match(matrix.tables.profiles.policy_design, /No broad SELECT/i);
  assert.match(matrix.tables.wallet_ledger.policy_design, /immutable append-only/i);
  assert.match(matrix.tables.messages.policy_design, /conversation members/i);
  for (const table of Object.values(matrix.tables)) {
    assert.equal(table.rls_enabled_before_grants, true);
    assert.equal(table.policy_sql, 'NOT_AUTHORED');
    assert.equal(table.status, 'BLOCKED_NOT_APPROVED');
  }
  assert.match(matrix.deployment_gate, /^BLOCKED_/);
});

test('Storage and Edge Function contracts preserve private data and fail-closed erasure', () => {
  const services = read('FRESH_SERVICES_CONTRACT_V1.json');
  assert.deepEqual(Object.keys(services.storage_buckets).sort(), ['avatars', 'chat-attachments', 'identity-documents', 'post-media']);
  assert.equal(services.storage_buckets['chat-attachments'].visibility, 'PRIVATE');
  assert.match(services.storage_buckets['chat-attachments'].observed_object_path, /^\{auth\.uid\(\)\}/);
  assert.equal(services.storage_buckets['identity-documents'].visibility, 'PRIVATE');
  assert.match(services.storage_buckets['post-media'].status, /CONFLICTING/);
  assert.equal(services.edge_functions['spike-account-erasure'].execution_enabled, false);
  assert.equal(services.edge_functions['spike-account-erasure'].deployment_status, 'DO_NOT_DEPLOY_AS_WORKING_ERASURE_SERVICE');
  assert.match(services.deployment_gate, /^BLOCKED_/);
});
