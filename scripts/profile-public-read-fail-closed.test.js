import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync('user-profile.html', 'utf8');

test('public profile page uses the protected RPC without direct table fallback', () => {
  assert.match(page, /rpc\('get_spike_view_profile',\s*\{\s*p_owner:\s*state\.uid\s*\}\)/);
  assert.match(page, /if\(!p\?\.id\)throw new Error\(/);
  assert.doesNotMatch(page, /from\(['"]profiles['"]\)\.select\(['"]\*['"]\)/);
});

test('profile page does not continue rendering when protected profile RPC returns no row', () => {
  const rpcCall = page.indexOf("rpc('get_spike_view_profile'");
  const failClosed = page.indexOf("if(!p?.id)throw new Error(", rpcCall);
  const normalize = page.indexOf('state.profile=window.SPIKE_IDENTITY', rpcCall);
  assert.ok(rpcCall >= 0 && failClosed > rpcCall && normalize > failClosed);
});
