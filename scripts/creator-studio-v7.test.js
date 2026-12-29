import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('Creator Studio exposes a single composer with visible local draft state', () => {
  const view = read('../js/spike-feed-composer-view.js');
  const runtime = read('../js/spike-feed-composer.js');
  const css = read('../css/spike-feed-composer.css');
  assert.match(view, /spike-composer-draft-state/);
  assert.match(view, /return \{ root, opener, form, close, body, count, draftState/);
  assert.match(runtime, /version: 2, body: text, visibility: audience\.value, updatedAt: Date\.now\(\)/);
  assert.match(runtime, /Draft restored from this device/);
  assert.match(runtime, /audience\.addEventListener\('change', \(\) => \{ syncLocation\(\); saveDraft\(\); \}\)/);
  assert.match(runtime, /closeForm = \(\{ discard = false \} = \{\}\).*else saveDraft\(\)/);
  assert.match(css, /\.spike-composer-draft-state/);
});

test('Creator Studio keeps media previews ephemeral and preserves existing publishing contract', () => {
  const media = read('../js/spike-feed-composer-media.js');
  const runtime = read('../js/spike-feed-composer.js');
  assert.match(media, /URL\.createObjectURL\(file\)/);
  assert.match(media, /URL\.revokeObjectURL/);
  assert.match(runtime, /window\.SPIKE_POSTS\.publishPost\(\{ \.\.\.draft, shareLocation, location: coordinates \}\)/);
  assert.match(runtime, /window\.SPIKE_FEED\?\.refresh\(\)/);
  assert.match(runtime, /localStorage\.removeItem\(savedDraftKey\)/);
});
