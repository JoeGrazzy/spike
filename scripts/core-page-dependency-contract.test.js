import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
function scriptsFor(page) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  return [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(match => match[1].split('?')[0]);
}
function before(scripts, first, second, page) {
  assert.ok(scripts.includes(first), `${page} must load ${first}`);
  assert.ok(scripts.includes(second), `${page} must load ${second}`);
  assert.ok(scripts.indexOf(first) < scripts.indexOf(second), `${page}: ${first} must load before ${second}`);
}
function exactlyOnce(scripts, source, page) {
  assert.equal(scripts.filter(item => item === source).length, 1, `${page} must have exactly one ${source} owner`);
}

test('Messages preserves one controller and its shared bootstrap dependency order', () => {
  const scripts = scriptsFor('messages.html');
  before(scripts, 'js/supabase.min.js', 'js/spike-platform-bootstrap.js', 'messages.html');
  before(scripts, 'js/spike-platform-bootstrap.js', 'js/spike-messages.js', 'messages.html');
  before(scripts, 'js/spike-dialog.js', 'js/spike-messages.js', 'messages.html');
  before(scripts, 'js/spike-messages.js', 'js/spike-supabase-guard.js', 'messages.html');
  exactlyOnce(scripts, 'js/spike-messages.js', 'messages.html');
});

test('Friends preserves one controller after the shared platform and dialog services', () => {
  const scripts = scriptsFor('friends.html');
  before(scripts, 'js/supabase.min.js', 'js/spike-platform-bootstrap.js', 'friends.html');
  before(scripts, 'js/spike-platform-bootstrap.js', 'js/spike-dialog.js', 'friends.html');
  before(scripts, 'js/spike-dialog.js', 'js/spike-friends-controller.js', 'friends.html');
  before(scripts, 'js/spike-friends-controller.js', 'js/spike-supabase-guard.js', 'friends.html');
  exactlyOnce(scripts, 'js/spike-friends-controller.js', 'friends.html');
});

test('Profile and Notifications retain their evaluated-before-consumer providers', () => {
  const profile = scriptsFor('profile.html');
  before(profile, 'js/supabase.min.js', 'js/spike-platform-bootstrap.js', 'profile.html');
  before(profile, 'js/spike-cloudinary-storage.js', 'js/spike-media-routing.js', 'profile.html');
  before(profile, 'js/spike-cover-framing.js', 'js/spike-cover-service.js', 'profile.html');
  before(profile, 'js/spike-cover-service.js', 'js/spike-cover-studio.js', 'profile.html');
  before(profile, 'js/spike-cover-studio.js', 'js/spike-profile-runtime.js', 'profile.html');
  before(profile, 'js/spike-profile-runtime.js', 'js/spike-profile-editor.js', 'profile.html');
  const notifications = scriptsFor('notifications.html');
  before(notifications, 'js/spike-display-formatters.js', 'js/spike-notifications.js', 'notifications.html');
  before(notifications, 'js/spike-notification-sound.js', 'js/spike-notifications.js', 'notifications.html');
  exactlyOnce(notifications, 'js/spike-notifications.js', 'notifications.html');
});
