import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const contract = JSON.parse(fs.readFileSync(new URL('../supabase/FRESH_DATABASE_COLUMN_CONTRACT.json', import.meta.url), 'utf8'));

test('frontend column contract covers all 26 inventoried application tables', () => {
  assert.equal(contract.table_count, 26);
  assert.deepEqual(Object.keys(contract.tables).sort(), Object.keys(JSON.parse(fs.readFileSync(new URL('../supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json', import.meta.url), 'utf8')).table_references).sort());
  assert.ok(contract.column_count >= 150);
});

test('every inferred column has traceable source evidence and is explicitly non-authoritative', () => {
  assert.match(contract.purpose, /not a complete schema definition/i);
  for (const [table, entry] of Object.entries(contract.tables)) {
    assert.ok(entry.columns, `${table} has columns object`);
    for (const [column, value] of Object.entries(entry.columns)) {
      assert.match(column, /^[a-zA-Z_][\w]*$/);
      assert.ok(value.evidence.length, `${table}.${column} has evidence`);
      for (const item of value.evidence) {
        assert.ok(fs.existsSync(new URL(`../${item.file}`, import.meta.url)), item.file);
        assert.ok(Number.isInteger(item.line) && item.line > 0);
      }
    }
  }
});
