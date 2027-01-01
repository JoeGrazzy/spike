import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = readSpikePage('admin.html');
const controller = fs.readFileSync('js/spike-admin-controller.js', 'utf8');
const css = fs.readFileSync('css/spike-admin-hybrid.css', 'utf8');

test('Admin uses a compact accessible workspace selector instead of command-search clutter', () => {
  assert.match(html, /id="adminWorkspaceSelect"/);
  for (const value of ['overview', 'users', 'finance', 'gifts', 'moderation', 'security']) assert.match(html, new RegExp(`<option value="${value}"`));
  assert.doesNotMatch(html, /adminToolSearch|adminToolResults|OWNER CONTROL/);
  assert.match(controller, /adminWorkspaceSelect.*addEventListener\('change'/);
  assert.equal((html.match(/css\/spike-admin-hybrid\.css/g) || []).length, 1);
});

test('dashboard quick actions target existing admin workspaces only', () => {
  const targets = [...html.matchAll(/data-admin-target="([^"]+)"/g)].map(match => match[1]);
  assert.ok(targets.length >= 6);
  for (const target of targets) assert.match(html, new RegExp(`id="${target}"`), `missing quick action target ${target}`);
  assert.match(controller, /document\.querySelectorAll\('\[data-admin-target\]'\)/);
  assert.match(controller, /jumpToAdminTarget\(button\.dataset\.adminTarget\)/);
});

test('quick-action destinations still resolve to existing admin sections', () => {
  assert.match(controller, /const aliases = \{ enforcement: 'users', verification: 'finance'/);
  assert.match(controller, /target\.scrollIntoView/);
});

test('hybrid quick actions remain responsive and respect reduced motion', () => {
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /@media\(max-width:360px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.admin-quick-action:focus-visible/);
});
