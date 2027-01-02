import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const map = JSON.parse(fs.readFileSync(new URL('../supabase/FRESH_DATABASE_SOURCE_MAP.json', import.meta.url), 'utf8'));

test('fresh database source map covers every inventoried table, RPC and Storage bucket', () => {
  assert.equal(map.counts.table, 26);
  assert.equal(map.counts.rpc, 74);
  assert.equal(map.counts.storage, 4);
  for (const group of Object.values(map.inventory_diff)) {
    assert.deepEqual(group.missing_from_source_scan, []);
    assert.deepEqual(group.missing_from_inventory, []);
  }
});

test('every source-map reference points to an existing file and a valid line', () => {
  for (const group of Object.values(map.references)) {
    for (const entries of Object.values(group)) {
      assert.ok(entries.length > 0);
      for (const entry of entries) {
        assert.ok(fs.existsSync(new URL(`../${entry.file}`, import.meta.url)), entry.file);
        assert.ok(Number.isInteger(entry.line) && entry.line > 0);
        assert.ok(typeof entry.source === 'string' && entry.source.length > 0);
      }
    }
  }
});
