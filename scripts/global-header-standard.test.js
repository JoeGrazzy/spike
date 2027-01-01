import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const pages = readdirSync(new URL('../', import.meta.url)).filter(name => name.endsWith('.html'));

test('all 33 pages load the central header stylesheet and controller in dependency order', () => {
  assert.equal(pages.length, 33, 'the page inventory changed; review coverage');
  for (const page of pages) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /css\/spike-header-system\.css\?v=20270101-header-system-v2/, `${page} is missing shared header CSS`);
    assert.ok(html.indexOf('spike-header-config.js') < html.indexOf('spike-header.js'), `${page} loads header scripts in the wrong order`);
  }
});

test('all 33 pages load the lightweight shared-header mount before deferred page controllers', () => {
  for (const page of pages) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /spike-header-templates\.js\?v=20270101-header-system-v2/, `${page} is missing the shared component loader`);
    assert.ok(html.indexOf('spike-header-templates.js') < html.indexOf('</head>'), `${page} must define the component before body parsing`);
  }
});

test('central header stylesheet owns top-edge positioning, safe-area sides and shared tokens', () => {
  const css = readFileSync(new URL('../css/spike-header-system.css', import.meta.url), 'utf8');
  assert.match(css, /position:\s*sticky\s*!important/);
  assert.match(css, /top:\s*0\s*!important/);
  assert.match(css, /env\(safe-area-inset-left/);
  assert.match(css, /env\(safe-area-inset-right/);
  assert.match(css, /data-spike-primary-header/);
  assert.match(css, /spike-header-feed-height:\s*68px/);
});

test('header registry maps page-level headers only and excludes modal/editor headers', () => {
  const config = readFileSync(new URL('../js/spike-header-config.js', import.meta.url), 'utf8');
  for (const selector of ['header.friends-header', 'header.social-top', 'header.room-header', 'header.hc-header', 'header.ref-top']) {
    assert.ok(config.includes(selector), `missing page header registration: ${selector}`);
  }
  assert.doesNotMatch(config, /spike-editor-header|cover-studio-header|msg-picker-head|modal-head/);
});

test('controller resolves the registry by page filename and never guesses another header', () => {
  const js = readFileSync(new URL('../js/spike-header.js', import.meta.url), 'utf8');
  assert.match(js, /location\.pathname\.split\('\/'\)/);
  assert.match(js, /d\.querySelector\(entry\.selector\)/);
  assert.doesNotMatch(js, /querySelector\('body > header'\)/);
});

test('all primary header markup is centralised in shared templates and mounted by page placeholders', () => {
  const config = readFileSync(new URL('../js/spike-header-config.js', import.meta.url), 'utf8');
  const registrations = [...config.matchAll(/"([^\"]+\.html)": \{\s*"selector": "([^\"]+)"/g)];
  assert.equal(registrations.length, 20, 'review the primary-header registry inventory');
  const templateSource = readFileSync(new URL('../js/spike-header-templates.js', import.meta.url), 'utf8');
  const jsonStart = templateSource.indexOf('const templates = ') + 'const templates = '.length;
  const jsonEnd = templateSource.indexOf(';\n  class SpikeHeaderMount', jsonStart);
  assert.ok(jsonStart > 0 && jsonEnd > jsonStart, 'shared template registry is missing');
  const templates = JSON.parse(templateSource.slice(jsonStart, jsonEnd));
  assert.equal(Object.keys(templates).length, 20);
  for (const [, page, selector] of registrations) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, new RegExp(`<spike-header\\b[^>]*data-spike-template=["']${page}["']`), `${page} is missing its shared header mount`);
    assert.match(html, /spike-header-templates\.js\?v=20270101-header-system-v2/, `${page} must load the synchronous component before parsing its mount`);
    const markup = templates[page];
    assert.ok(markup, `${page} has no central header template`);
    const requiredClasses = selector.match(/header((?:\.[\w-]+)+)$/)?.[1].split('.').filter(Boolean) || [];
    const opening = markup.match(/<header\b[^>]*>/i)?.[0] || '';
    assert.ok(opening, `${page} template must contain a header element`);
    for (const className of requiredClasses) assert.match(opening, new RegExp(`\\b${className}\\b`), `${page} template is missing ${className}`);
    assert.equal((html.match(/<spike-header\b/g) || []).length, 1, `${page} must have exactly one primary-header mount`);
  }
});
