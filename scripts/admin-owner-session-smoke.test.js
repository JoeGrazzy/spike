import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const smoke = readFileSync(new URL('./admin-owner-session-smoke.mjs', import.meta.url), 'utf8');

test('owner-session smoke test verifies the authenticated owner identity and AAL2 before Admin access', () => {
  assert.match(smoke, /auth\/v1\/user/);
  assert.match(smoke, /eletexjoeytex@gmail\.com/);
  assert.match(smoke, /claims\.aal !== 'aal2'/);
  assert.match(smoke, /claims\.sub !== user\.id/);
  assert.match(smoke, /profiles\?select=id,role,account_status/);
  assert.match(smoke, /profiles\[0\]\.account_status !== 'active'/);
  assert.match(smoke, /profiles\[0\]\.role !== 'admin'/);
});

test('owner-session smoke test exercises the actual owner/MFA-guarded Admin overview RPC', () => {
  assert.match(smoke, /spike_admin_get_platform_overview/);
  assert.match(smoke, /p_today_start/);
  assert.match(smoke, /p_today_end/);
  assert.match(smoke, /overviewResponse\.ok/);
});
