import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../referrals.html', import.meta.url), 'utf8');

test('Referral Centre explains the inactive backend without presenting fake referral actions or statistics', () => {
  assert.match(html, /Referral rewards are not active yet/);
  assert.match(html, /eligibility checks, anti-abuse protection and SP Points settlement/);
  assert.match(html, /There are currently no referral codes, balances, leaderboard positions or rewards to claim/);
  assert.doesNotMatch(html, /id="copyRefLink"|id="shareRefLink"|id="whatsAppRef"|id="refTotal"|id="refQualified"|id="refPending"|id="refPoints"|Public referral leaderboard/);
  assert.match(html, /href="profile\.html"/);
  assert.match(html, /href="help\.html"/);
});
