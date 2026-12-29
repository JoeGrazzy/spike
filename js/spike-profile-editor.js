/* SPIKE profile editor controller. The profile runtime is the single source of truth. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let profile = null;
  let saving = false;
  let dirty = false;
  let baseline = '';
  const db = () => window.SPIKE_SUPABASE || window.db;
  const notify = (message, kind = 'info') => {
    if (typeof window.spikePremiumToast === 'function') window.spikePremiumToast(message, kind, 5200);
    else console.info('[SPIKE profile editor]', message);
  };
  const fields = () => ['editName','editUsername','editBio','editWebsite','editLocation'].map(id => $(id)?.value ?? '');
  const signature = () => JSON.stringify(fields());

  function openEditor() {
    if (!profile) return;
    $('editName').value = profile.display_name || '';
    $('editUsername').value = profile.username || '';
    $('editBio').value = profile.bio || '';
    $('editWebsite').value = profile.website || '';
    $('editLocation').value = profile.location || '';
    baseline = signature(); dirty = false;
    const overlay = $('editOverlay');
    overlay?.classList.add('open');
    overlay?.setAttribute('aria-hidden', 'false');
    $('editName')?.focus();
  }

  async function closeEditor(force = false) {
    if (!force && dirty && signature() !== baseline) {
      const confirm = window.SPIKEPremiumDialog?.confirm;
      if (typeof confirm === 'function') {
        const discard = await confirm({ title: 'Discard profile changes?', message: 'Your unsaved profile edits will be lost.', confirmText: 'Discard changes', cancelText: 'Keep editing', danger: true });
        if (!discard) return;
      } else {
        notify('Save your changes before closing the editor.', 'warning');
        return;
      }
    }
    $('editOverlay')?.classList.remove('open');
    $('editOverlay')?.setAttribute('aria-hidden', 'true');
    dirty = false;
  }

  function updateDirty() { dirty = signature() !== baseline; }

  async function save(event) {
    event.preventDefault();
    if (saving || !profile) return;
    saving = true;
    const button = $('saveProfileBtn');
    if (button) { button.disabled = true; button.textContent = 'Saving…'; }
    try {
      const display_name = $('editName').value.trim();
      const username = $('editUsername').value.trim().toLowerCase();
      const bio = $('editBio').value.trim();
      let website = $('editWebsite').value.trim();
      const location = $('editLocation').value.trim();
      if (display_name.length < 1 || display_name.length > 80) throw new Error('Display name must be between 1 and 80 characters.');
      if (!/^[a-z0-9._-]{2,40}$/.test(username)) throw new Error('Username must be 2–40 characters using letters, numbers, dots, underscores or hyphens.');
      if (bio.length > 500) throw new Error('Your bio is too long.');
      if (location.length > 100) throw new Error('Location must be 100 characters or fewer.');
      if (website) {
        if (!/^https?:\/\//i.test(website)) website = `https://${website}`;
        const parsed = new URL(website);
        if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) throw new Error('Enter a valid website address.');
        website = parsed.href;
      }
      const patch = { display_name, username, bio, website: website || null, location: location || null, updated_at: new Date().toISOString() };
      const { data, error } = await db().from('profiles').update(patch)
        .eq('id', profile.id).select('id,username,display_name,spike_id,bio,avatar_path,cover_path,website,location,is_private,presence_visible,role,account_status').single();
      if (error) {
        if (error.code === '23505') throw new Error('That username is already taken. Choose another one.');
        throw error;
      }
      profile = data;
      window.dispatchEvent(new CustomEvent('spike:profile-updated', { detail: { profile: data } }));
      baseline = signature(); dirty = false;
      $('editOverlay')?.classList.remove('open');
      $('editOverlay')?.setAttribute('aria-hidden', 'true');
      notify('Your profile has been updated.', 'success');
    } catch (error) {
      console.error('[SPIKE profile save]', error);
      notify(error.message || 'Could not save your profile.', 'error');
    } finally {
      saving = false;
      if (button) { button.disabled = false; button.textContent = 'Save changes'; }
    }
  }

  window.addEventListener('spike:profile-loaded', event => { profile = event.detail?.profile || profile; });
  window.addEventListener('spike:profile-edit-open', openEditor);
  window.addEventListener('spike:profile-updated', event => { if (event.detail?.profile) profile = { ...profile, ...event.detail.profile }; });
  document.addEventListener('DOMContentLoaded', () => {
    $('editForm')?.addEventListener('submit', save);
    ['editName','editUsername','editBio','editWebsite','editLocation'].forEach(id => $(id)?.addEventListener('input', updateDirty));
    $('cancelEdit')?.addEventListener('click', () => { void closeEditor(); });
    $('closeEditProfile')?.addEventListener('click', () => { void closeEditor(); });
    $('editOverlay')?.addEventListener('click', event => { if (event.target.id === 'editOverlay') void closeEditor(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('editOverlay')?.classList.contains('open')) void closeEditor(); });
  }, { once: true });
})();
