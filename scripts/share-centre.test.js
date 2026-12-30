import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync(new URL('../share-centre.html',import.meta.url),'utf8');
const js=fs.readFileSync(new URL('../js/spike-share-centre.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../css/spike-share-centre.css',import.meta.url),'utf8');
const feed=fs.readFileSync(new URL('../feed.html',import.meta.url),'utf8');

test('Share Centre exposes all six integrated sections',()=>{
  for(const id of ['studio','scanner','messages','media','files','manage']) assert.match(html,new RegExp(`data-tab="${id}"`));
  for(const id of ['panel-studio','panel-scanner','panel-messages','panel-media','panel-files','panel-manage']) assert.match(html,new RegExp(`id="${id}"`));
});
test('Share Centre includes profile, friend, link, text, media and collection QR types',()=>{
  for(const kind of ['link','profile','friend','text','media','multi']) assert.match(html,new RegExp(`data-kind="${kind}"`));
});
test('scanner supports camera and gallery with explicit review before navigation',()=>{
  assert.match(html,/id="startScan"/);assert.match(html,/id="scanImage"/);assert.match(js,/showResult\(raw\)/);assert.match(js,/Nothing has been opened automatically/);assert.match(js,/openResult\(\)/);
});
test('private DM backup is not falsely presented as connected',()=>{
  assert.match(html,/transfer services are not yet connected/);assert.match(html,/no fake backup or download action/);assert.match(html,/server-side access checks/);
});
test('history is local-only and does not claim server revocation',()=>{
  assert.match(js,/spike-share-centre-history-v1/);assert.match(html,/local device history only/);assert.match(html,/does not create, expire or revoke server-side/);
});
test('Share Centre is reachable from the Feed menu',()=>assert.match(feed,/href="share-centre\.html" id="menuShareCentre"/));
test('mobile responsive styles and scanner teardown are present',()=>{
  assert.match(css,/@media\(max-width:650px\)/);assert.match(js,/visibilitychange/);assert.match(js,/pagehide/);assert.match(js,/getTracks\(\)\.forEach/);
});
