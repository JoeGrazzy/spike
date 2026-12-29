import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/spike-entry-v2.css'), 'utf8');
const signature = fs.readFileSync(path.join(root, 'css/spike-entry-signature.css'), 'utf8');

test('index uses the rebuilt single-surface SPIKE entry design and preserves auth controls', () => {
  assert.match(html, /spike-entry-v2\.css/);
  assert.match(html, /spike-entry-signature\.css/);
  assert.doesNotMatch(html, /spike-entry\.css|spike-modern-finish\.css|spike-entry-editorial\.css/);
  assert.match(html, /Good to see you\./);
  assert.match(html, /YOUR PEOPLE\. YOUR MOMENTS\./);
  assert.doesNotMatch(html, /brand-panel|signal-art|feature-preview/);
  assert.doesNotMatch(signature, /\.access-card\{[^}]*overflow:auto/);
  for (const id of ['loginForm', 'registerForm', 'loginTab', 'registerTab', 'forgotBtn', 'googleLoginBtn', 'githubLoginBtn', 'successModal', 'loginEmail', 'loginPassword', 'regName', 'regEmail', 'regPassword', 'regConfirm', 'terms']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing existing auth hook ${id}`);
  }
  assert.match(html, /href="\/password_reset\.html"/);
  assert.match(css, /height:100svh;min-height:100svh;overflow:hidden/);
  assert.match(signature, /height:100svh/);
  assert.match(signature, /overflow:hidden/);
  assert.match(signature, /prefers-reduced-motion/);
});
