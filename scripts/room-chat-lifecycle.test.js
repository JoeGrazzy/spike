import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-room-chat.js', import.meta.url), 'utf8');

test('Room chat safety polling pauses while hidden and restarts without duplicate timers', () => {
  assert.match(source, /function stopSafetyPolling\(\)/);
  assert.match(source, /function startSafetyPolling\(\)/);
  assert.match(source, /if\(!state\.poll\)state\.poll=setInterval/);
  assert.match(source, /if\(!state\.memberPoll\)state\.memberPoll=setInterval/);
  assert.match(source, /if\(!state\.metaPoll\)state\.metaPoll=setInterval/);
  assert.match(source, /if\(document\.hidden\)\{stopSafetyPolling\(\);return;\}/);
});

test('Room chat restores realtime and safety refresh after BFCache without reviving a room the user left', () => {
  assert.match(source, /function resumeAfterPageRestore\(\)/);
  assert.match(source, /if\(state\.roomLeft\|\|!state\.client\|\|!state\.room\?\.id\|\|!state\.user\?\.id\)return/);
  assert.match(source, /window\.addEventListener\('pageshow',event=>\{if\(event\.persisted\)resumeAfterPageRestore\(\);\}\)/);
  assert.match(source, /window\.addEventListener\('pagehide',\(\)=>cleanup\(false\)\)/);
  assert.match(source, /window\.addEventListener\('spike:room-left',\(\)=>cleanup\(true\)\)/);
  assert.match(source, /const channel=state\.channel;\s*state\.channel=null/);
  assert.match(source, /if\(state\.channelCleanup\)await state\.channelCleanup/);
});

test('Room chat replaces failed realtime channels with one bounded exponential reconnect owner', () => {
  assert.match(source, /function schedulePresenceReconnect\(\)/);
  assert.match(source, /Math\.min\(30000,1000\*Math\.pow\(2,state\.channelRetryAttempt\+\+\)\)/);
  assert.match(source, /async function replacePresenceChannel\(\)/);
  assert.match(source, /if\(state\.channel!==channel\|\|state\.stopped\)return/);
  assert.match(source, /state\.channelRetryAttempt=0/);
  assert.match(source, /schedulePresenceReconnect\(\)/);
  assert.match(source, /void replacePresenceChannel\(\)/);
  assert.match(source, /if\(state\.channelRetryTimer\)clearTimeout\(state\.channelRetryTimer\)/);
});
