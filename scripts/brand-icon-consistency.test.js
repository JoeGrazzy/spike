import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (p) => p.endsWith('.html') ? readSpikePage(p) : fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('master SPIKE icon defines the approved three-colour launcher gradient and white bolt', () => {
  const svg = read('assets/icon/icon.svg');
  for (const color of ['#C05CFF', '#7658F5', '#19C7E8', '#FFFFFF']) assert.ok(svg.includes(color));
  assert.match(svg, /<rect[^>]+rx="128"/);
  assert.match(svg, /<path[^>]+fill="#FFFFFF"/);
});

test('PWA, browser, touch and social assets all use the shared icon family', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.ok(manifest.icons.some((i) => i.src.split('?')[0].endsWith('icon-192.png')));
  assert.ok(manifest.icons.some((i) => i.src.split('?')[0].endsWith('icon-512.png') && i.purpose === 'maskable'));
  for (const p of ['assets/icon/icon-192.png','assets/icon/icon-512.png','assets/icon/apple-touch-icon.png','assets/icon/spike-social-preview.png','favicon.ico']) assert.ok(fs.existsSync(new URL(`../${p}`, import.meta.url)), p);
});

test('Shared SPIKE SVG icon references have one stable cache version on every page', () => {
  const htmlPages = fs.readdirSync(new URL('../', import.meta.url)).filter((name) => name.endsWith('.html'));
  for (const page of htmlPages) {
    const source = read(page);
    for (const match of source.matchAll(/(?:src|href)=["']([^"']*assets\/icon\/icon\.svg[^"']*)["']/g)) {
      const url = new URL(match[1], 'https://spike.invalid');
      assert.equal(url.searchParams.getAll('v').length, 1, `${page} should request one cache version for the shared icon`);
    }
  }
});

test('Feed loader and legacy Rooms marks use the shared master icon instead of letter monograms', () => {
  const feed = read('feed.html');
  assert.match(feed, /spike-loader-monogram[^>]*><img src="\/assets\/icon\/icon\.svg(?:\?[^"]*)?"/);
  assert.doesNotMatch(feed, /spike-loader-monogram">S</);
  for (const p of ['rooms.html','room.html']) assert.match(read(p), /brand-mark[^>]*><img src="\/assets\/icon\/icon\.svg(?:\?[^"]*)?"/);
});
