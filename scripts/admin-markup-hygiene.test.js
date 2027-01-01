import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');
const layoutCss = await readFile(new URL('../css/spike-admin-layout.css', import.meta.url), 'utf8');
const errorReporter = await readFile(new URL('../js/spike-admin-error-reporting.js', import.meta.url), 'utf8');

test('Admin page keeps presentation in CSS modules instead of inline style attributes', () => {
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.doesNotMatch(html, /class="[^"]*"\s+class="/i, 'elements must not contain duplicate class attributes');
  assert.match(layoutCss, /\.admin-spacing-top-12\s*\{/);
  assert.match(layoutCss, /\.admin-spacing-top-18\s*\{/);
  assert.match(layoutCss, /\.admin-finance-control-panel\s*\{/);
});

test('Admin runtime error reporting is a dedicated script, not an embedded script block', () => {
  assert.doesNotMatch(html, /<script\s*>[\s\S]*?<\/script>/i);
  assert.match(html, /js\/spike-admin-error-reporting\.js/);
  assert.match(errorReporter, /unhandledrejection/);
  assert.match(errorReporter, /addEventListener\('error'/);
});

test('Admin SVG favicon cache-buster is not duplicated', () => {
  assert.doesNotMatch(html, /icon\.svg\?[^" ]*(?:\?v=|&v=)[^" ]*brand-v1[^" ]*brand-v1/);
});
