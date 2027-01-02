import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const report = readFileSync(new URL('../SPIKE_ACCOUNT_IMMEDIATE_DELETE_2027-01-02.md', import.meta.url), 'utf8');

test('Admin immediate delete confirms completion and exposes blockers honestly', () => {
  assert.match(controller, /Delete user permanently/);
  assert.match(controller, /The server did not confirm permanent deletion/);
  assert.match(controller, /Immediate deletion is blocked/);
  assert.doesNotMatch(controller, /Start permanent deletion review|spike_admin_request_account_deletion/);
});

test('immediate erasure constraints and release state are documented', () => {
  assert.match(report, /synchronous/);
  assert.match(report, /financial|shared|Storage/i);
  assert.match(report, /active owner profile, AAL2\/MFA/i);
  assert.match(report, /deployed to the production Supabase project/i);
  assert.match(report, /Cloudflare setup deploys through its Git integration/i);
});
