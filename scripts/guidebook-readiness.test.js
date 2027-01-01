import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const guide = await readFile(new URL('../guidebook.html', import.meta.url), 'utf8');
const help = await readFile(new URL('../help.html', import.meta.url), 'utf8');

test('SPIKE Guidebook provides all 13 user-facing chapters', () => {
  for (const id of ['start','account','multi','profile','feed','connections','messages','notifications','settings','safety','wallet','troubleshoot','support']) {
    assert.match(guide, new RegExp(`id=["']${id}["']`), `missing chapter ${id}`);
    assert.match(guide, new RegExp(`href=["']#${id}["']`), `missing navigation link ${id}`);
  }
});

test('Guidebook covers multi-account provider selection without storing browser refresh tokens', () => {
  assert.match(guide, /Google and GitHub/i);
  assert.match(guide, /requires authentication again/i);
  assert.match(guide, /does not store several browser refresh tokens/i);
  assert.match(guide, /remove its local label/i);
});

test('Guidebook search is accessible and supports reduced-motion preferences', () => {
  assert.match(guide, /aria-label="Search the guidebook"/);
  assert.match(guide, /aria-live="polite"/);
  assert.match(guide, /prefers-reduced-motion: reduce/);
  assert.match(guide, /textContent/);
});

test('Existing Help Centre links to the complete Guidebook', () => {
  assert.match(help, /href="guidebook\.html"/);
  assert.match(help, /Complete Guidebook/);
});

test('Guidebook security guidance never asks users to disclose credentials', () => {
  assert.match(guide, /Never share passwords, MFA codes or recovery links/i);
  assert.match(guide, /should never need your password/i);
  assert.match(guide, /private key/i);
});
