import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../feed.html', import.meta.url), 'utf8');
const runtime = readFileSync(new URL('../js/spike-feed-supabase.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/spike-premium-loader.css', import.meta.url), 'utf8');
const watchdog = html.match(/<script id="spike-feed-boot-watchdog">([\s\S]*?)<\/script>/)?.[1] || '';

test('Feed watchdog reports startup failure and releases the full-screen overlay', () => {
  assert.match(watchdog, /spike-feed-startup-error/);
  assert.match(watchdog, /Could not load/);
  assert.match(watchdog, /loader\.classList\.add\('is-hidden'\)/);
  assert.match(watchdog, /failedAssets/);
  assert.match(watchdog, /Retry Feed/);
  assert.match(css, /\.spike-feed-startup-error/);
});

test('Feed watchdog only treats required startup scripts as fatal assets', () => {
  assert.match(watchdog, /requiredAssets/);
  assert.match(watchdog, /js\/spike-feed-supabase\.js/);
  assert.match(watchdog, /target\.tagName==='SCRIPT'/);
  assert.match(watchdog, /isRequired\(url\)/);
  assert.doesNotMatch(watchdog, /target\.tagName==='LINK'/);
});

test('Feed watchdog stops its timeout on explicit success or failure signals', () => {
  assert.match(watchdog, /spike:feed-ready/);
  assert.match(watchdog, /spike:feed-failed/);
  assert.match(watchdog, /clearWatchdog/);
  assert.match(watchdog, /if\(!finished&&loader/);
  assert.match(runtime, /dispatchEvent\(new CustomEvent\('spike:feed-ready'/);
  assert.match(runtime, /dispatchEvent\(new CustomEvent\('spike:feed-failed'/);
});
