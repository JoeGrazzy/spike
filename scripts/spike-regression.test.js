import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('voice notes retain recording, microphone capture, upload and playback support', () => {
  const source = read('js/spike-messages.js');
  const page = read('message.html');
  assert.match(source, /function bindVoiceNote\(/);
  assert.match(source, /navigator\.mediaDevices\?\.getUserMedia/);
  assert.match(source, /new MediaRecorder/);
  assert.match(source, /audio\/webm/);
  assert.match(source, /voice note ready/i);
  assert.match(page, /id="voiceNote"/);
  assert.match(source, /createElement\(['"]audio['"]\)/i);
});

test('call interfaces, engines and WebRTC are absent', () => {
  const page = read('message.html');
  const source = read('js/spike-messages.js');
  assert.doesNotMatch(page + source, /voiceCallBtn|videoCallBtn|spikeCall|RTCPeerConnection|spike_call_sessions/i);
  assert.equal(existsSync(new URL('js/spike-call-engine.js', root)), false);
  assert.equal(existsSync(new URL('css/spike-call-engine.css', root)), false);
});

test('messages continue to support media attachments and private subscriptions', () => {
  const source = read('js/spike-messages.js');
  const media = read('js/spike-media-routing.js');
  const page = read('message.html');
  assert.match(page, /id="mediaPlus"/);
  assert.match(page, /data-media-kind="video"/);
  assert.match(media, /uploadPrivate/);
  assert.match(media, /chat-attachments/);
  assert.match(source, /createSignedUrls/);
  assert.match(source, /spike-dm-db:/);
});

test('successful password sign-in goes to its safe destination and defaults to Feed', () => {
  const auth = read('js/spike-auth.js');
  assert.match(auth, /get\('next'\)\s*\|\|\s*'feed\.html'/);
  assert.match(auth, /signInWithPassword\(\{ email, password \}\)[\s\S]*?await redirectToApp\(\)/);
  assert.match(auth, /const email = String\(\$\('loginEmail'\)\?\.value \|\| ''\)\.trim\(\)\.toLowerCase\(\)/);
  assert.match(auth, /location\.replace\(new URL\(safeDestination, location\.href\)\.href\)/);
  assert.ok(auth.indexOf('window.SPIKE_AUTH_READY = true') > auth.indexOf("$('loginForm')?.addEventListener('submit'"));
});

test('authentication uses three dedicated pages and keeps password recovery out of the login controller', () => {
  const auth = read('js/spike-auth.js');
  const reset = read('js/spike-recovery-password.js');
  const entry = read('index.html');
  const requestPage = read('password_reset.html');
  const requestService = read('js/spike-password-request.js');
  const recoveryPage = read('recovery_password.html');
  assert.match(entry, /new URL\('\/recovery_password\.html', callback\.origin\)/);
  assert.match(entry, /href="\/password_reset\.html"/);
  assert.doesNotMatch(entry, /id="forgotPanel"|id="resetForm"|id="resetEmail"/);
  assert.doesNotMatch(auth, /resetPasswordForEmail|forgotPanel|recoveryRequestBusy|resetSentView/);
  assert.match(requestPage, /id="recoveryRequestForm"/);
  assert.match(requestService, /resetPasswordForEmail\(email, \{ redirectTo \}\)/);
  assert.match(requestService, /new URL\('\/recovery_password\.html', location\.origin\)/);
  assert.match(requestService, /resetPasswordForEmail/);
  assert.match(requestPage, /id="sentView"/);
  assert.match(requestPage, /id="resendRecoveryBtn"/);
  assert.match(requestService, /REQUEST_COOLDOWN_MS/);
  assert.match(recoveryPage, /data-spike-page="recovery-password"/);
  assert.match(reset, /exchangeCodeForSession\(code/);
  assert.match(reset, /verifyOtp\(\{ token_hash: tokenHash, type: 'recovery' \}\)/);
  assert.match(reset, /event === 'PASSWORD_RECOVERY'/);
  assert.match(reset, /supabase\.auth\.getUser\(\)/);
  assert.match(reset, /updateUser\(\{ password \}\)/);
  assert.match(auth, /searchParams\.get\('password_reset'\) === 'success'/);
  assert.match(read('js/spike-platform-bootstrap.js'), /detectSessionInUrl: !window\.SPIKE_DISABLE_URL_SESSION_DETECTION/);
  assert.match(read('js/spike-mfa.js'), /'recovery_password\.html'/);
  assert.match(read('_redirects'), /\/reset-password\.html \/recovery_password\.html 301/);
  assert.equal(existsSync(new URL('../reset-password.html', import.meta.url)), false);
});

test('new-password page keeps verified recovery-only save and polished responsive styling', () => {
  const page = read('recovery_password.html');
  const style = read('css/spike-recovery-password.css');
  assert.doesNotMatch(page, /premium-back|data-spike-premium-back/);
  assert.match(page, /css\/spike-recovery-password\.css/);
  assert.match(page, /id="r5"/);
  assert.match(page, /id="password"[^>]*aria-describedby="passwordRequirements"/);
  assert.match(page, /id="verifyingView"[\s\S]*verify-spinner/);
  assert.match(page, /id="doneView"[\s\S]*ACCOUNT SECURED/);
  assert.match(style, /justify-content:\s*center/);
  assert.match(style, /safe-area-inset/);
  assert.match(style, /@keyframes spikeRecoverySpin/);
});

test('password request page has accessible form, privacy-safe confirmation and no inline duplicate flow', () => {
  const page = read('password_reset.html');
  const style = read('css/spike-password-request.css');
  assert.match(page, /aria-live="polite"/);
  assert.match(page, /id="recoveryRequestForm"/);
  assert.match(page, /id="sentView"/);
  assert.match(page, /href="\/index\.html"/);
  assert.match(style, /safe-area-inset/);
  assert.doesNotMatch(page, /id="forgotPanel"|reset-password\.html/);
});

test('Supabase pages preconnect to the API before loading the client', () => {
  const pages = [
    'admin.html', 'feed.html', 'followers.html', 'friends.html', 'index.html',
    'message.html', 'messages.html', 'mfa.html', 'notifications.html',
    'profile.html', 'referrals.html', 'password_reset.html', 'recovery_password.html', 'room.html',
    'rooms.html', 'settings.html', 'spike-tools.html', 'user-profile.html', 'wallet.html'
  ];
  for (const pageName of pages) {
    const page = read(pageName);
    const client = page.indexOf('js/supabase.min.js');
    const preconnect = page.indexOf('rel="preconnect" href="https://veagqanfilmbchlvlpcc.supabase.co"');
    assert.notEqual(client, -1, `${pageName} must load the Supabase client`);
    assert.notEqual(preconnect, -1, `${pageName} must preconnect to Supabase`);
    assert.ok(preconnect < client, `${pageName} must preconnect before the client loads`);
  }
});

test('profile post editing leaves updated_at to the database trigger', () => {
  const source = read('js/spike-profile-runtime.js');
  const edit = source.match(/async function editPost\(post\)\{([\s\S]*?)\n  async function deletePost/);
  assert.ok(edit, 'post edit handler must remain present');
  assert.match(edit[1], /\.from\('posts'\)\.update\(\{body:value\.trim\(\)\}\)/);
  assert.doesNotMatch(edit[1], /updated_at/);
});


test('settings search can open a matching individual setting, not only a category', () => {
  const html = read('settings.html');
  assert.match(html, /id="settingsSearchResults"/);
  assert.match(html, /spike-settings-navigation-v4/);
  assert.match(html, /querySelectorAll\('\.row,\.field'\)/);
  assert.match(html, /settings-search-match/);
  assert.match(html, /showCategory\(item\.key,item\.row\)/);
});

test('settings explain save scope and unsupported controls remain disabled', () => {
  const controller = read('js/spike-settings-controller.js');
  assert.match(controller, /Account privacy and notification choices sync to SPIKE; appearance, sound and Feed preferences stay on this device/);
  assert.match(controller, /Unavailable for now/);
  assert.match(controller, /You have unsaved changes/);
});


test('feed composer uses one isolated lifecycle controller and one audience/publish surface', () => {
  const runtime = read('js/spike-feed-composer.js');
  const view = read('js/spike-feed-composer-view.js');
  const styles = read('css/spike-feed-composer.css');
  assert.match(runtime, /document\.getElementById\('spikeNativeComposer'\)/);
  assert.match(runtime, /window\.SPIKE_COMPOSER_VIEW\.create/);
  assert.match(runtime, /window\.SPIKE_COMPOSER_MEDIA\.createMediaManager/);
  assert.match(runtime, /window\.SPIKE_COMPOSER_CORE\.validateDraft/);
  assert.match(view, /spikePrimaryComposer/ );
  assert.match(view, /Create a post/);
  assert.match(view, /Publish post/);
  assert.doesNotMatch(runtime, /spike-native-cancel|Discard/);
  assert.match(runtime, /audience\.addEventListener\('change', \(\) => \{ syncLocation\(\); saveDraft\(\); \}\)/);
  assert.match(runtime, /location\.disabled = !allowed/);
  assert.match(runtime, /closeForm\(\{ discard: true \}\)/);
  assert.match(styles, /@media\(max-width:560px\)/);
  assert.match(styles, /var\(--spike-accent/);
  assert.match(styles, /:focus-visible/);
});

test('settings save action appears only when there are unsaved changes', () => {
  const html = read('settings.html');
  const controller = read('js/spike-settings-controller.js');
  assert.match(html, /\.settings-savebar:not\(\.is-dirty\)\{display:none\}/);
  assert.match(controller, /savebar\?\.classList\.add\('is-dirty'\)/);
  assert.match(controller, /savebar\?\.classList\.remove\('is-dirty'\)/);
  assert.match(controller, /if\(button\.dataset\.dirty!=='true'\)return/);
});

test('feed posts use structured author metadata and responsive media galleries', () => {
  const runtime = read('js/spike-feed-supabase.js');
  const styles = read('css/spike-feed-supabase.css');
  assert.match(runtime, /spike-db-post-author/);
  assert.match(runtime, /spike-db-post-handle/);
  assert.match(runtime, /spike-db-post-time/);
  assert.match(runtime, /gallery\.dataset\.mediaCount=String\(media\.length\)/);
  assert.match(runtime, /spike-db-post-media-item/);
  assert.match(runtime, /spike-db-post-visibility/);
  assert.match(styles, /data-media-count="2"/);
  assert.match(styles, /data-media-count="3"/);
  assert.match(styles, /@media\(max-width:600px\)/);
});

test('composer media picker is a separate accessible view and supports camera, library and files', () => {
  const runtime = read('js/spike-feed-composer.js');
  const view = read('js/spike-feed-composer-view.js');
  const styles = read('css/spike-feed-composer.css');
  assert.match(runtime, /opener\.addEventListener\('click', openForm\)/);
  assert.doesNotMatch(runtime, /focus\(body\)/); // Keep the composer closed to automatic keyboard pop-up on mobile.
  assert.match(view, /spike-composer-picker-panel/);
  assert.match(view, /Take a photo/);
  assert.match(view, /Photo & video library/);
  assert.match(view, /Browse files/);
  assert.match(view, /setAttribute\('capture', capture\)/);
  assert.match(styles, /\.spike-composer-picker-panel/);
  assert.match(styles, /place-items:center/);
  assert.match(styles, /spikeComposerEnter/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});


test('Feed has one audience selector and one independent centred media picker', () => {
  const view = read('js/spike-feed-composer-view.js');
  const styles = read('css/spike-feed-composer.css');
  assert.equal((view.match(/spikeComposerAudience/g) || []).length, 1);
  assert.equal((view.match(/spike-composer-publish/g) || []).length, 1);
  assert.match(view, /spike-composer-picker/);
  assert.match(styles, /z-index:2147483000/);
  assert.match(styles, /\.spike-composer-audience/);
  assert.match(styles, /\.spike-composer-media-grid/);
});


test('Settings appearance uses one theme picker and keeps its selection instant-save', () => {
  const html = read('settings.html');
  const surface = read('js/spike-surface-controls.js');
  const controller = read('js/spike-settings-controller.js');
  assert.match(html, /id="theme"[^>]*data-spike-surface-skip="1"/);
  assert.doesNotMatch(html, /class="theme-dot"/);
  assert.match(html, /\.theme-select \.spike-select-trigger/);
  assert.match(surface, /select\.hasAttribute\('data-spike-surface-skip'\)/);
  assert.match(controller, /if\(control\.id==='theme'\)return/);
  assert.match(html, /Obsidian Violet/);
  assert.match(html, /Porcelain Daylight/);
  assert.match(html, /Jade Carbon/);
});
