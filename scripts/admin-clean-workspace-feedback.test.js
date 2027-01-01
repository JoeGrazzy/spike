import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
const header = readFileSync(new URL('../js/spike-header-templates.js', import.meta.url), 'utf8');
const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('admin workspace removes the requested clutter while retaining all six destinations', () => {
  for (const text of ['Find an admin tool', 'Find admin tools…', 'OWNER CONTROL', 'SPIKE · ADMINISTRATION', 'Overview dashboard', 'Your platform at a glance', 'Secure owner statistics', 'Registration period', 'Platform overview refreshed', 'adminUpdated', 'Updated ${new Date']) {
    assert.ok(!html.includes(text) && !header.includes(text) && !controller.includes(text), `obsolete admin text removed: ${text}`);
  }
  assert.match(header, /Administration workspace/);
  for (const value of ['overview', 'users', 'finance', 'gifts', 'moderation', 'security']) {
    assert.match(html, new RegExp(`<option value="${value}"`));
  }
  assert.match(controller, /adminWorkspaceSelect.*addEventListener\('change'/);
});

test('admin action feedback uses the shared centred SPIKE notification service', () => {
  assert.match(controller, /window\.spikePremiumToast\(text, type\)/);
  assert.doesNotMatch(controller, /getElementById\('adminStatus'\)/);
  assert.match(controller, /function setFinancialStatus[\s\S]*?setStatus\(message\)/);
  assert.match(controller, /function setPurchaseStatus[\s\S]*?setStatus\(message\)/);
  assert.match(controller, /function setPhase14Status[\s\S]*?setStatus\(message\)/);
});


test('admin purchase and audit action feedback never creates duplicate or button-adjacent success dialogs', () => {
  assert.doesNotMatch(controller, /spikeDialog\?\.(?:success|error)\(/);
  assert.ok(controller.includes('setStatus(`Exported ${rows.length.toLocaleString()} loaded audit record(s).`);'));
  assert.match(controller, /function setPurchaseStatus[\s\S]*?setStatus\(message\)/);
});

test('workspace backend errors use the same centred SPIKE notification service', () => {
  for (const helper of [
    'setAuditStatus', 'setEnforcementStatus', 'setVerifiedActivityStatus',
    'setVerificationStatus', 'setFinancialStatus', 'setPurchaseStatus', 'setPhase14Status'
  ]) {
    const start = controller.indexOf(`function ${helper}(`);
    assert.notEqual(start, -1, `${helper} exists`);
    const next = controller.indexOf('\n}', start);
    const body = controller.slice(start, next === -1 ? controller.length : next + 2);
    assert.match(body, /setStatus\(message,\s*true\)/, `${helper} routes errors centrally`);
  }
  assert.match(controller, /timelineStatus\.textContent='';setStatus\(e\.message\|\|'Timeline refresh failed\.',true\)/);
});
