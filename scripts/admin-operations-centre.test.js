import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/spike-admin-operations.css', import.meta.url), 'utf8');
const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Admin page uses the replacement Operations Centre shell and one six-workspace navigation', () => {
  assert.match(html, /Admin Operations Centre/);
  assert.match(html, /class="admin-ops-layout"/);
  assert.match(html, /id="adminOpsNav"/);
  assert.equal((html.match(/data-view="(?:overview|users|moderation|finance|gifts|security)"/g) || []).length, 6);
  assert.doesNotMatch(html, /class="admin-tabs(?:\s|"|')/);
  assert.doesNotMatch(html, /Dashboard<\/span>|User management<\/span>|Finance centre<\/span>/);
});

test('replacement navigation retains every existing controller workspace and routes through the same view contract', () => {
  for (const id of ['viewOverview','viewUsers','viewEnforcement','viewVerification','viewPurchases','viewMonetization','viewReports','viewAudit']) {
    assert.match(html, new RegExp(`id="${id}"`), `${id} remains available`);
  }
  assert.match(controller, /document\.querySelectorAll\('\[data-view\]'\)/);
  assert.match(controller, /showView\(button\.dataset\.view\)/);
  assert.match(controller, /adminWorkspaceLabel/);
});

test('Operations Centre provides a keyboard-operable mobile navigation drawer and reduced-motion support', () => {
  assert.match(html, /id="adminNavToggle"[^>]*aria-expanded="false"/);
  assert.match(html, /aria-controls="adminOpsNav"/);
  assert.match(html, /event\.key === 'Escape'/);
  assert.match(css, /\.admin-ops-nav\.is-open\{display:flex\}/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /:focus-visible|outline/);
});

test('new layout stylesheet is loaded once after shared header styles', () => {
  assert.equal((html.match(/css\/spike-admin-operations\.css/g) || []).length, 1);
  assert.ok(html.indexOf('css/spike-header-system.css') < html.indexOf('css/spike-admin-operations.css'));
});
