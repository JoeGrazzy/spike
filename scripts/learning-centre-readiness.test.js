import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const help = await readFile(new URL('../help.html', import.meta.url), 'utf8');
const guide = await readFile(new URL('../guidebook.html', import.meta.url), 'utf8');
const academy = await readFile(new URL('../academy.html', import.meta.url), 'utf8');
const sharedCss = await readFile(new URL('../css/spike-learning-centre.css', import.meta.url), 'utf8');

test('Help Centre remains the central hub and links all learning resources', () => {
  assert.match(help, /id="learning"/);
  assert.match(help, /href="guidebook\.html"/);
  assert.match(help, /href="academy\.html"/);
  assert.match(help, /id="faq"/);
  assert.match(help, /id="contact"/);
});

test('Guidebook links to Academy without losing its existing Help Centre link', () => {
  assert.match(guide, /href="academy\.html"/);
  assert.match(guide, /href="help\.html"/);
  for (const id of ['start','account','multi','profile','feed','connections','messages','notifications','settings','safety','wallet','troubleshoot','support']) {
    assert.match(guide, new RegExp(`id=["']${id}["']`));
  }
});

test('Academy contains six practical paths with eighteen stable progress steps', () => {
  for (const path of ['start','connect','create','message','secure','wallet']) {
    assert.match(academy, new RegExp(`data-path-progress="${path}"`));
  }
  assert.equal((academy.match(/data-step="[a-z]+-\d"/g) || []).length, 18);
  assert.match(academy, /spike\.academy\.progress\.v1/);
  assert.match(academy, /saved only in this browser/i);
});

test('Academy progress reset is explicit and local; no credentials are requested', () => {
  assert.match(academy, /Reset progress/);
  assert.match(academy, /localStorage\.removeItem\(KEY\)/);
  assert.match(academy, /Never share passwords, MFA codes or recovery links/);
  assert.doesNotMatch(academy, /name=["'](?:password|token|secret)["']/i);
});

test('Shared learning components include compact mobile and reduced-motion layouts', () => {
  assert.match(sharedCss, /@media\(max-width:800px\)/);
  assert.match(sharedCss, /@media\(max-width:480px\)/);
  assert.match(sharedCss, /prefers-reduced-motion:reduce/);
});

test('Academy accurately reports blocked browser storage instead of claiming progress was saved', () => {
  assert.match(academy, /let progress=\{\},storageAvailable=true/);
  assert.match(academy, /!storageAvailable\?['"]Progress storage is unavailable/);
  assert.match(academy, /catch\{storageAvailable=false\}render\(\)/);
});

test('Help Centre brand icon URL has one canonical cache-busting query', () => {
  assert.doesNotMatch(help, /icon\.svg\?v=20270101-brand-v1\?v=/);
  assert.match(help, /href="\/assets\/icon\/icon\.svg\?v=20270101-brand-v1"/);
});

test('Academy storage failure is handled correctly at runtime on initial read and lesson save', async () => {
  const vm = await import('node:vm');
  const script = academy.match(/<script>([\s\S]*?spike\.academy\.progress\.v1[\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'Academy progress controller is present');
  const elements = new Map();
  const makeElement = () => ({
    style: {}, dataset: {}, checked: false, hidden: false, textContent: '', value: '',
    attributes: {}, listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    setAttribute(name, value) { this.attributes[name] = value; },
    after() {},
  });
  const boxes = Array.from({ length: 18 }, (_, i) => {
    const box = makeElement(); box.dataset.step = `start-${i + 1}`; return box;
  });
  const document = {
    querySelectorAll(selector) { return selector === '[data-step]' ? boxes : []; },
    querySelector(selector) { const el = makeElement(); elements.set(selector, el); return el; },
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, id === 'academySearch' ? null : makeElement());
      return elements.get(id);
    },
    createElement() { return makeElement(); },
  };
  const context = {
    document, confirm: () => true,
    localStorage: {
      getItem() { throw new Error('Storage blocked'); },
      setItem() { throw new Error('Storage blocked'); },
      removeItem() { throw new Error('Storage blocked'); },
    },
  };
  vm.runInNewContext(script, context);
  const summary = elements.get('progressSummary');
  assert.match(summary.textContent, /storage is unavailable/i);
  boxes[0].listeners.change();
  assert.match(summary.textContent, /temporary and may be lost/i);
  assert.doesNotMatch(summary.textContent, /progress is saved only/i);
});

test('What’s New contains only grounded release notes and links back into learning resources', async () => {
  const updates = await readFile(new URL('../whats-new.html', import.meta.url), 'utf8');
  assert.match(updates, /SPIKE Learning & Support improvements/);
  assert.match(updates, /Saved account switching/);
  assert.match(updates, /not stored sessions or credentials/i);
  assert.match(updates, /no verified SPIKE tutorial video library/i);
  assert.match(help, /href="whats-new\.html"/);
  assert.match(academy, /href="whats-new\.html"/);
  assert.match(guide, /href="whats-new\.html"/);
});

test('What’s New avoids embedding unverified third-party media or fabricated video links', async () => {
  const updates = await readFile(new URL('../whats-new.html', import.meta.url), 'utf8');
  assert.doesNotMatch(updates, /<iframe|youtube\.com|youtu\.be|vimeo\.com/i);
  assert.match(updates, /only link to demonstrations once their ownership, accuracy and destination URLs have been checked/i);
});

test('All SPIKE pages and shared header templates use a single brand-icon cache version', async () => {
  const { readdir } = await import('node:fs/promises');
  const { readFile: read } = await import('node:fs/promises');
  const pages = (await readdir(new URL('../', import.meta.url))).filter(name => name.endsWith('.html'));
  for (const page of pages) {
    const html = await read(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /icon\.svg\?v=20270101-brand-v1\?v=/, `${page} has a duplicated brand cache parameter`);
  }
  const templates = await read(new URL('../js/spike-header-templates.js', import.meta.url), 'utf8');
  assert.doesNotMatch(templates, /icon\.svg\?v=20270101-brand-v1\?v=/);
});
