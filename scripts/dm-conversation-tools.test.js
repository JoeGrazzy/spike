import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readSpikePage('message.html');
const js = fs.readFileSync(path.join(root, 'js/spike-messages.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/spike-dm-polish.css'), 'utf8') + fs.readFileSync(path.join(root, 'css/spike-dm-experience.css'), 'utf8');

test('DM header adds one compact conversation-tools entry point without duplicating existing controls', () => {
  assert.equal((html.match(/id="conversationToolsOpen"/g) || []).length, 1);
  assert.equal((html.match(/id="refresh"/g) || []).length, 1);
  assert.equal((html.match(/id="mediaPlus"/g) || []).length, 1);
  assert.equal((html.match(/id="voiceNote"/g) || []).length, 1);
  assert.equal((html.match(/id="conversationSearchInput"/g) || []).length, 1);
  assert.equal((html.match(/id="conversationFilesResults"/g) || []).length, 1);
  assert.doesNotMatch(html, /aria-label="(?:Call|Video call|Pinned messages|Mute conversation)"/i);
});

test('conversation search is scoped to the active conversation and excludes deleted messages', () => {
  assert.match(js, /from\('messages'\)[\s\S]{0,220}\.eq\('conversation_id', conversationId\)\.is\('deleted_at', null\)/);
  assert.match(js, /\.ilike\('body', `%\$\{clean\}%`\)/);
  assert.match(js, /\.order\('created_at', \{ ascending: false \}\)\.limit\(40\)/);
});

test('shared attachments use existing private chat storage and short-lived signed URLs', () => {
  assert.match(js, /\.not\('attachment_path', 'is', null\)/);
  assert.match(js, /storage\.from\('chat-attachments'\)\.createSignedUrls\(paths, 300\)/);
  assert.match(js, /rel = 'noopener noreferrer'/);
});

test('conversation tools have keyboard dismissal, focus restoration and responsive styling', () => {
  assert.match(js, /event\.key === 'Escape'[\s\S]{0,100}closeConversationTools/);
  assert.match(js, /conversationToolsPreviousFocus\.focus\(\)/);
  assert.match(css, /\.msg-tools-panel[\s\S]*@media\(max-width:420px\)/);
  assert.match(css, /:focus-within/);
});

test('Conversation Tools includes accessible shared-file category filters without adding duplicate tools', () => {
  for (const kind of ['all', 'image', 'video', 'audio', 'document']) {
    assert.equal((html.match(new RegExp(`data-file-filter="${kind}"`, 'g')) || []).length, 1);
  }
  assert.match(js, /function renderConversationFiles\(\)/);
  assert.match(js, /conversationFileFilter === 'document'/);
  assert.match(js, /aria-pressed/);
});

test('audio attachments use the custom accessible player with native media playback and speed controls', () => {
  assert.match(js, /if \(kind === 'audio'\) \{/);
  assert.match(js, /function createAudioPlayer\(url, attachmentPath = ''\)/);
  assert.match(js, /audio\.play\(\)/);
  assert.match(js, /audio\.playbackRate = rates\[rateIndex\]/);
  assert.match(js, /ArrowLeft.*ArrowRight.*Home.*End/);
  assert.match(js, /createSignedUrls\(\[\.\.\.paths\], 300\)/);
  assert.match(js, /createSignedUrl\(path, 300\)/);
  assert.match(js, /wrap\.append\(createAudioPlayer\(url, row\?\.attachment_path\)\)/);
  assert.match(js, /retry\.hidden = false/);
  assert.match(css, /\.spike-audio-player/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});


test('one-to-one voice notes omit duplicate identity and recover expired or failed private audio links', () => {
  const audioStart = js.indexOf("if (kind === 'audio')");
  const audioBranch = js.slice(audioStart, js.indexOf("const link = document.createElement('a')", audioStart));
  assert.doesNotMatch(audioBranch, /spike-audio-identity|avatarNode\(person/);
  assert.match(js, /createSignedUrl\(attachmentPath, 300\)/);
  assert.match(js, /audio\.addEventListener\('canplay'/);
  assert.match(css, /\.spike-audio-player/);
  assert.match(css, /\.spike-audio-retry/);
});

test('voice recording keeps existing MediaRecorder capture and adds a branded live recording surface', () => {
  assert.match(js, /new MediaRecorder\(stream/);
  assert.match(js, /mediaDevices\.getUserMedia/);
  assert.match(js, /Recording voice note · \$\{formatAudioTime\(elapsed\)\}/);
  assert.match(html, /msg-recording-wave/);
  assert.match(html, /voiceRecordingCancel/);
  assert.match(css, /msg-recording-dot/);
});

test('final DM experience stylesheet loads after all prior conversation themes', () => {
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.filter(href => href.includes('spike-dm-experience.css')).length, 1);
  assert.ok(links.indexOf('css/spike-dm-experience.css?v=20261229-compact-voice1') > links.indexOf('css/spike-conversation-beautiful.css?v=20261124-beautiful-force2'));
});


test('conversation search results navigate to the matching message and highlight it', () => {
  assert.match(js, /data-search-jump/);
  assert.match(js, /async function jumpToSearchedMessage\(messageId\)/);
  assert.match(js, /loadMessages\(\{ older: true \}\)/);
  assert.match(js, /scrollIntoView\(\{ behavior:/);
  assert.match(css, /\.bubble\.msg-search-highlight/);
});

test('shared-file signed URLs refresh before their five-minute expiry', () => {
  assert.match(js, /conversationFilesLoadedAt/);
  assert.match(js, /Date\.now\(\) - conversationFilesLoadedAt > 240000/);
  assert.match(js, /Refreshing secure file links/);
});

test('Conversation Tools traps keyboard focus while open and invalidates pending searches on clear', () => {
  assert.match(js, /event\.key === 'Tab'[\s\S]{0,900}focusable/);
  assert.match(js, /conversationSearchRun \+= 1; \$\('conversationSearchInput'\)\.value = ''/);
});


test('DM responsive finishing prevents narrow-screen audio and tools overflow', () => {
  assert.match(css, /\.spike-audio-player[^\n]*min-width:0/);
  assert.match(css, /@media\(max-width:360px\)/);
  assert.match(css, /safe-area|env\(safe-area-inset/);
  assert.match(css, /max-height:calc\(100dvh - 16px\)/);
});
