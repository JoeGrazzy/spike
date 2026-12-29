import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
function framingApi() {
  const window = {};
  vm.runInNewContext(read('js/spike-cover-framing.js'), { window, Object, Number, Math });
  return window.SPIKE_COVER_FRAMING;
}

test('Cover Studio is a separated system with one upload, framing and persistence owner', () => {
  const page = read('profile.html');
  const runtime = read('js/spike-profile-runtime.js');
  const studio = read('js/spike-cover-studio.js');
  const service = read('js/spike-cover-service.js');
  assert.match(page, /id="coverEditorOverlay"/);
  assert.match(page, /SPIKE · COVER STUDIO/);
  assert.equal((page.match(/id="coverFile"/g) || []).length, 1);
  assert.doesNotMatch(page, /id="editCoverFile"/);
  assert.match(page, /js\/spike-cover-framing\.js/);
  assert.match(page, /js\/spike-cover-service\.js/);
  assert.match(page, /js\/spike-cover-studio\.js/);
  assert.doesNotMatch(runtime, /openCoverEditor|saveCoverFraming|persistCoverFrame|applyCoverFrame|coverObjectUrl|pendingCoverFile|coverFrame/);
  assert.match(studio, /SPIKE_COVER_FRAMING/);
  assert.match(studio, /SPIKE_COVER_SERVICE/);
  assert.match(service, /uploadImage\(file/);
  assert.match(service, /auth\.updateUser/);
  assert.match(service, /cover_path/);
});

test('Cover preview and saved banner share the same image-fit and focal-position calculation', () => {
  const api = framingApi();
  const stage = { getBoundingClientRect: () => ({ width: 500, height: 200 }) };
  const image = { naturalWidth: 1600, naturalHeight: 900, style: {} };
  api.apply(stage, image, { zoom: 100, x: 50, y: 50 });
  assert.equal(image.style.width, '500px');
  assert.equal(image.style.height, '281.25px');
  assert.equal(image.style.left, '0px');
  assert.equal(image.style.top, '-40.625px');
  api.apply(stage, image, { zoom: 200, x: 0, y: 0 });
  assert.equal(image.style.width, '1000px');
  assert.equal(image.style.height, '562.5px');
  assert.equal(image.style.left, '0px');
  assert.equal(image.style.top, '0px');
});

test('Cover framing normalizes old saved metadata and clamps all user input', () => {
  const api = framingApi();
  assert.deepEqual(JSON.parse(JSON.stringify(api.normalize({ scale: 1.5, offsetX: 25, offsetY: 80 }))), { zoom: 150, x: 25, y: 80 });
  assert.deepEqual(JSON.parse(JSON.stringify(api.normalize({ zoom: 999, x: -10, y: 140 }))), { zoom: 300, x: 0, y: 100 });
  assert.deepEqual(JSON.parse(JSON.stringify(api.normalize({ zoom: 0, x: 50, y: 50 }))), { zoom: 100, x: 50, y: 50 });
});

test('Dragging and pinching produce bounded framing values', () => {
  const api = framingApi();
  const stage = { getBoundingClientRect: () => ({ width: 400, height: 160 }) };
  const image = { naturalWidth: 1200, naturalHeight: 800 };
  const moved = api.fromDrag({ zoom: 200, x: 50, y: 50 }, 500, -500, stage, image);
  assert.equal(moved.x, 0);
  assert.equal(moved.y, 100);
  const zoomed = api.withPinch({ zoom: 200, x: 50, y: 50 }, 1.4);
  assert.equal(zoomed.zoom, 280);
});

test('Cover replacement is preview-first and preserves the old cover on framing failure', () => {
  const studio = read('js/spike-cover-studio.js');
  const service = read('js/spike-cover-service.js');
  assert.match(studio, /URL\.createObjectURL\(file\)/);
  assert.match(studio, /Upload & save cover/);
  assert.match(studio, /Your existing cover has been kept/);
  assert.match(service, /const rollback = await db\.from\('profiles'\)\.update\(\{ cover_path: previousPath \|\| null/);
  assert.doesNotMatch(studio, /canvas|toBlob/);
});
