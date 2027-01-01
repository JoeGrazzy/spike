import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');
const overviewCss = await readFile(new URL('../css/spike-admin-overview.css', import.meta.url), 'utf8');
const layoutCss = await readFile(new URL('../css/spike-admin-layout.css', import.meta.url), 'utf8');

test('Admin presentation is maintained in dedicated stylesheets, not embedded page styles', () => {
  assert.doesNotMatch(html, /<style\b/i);
  assert.equal((html.match(/css\/spike-admin-overview\.css/g) || []).length, 1);
  assert.equal((html.match(/css\/spike-admin-layout\.css/g) || []).length, 1);
  assert.ok(html.indexOf('css/spike-admin-overview.css') < html.indexOf('css/spike-theme-bootstrap.js') || html.indexOf('css/spike-theme-bootstrap.js') === -1);
  assert.ok(overviewCss.includes('#adminMetrics'));
  assert.ok(overviewCss.includes('.admin-metric-dialog'));
  assert.ok(layoutCss.includes('.admin-tabs'));
  assert.ok(layoutCss.includes('.user-workspace'));
});

test('Admin desktop/mobile layout keeps responsive and reduced-motion safeguards', () => {
  assert.match(layoutCss, /@media\s*\(max-width:\s*760px\)/);
  assert.match(layoutCss, /@media\s*\(max-width:\s*430px\)/);
  assert.match(layoutCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(layoutCss, /min-width:\s*0/);
});


test('Admin workspace navigation exposes valid controlled views and accessible focus targets', () => {
  const nav = html.match(/<nav class="admin-tabs"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.match(nav, /aria-label="Admin workspaces"/);
  assert.match(nav, /id="adminWorkspaceHint"/);
  const buttons = [...nav.matchAll(/<button[^>]*data-view="([^"]+)"[^>]*aria-controls="([^"]+)"/g)];
  assert.equal(buttons.length, 6);
  assert.equal(new Set(buttons.map(([, key]) => key)).size, 6);
  for (const [, , targets] of buttons) {
    for (const id of targets.split(/\s+/)) assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(layoutCss, /\.admin-tab:focus-visible/);
  assert.match(layoutCss, /min-height:48px/);
});
