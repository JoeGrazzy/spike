import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const contract = JSON.parse(fs.readFileSync(new URL('../supabase/FRESH_PROFILES_READ_CONTRACT.json', import.meta.url), 'utf8'));

test('profile read contract inventories direct profile projections with source evidence', () => {
  assert.ok(contract.direct_read_count > 0);
  assert.ok(contract.distinct_projection_count > 0);
  for (const read of contract.reads) {
    assert.ok(read.file && fs.existsSync(new URL(`../${read.file}`, import.meta.url)));
    assert.ok(Number.isInteger(read.line) && read.line > 0);
    assert.ok(Array.isArray(read.projection) && read.projection.length > 0);
  }
});

test('no public profile query uses a wildcard projection', () => {
  assert.equal(contract.wildcard_read_count, 0, 'A wildcard profiles read bypasses the intended public/private field boundary.');
});


test('public-facing profile reads do not request privileged moderation or role fields', () => {
  assert.deepEqual(contract.public_reads_with_restricted_columns, [], 'Public-facing profile reads must never request role, account status, or suspension metadata.');
});

test('every direct profile read has an explicit access-intent classification', () => {
  for (const read of contract.reads) {
    assert.ok(['public-facing', 'administrative', 'self-or-session', 'unclassified'].includes(read.access_intent));
    assert.ok(Array.isArray(read.restricted_columns));
  }
  assert.equal(contract.access_intent_counts['unclassified'], 0, 'New profile read call sites must be classified before acceptance.');
});
