import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = readSpikePage('admin.html');
const controller = fs.readFileSync('js/spike-admin-controller.js', 'utf8');
const css = fs.readFileSync('css/spike-admin-hybrid.css', 'utf8');

test('hybrid Admin command search is present, accessible, and styled once', () => {
  assert.match(html, /id="adminToolSearch"[^>]*type="search"/);
  assert.match(html, /id="adminToolResults"[^>]*role="listbox"/);
  assert.equal((html.match(/css\/spike-admin-hybrid\.css/g) || []).length, 1);
  assert.match(controller, /function setupAdminToolSearch\(\)/);
  assert.match(controller, /ADMIN_TOOL_DESTINATIONS/);
  assert.match(controller, /event\.key === 'Escape'/);
  assert.match(css, /\.admin-command-results\[hidden\]\{display:none!important\}/);
});

test('dashboard quick actions target existing admin workspaces only', () => {
  const targets = [...html.matchAll(/data-admin-target="([^"]+)"/g)].map(match => match[1]);
  assert.ok(targets.length >= 6);
  for (const target of targets) assert.match(html, new RegExp(`id="${target}"`), `missing quick action target ${target}`);
  assert.match(controller, /document\.querySelectorAll\('\[data-admin-target\]'\)/);
  assert.match(controller, /jumpToAdminTarget\(button\.dataset\.adminTarget\)/);
});

test('admin tool destinations resolve only to existing admin sections or workspaces', () => {
  const destinations = [...controller.matchAll(/target: '([^']+)'/g)].map(match => match[1]);
  assert.ok(destinations.length >= 10);
  for (const target of destinations) assert.match(html, new RegExp(`id="${target}"`), `missing searchable destination ${target}`);
  assert.match(controller, /const aliases = \{ enforcement: 'users', verification: 'finance'/);
  assert.match(controller, /target\.scrollIntoView/);
});

test('hybrid quick actions remain responsive and respect reduced motion', () => {
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /@media\(max-width:360px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.admin-quick-action:focus-visible/);
});
