import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = new URL('../', import.meta.url);
const pages = (await readdir(root)).filter(name => name.endsWith('.html')).sort();
const stripMarkup = value => value.replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, ' ').trim();

test('Every SPIKE page declares language, a useful title, charset and mobile viewport', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /<html\b[^>]*\blang=["'][^"']+["']/i, `${page} needs a document language`);
    assert.match(html, /<title\b[^>]*>\s*[^<\s][\s\S]*?<\/title>/i, `${page} needs a non-empty title`);
    assert.match(html, /<meta\b[^>]*charset=/i, `${page} needs a charset declaration`);
    assert.match(html, /<meta\b[^>]*name=["']viewport["']/i, `${page} needs a mobile viewport`);
  }
});

test('Visible buttons, links and images expose accessible names or alternative text', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button\s*>/gi)) {
      const [, attrs, body] = match;
      assert.ok(stripMarkup(body) || /\baria-label\s*=|\btitle\s*=/i.test(attrs), `${page} contains a button without an accessible name: ${attrs.slice(0, 100)}`);
    }
    for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
      const [, attrs, body] = match;
      assert.ok(stripMarkup(body) || /\baria-label\s*=|\btitle\s*=/i.test(attrs), `${page} contains a link without an accessible name: ${attrs.slice(0, 100)}`);
    }
    for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
      assert.match(match[1], /\balt\s*=/i, `${page} contains an image without alt text`);
    }
  }
});

test('Visible form controls are labelled, including by wrapping labels and ARIA', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const match of html.matchAll(/<(?:input|textarea|select)\b([^>]*)>/gi)) {
      const attrs = match[1];
      if (/\btype=["']hidden["']/i.test(attrs) || /\bhidden(?:\s|=|$)/i.test(attrs)) continue;
      let labelled = /\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/i.test(attrs);
      const id = attrs.match(/\bid=["']([^"']+)["']/i)?.[1];
      if (id && new RegExp(`<label\\b[^>]*\\bfor=["']${id.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}["']`, 'i').test(html)) labelled = true;
      const before = html.slice(0, match.index).toLowerCase();
      if (before.lastIndexOf('<label') > before.lastIndexOf('</label>')) labelled = true;
      assert.ok(labelled, `${page} contains an unlabeled visible form control: ${attrs.slice(0, 100)}`);
    }
  }
});

test('SPIKE pages contain no dead placeholder anchors or javascript:void links', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /href=["']#["']/i, `${page} contains a dead # link`);
    assert.doesNotMatch(html, /javascript:\s*void\s*\(\s*0\s*\)/i, `${page} contains a javascript:void placeholder`);
  }
});
