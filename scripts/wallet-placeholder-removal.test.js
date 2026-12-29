import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../wallet.html', import.meta.url), 'utf8');
const controller = await readFile(new URL('../js/spike-wallet-readonly.js', import.meta.url), 'utf8');

test('Wallet keeps verified gift-value totals but removes unsupported detailed gift-history UI', () => {
  assert.match(html, /walletGiftValueNgn/);
  assert.match(html, /Total NGN-backed value of successfully settled gifts/);
  assert.doesNotMatch(html, /walletFeature-gifts|walletReceivedGifts|walletGiftsCount|Gifts received|walletGiftCelebration|wallet-gift-celebrate|wallet-gifts-panel|wallet-gift-list|wallet-gift-item|creatorGiftReconcileButton|creatorEligibilityRequestButton/);
  assert.doesNotMatch(controller, /walletReceivedGifts|Gift history is not available yet|creatorGiftReconcileButton|creatorEligibilityRequestButton/);
});

test('Wallet menu count and summary match the eight remaining supported sections', () => {
  const featureCount = (html.match(/<section class="wallet-feature(?:\s|")/g) || []).length;
  assert.equal(featureCount, 8);
  assert.match(html, /8 features/);
  assert.doesNotMatch(html, /Purchases, received gifts/);
});
