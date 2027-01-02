import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const evidence = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_RPC_CALLSITE_EVIDENCE.json'), 'utf8'));
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_RPC_CONTRACT_MATRIX.json'), 'utf8'));

test('RPC callsite evidence covers every inventoried frontend RPC without inventing signatures', () => {
  assert.equal(evidence.distinct_rpc_count, inventory.referenced_rpc_count);
  assert.equal(evidence.inventory_name_count, inventory.referenced_rpc_count);
  assert.deepEqual(evidence.missing_from_callsite_scan, []);
  assert.deepEqual(evidence.unexpected_in_callsite_scan, []);
  assert.match(evidence.purpose, /not verified PostgreSQL signatures/);
});

test('every RPC callsite has a traceable source location and evidence-only marker', () => {
  assert.ok(evidence.callsite_count >= evidence.distinct_rpc_count);
  for (const call of evidence.calls) {
    assert.match(call.name, /^[a-z][a-z0-9_]+$/);
    assert.ok(Number.isInteger(call.line) && call.line > 0);
    assert.equal(call.evidence_only, true);
    assert.ok(fs.existsSync(path.join(root, call.file)), `missing source ${call.file}`);
  }
});

test('RPC callsite evidence retains argument expressions as raw source, not inferred types', () => {
  const callsWithArgs = evidence.calls.filter(call => call.argument_expression !== null);
  assert.ok(callsWithArgs.length > 0);
  assert.ok(callsWithArgs.every(call => typeof call.argument_expression === 'string'));
  assert.match(evidence.purpose, /Raw frontend RPC callsite evidence only/);
});
