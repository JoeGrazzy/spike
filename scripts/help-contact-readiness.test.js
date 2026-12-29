import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const help = await readFile(new URL('../help.html', import.meta.url), 'utf8');

test('Help Centre does not advertise an unconfigured email support channel', () => {
  assert.doesNotMatch(help, /Email support|Support email is not configured/i);
  assert.match(help, /WhatsApp support/);
  assert.match(help, /https:\/\/wa\.me\//);
});
