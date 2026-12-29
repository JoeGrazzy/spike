import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlFiles = fs.readdirSync(root).filter(name => name.endsWith('.html'));

test('Feed is the only page with a visible SPIKE logout control and confirmation dialog', () => {
  assert.ok(htmlFiles.includes('feed.html'));
  for (const name of htmlFiles.filter(name => name !== 'feed.html')) {
    const html = fs.readFileSync(path.join(root, name), 'utf8');
    assert.doesNotMatch(html, /\bid\s*=\s*["'](?:signout|signOutBtn|menuSignOut)["']/i, `${name} must not expose a logout control`);
    assert.doesNotMatch(html, /id\s*=\s*["']logoutConfirmOverlay["']/i, `${name} must not contain a logout dialog`);
  }
  const feed = fs.readFileSync(path.join(root, 'feed.html'), 'utf8');
  assert.equal((feed.match(/id="menuSignOut"/g) || []).length, 1);
  assert.equal((feed.match(/id="logoutConfirmOverlay"/g) || []).length, 1);
});
