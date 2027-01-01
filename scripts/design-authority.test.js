import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const pages = readdirSync(root).filter(name => name.endsWith('.html'));

test('every SPIKE page loads the shared design authority and modern interaction layer', () => {
  assert.equal(pages.length, 33, 'review design coverage when the page inventory changes');
  for (const page of pages) {
    const html = readFileSync(new URL(page, root), 'utf8');
    assert.match(html, /css\/spike-design-authority\.css\?v=20270101-design-v1/, `${page} is missing the shared design authority`);
    if (page !== 'index.html') assert.match(html, /css\/spike-modern-finish\.css(?:\?v=[^"']+)?/, `${page} is missing the shared interaction/accessibility layer`);
    assert.ok(html.indexOf('spike-design-authority.css') < html.indexOf('</head>'), `${page} must load design authority in the head`);
  }
});

test('shared design authority styles registered headers without replacing page layout or behavior', () => {
  const css = readFileSync(new URL('css/spike-design-authority.css', root), 'utf8');
  assert.match(css, /data-spike-primary-header="true"/);
  assert.match(css, /--spike-glass/);
  assert.match(css, /data-spike-style="2"/);
  assert.match(css, /prefers-reduced-transparency/);
  assert.doesNotMatch(css, /position\s*:\s*(?:fixed|sticky)/);
  assert.doesNotMatch(css, /height\s*:/);
});
