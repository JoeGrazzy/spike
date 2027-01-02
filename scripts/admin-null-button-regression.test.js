import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('owner verification action captures its button before awaiting the reason dialog', () => {
  const start = controller.indexOf("addAction(user.is_verified ? 'Remove verified badge'");
  const end = controller.indexOf("const changeAccountStatus", start);
  const handler = controller.slice(start, end);
  assert.ok(start >= 0 && end > start, 'verification action handler exists');
  assert.match(handler, /const button\s*=\s*event\.currentTarget;[\s\S]*?await window\.spikeDialog\.prompt/);
  assert.doesNotMatch(handler, /await window\.spikeDialog\.prompt[\s\S]*?event\.currentTarget/);
});

test('immediate deletion captures its button before awaiting exact username confirmation', () => {
  const start = controller.indexOf("addAction('Delete user permanently'");
  const end = controller.indexOf("const profileLink", start);
  const handler = controller.slice(start, end);
  assert.ok(start >= 0 && end > start, 'immediate deletion handler exists');
  assert.match(handler, /const button\s*=\s*event\.currentTarget;[\s\S]*?await window\.spikeDialog\.prompt/);
  assert.doesNotMatch(handler, /await window\.spikeDialog\.prompt[\s\S]*?event\.currentTarget/);
  assert.match(handler, /supabase\.functions\.invoke\('spike-account-erasure'/);
});

test('optional gift controls are checked before setting disabled state', () => {
  assert.match(controller, /const giftsToggle\s*=\s*\$\('phase14DisableGifts'\);\s*if\s*\(giftsToggle\)\s*\{\s*giftsToggle\.disabled/);
});

test('admin controller independently verifies MFA before binding admin operations', () => {
  const initStart = controller.indexOf('async function init()');
  const firstBinding = controller.indexOf("$('adminWorkspaceSelect')?.addEventListener", initStart);
  const init = controller.slice(initStart, firstBinding);
  assert.ok(initStart >= 0 && firstBinding > initStart, 'admin init and operation binding exist');
  assert.match(init, /getAuthenticatorAssuranceLevel\(\)/);
  assert.match(init, /assurance\?\.nextLevel === 'aal2'[\s\S]*?assurance\?\.currentLevel !== 'aal2'/);
  assert.match(init, /location\.replace\(`mfa\.html\?next=/);
});

test('admin controller does not start dashboard data loading before owner and MFA checks', () => {
  const initStart = controller.indexOf('async function init()');
  const loadOverview = controller.indexOf('await withTimeout(loadOverview()', initStart);
  const mfaCheck = controller.indexOf('getAuthenticatorAssuranceLevel()', initStart);
  assert.ok(initStart >= 0 && mfaCheck > initStart && loadOverview > mfaCheck);
});

test('gift controls can both pause and re-enable gifting based on the confirmed server state', () => {
  assert.match(controller, /let phase14GiftsEnabled = false/);
  assert.match(controller, /phase14GiftsEnabled = data\.gifts_enabled === true/);
  assert.match(controller, /giftsToggle\.textContent=phase14GiftsEnabled\?'Pause gifting':'Enable gifting'/);
  assert.match(controller, /setPhase14Gifts\(!phase14GiftsEnabled\)/);
  assert.match(controller, /phase14GiftsEnabled !== enabled/);
});
