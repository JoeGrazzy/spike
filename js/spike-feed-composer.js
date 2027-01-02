/* SPIKE Feed Composer — lifecycle and orchestration only. */
(() => {
  'use strict';
  let mounted = false;
  let publishing = false;
  const draftKey = userId => `spike-composer-draft-v1:${userId}`;
  const announce = (view, message, type = 'info') => { view.status.textContent = message; view.status.dataset.state = type; };
  const focus = element => element?.focus?.({ preventScroll: true });
  const audienceLabelFor = value => window.SPIKE_DISPLAY?.audienceFor?.(value)
    || ({ public:{icon:'🌐',label:'Public'}, followers:{icon:'👥',label:'Followers'}, only_me:{icon:'🔒',label:'Only me'}, private:{icon:'🔒',label:'Only me'} }[value] || {icon:'🌐',label:'Public'});
  const normalizeAudience = value => value === 'only_me' ? 'private' : value;
  function closePicker(view) { view.picker.hidden = true; document.body.classList.remove('spike-composer-picker-open'); focus(view.addMedia); }
  function mount(user, profile = null) {
    if (mounted || document.getElementById('spikeNativeComposer') || !document.getElementById('posts')) return;
    const { root, opener, form, close, body, count, draftState, fileInput, addMedia, location, audience, audienceButton, audienceIcon, audienceLabel, audienceSheet, audienceBackdrop, audienceClose, audienceOptions, publish, status, mediaHost, picker, pickerBackdrop, pickerClose } = window.SPIKE_COMPOSER_VIEW.create(user, profile);
    const view = { root, opener, form, close, body, count, draftState, fileInput, addMedia, location, audience, audienceButton, audienceIcon, audienceLabel, audienceSheet, audienceBackdrop, audienceClose, audienceOptions, publish, status, mediaHost, picker, pickerBackdrop, pickerClose };
    const savedDraftKey = draftKey(user.id);
    const media = window.SPIKE_COMPOSER_MEDIA.createMediaManager({ input: fileInput, host: mediaHost, announce: (message, type) => announce(view, message, type) });
    document.getElementById('posts').before(root);
    mounted = true;
    const syncAudience = () => {
      const normalized = normalizeAudience(audience.value);
      if (normalized !== audience.value) audience.value = normalized;
      const { icon, label } = audienceLabelFor(normalized);
      audienceIcon.textContent = icon;
      audienceLabel.textContent = label;
      audienceButton.setAttribute('aria-label', `Post audience: ${label}. Change audience`);
      audienceOptions.querySelectorAll('[data-audience]').forEach(option => {
        const active = option.dataset.audience === normalized;
        option.classList.toggle('is-selected', active);
        option.setAttribute('aria-pressed', String(active));
        option.setAttribute('aria-checked', String(active));
        option.tabIndex = active ? 0 : -1;
      });
    };
    const closeAudience = () => { audienceSheet.hidden = true; audienceButton.setAttribute('aria-expanded','false'); document.body.classList.remove('spike-audience-open'); audienceButton.focus({preventScroll:true}); };
    const openAudience = () => { audienceSheet.hidden = false; audienceButton.setAttribute('aria-expanded','true'); document.body.classList.add('spike-audience-open'); audienceSheet.querySelector(`[data-audience="${audience.value}"]`)?.focus({preventScroll:true}); };
    const syncLocation = () => { const allowed = audience.value === 'public'; location.disabled = !allowed; if (!allowed) location.checked = false; location.closest('label').classList.toggle('is-disabled', !allowed); location.closest('label').classList.toggle('is-selected', location.checked); syncAudience(); };
    const setBusy = busy => { publishing = busy; [publish, close, opener, body, addMedia, location, audience, audienceButton, fileInput].forEach(control => { control.disabled = busy; }); publish.textContent = busy ? 'Publishing…' : 'Publish post'; form.setAttribute('aria-busy', String(busy)); if (!busy) syncLocation(); };
    const openForm = () => { form.hidden = false; opener.hidden = true; opener.setAttribute('aria-expanded', 'true'); root.classList.add('is-open'); announce(view, ''); };
    const saveDraft = () => {
      const text = body.value.slice(0, 10000);
      if (!text.trim()) {
        try { localStorage.removeItem(savedDraftKey); } catch (error) { console.info('[SPIKE composer] Draft cleanup unavailable:', error?.message || error); }
        draftState.textContent = 'Drafts stay on this device';
        return;
      }
      try {
        localStorage.setItem(savedDraftKey, JSON.stringify({ version: 2, body: text, visibility: audience.value, updatedAt: Date.now() }));
        draftState.textContent = 'Draft saved on this device';
      } catch (error) {
        draftState.textContent = 'Draft could not be saved';
        console.info('[SPIKE composer] Local draft unavailable:', error?.message || error);
      }
    };
    try {
      const saved = localStorage.getItem(savedDraftKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.body === 'string' && parsed.body.trim()) {
          body.value = parsed.body.slice(0, 10000);
          if (['public', 'followers', 'private', 'only_me'].includes(parsed.visibility)) audience.value = normalizeAudience(parsed.visibility);
          count.textContent = `${body.value.length.toLocaleString()} / 10,000`;
          draftState.textContent = 'Draft restored from this device';
        }
      }
    } catch (error) { console.info('[SPIKE composer] Local draft unavailable:', error?.message || error); }
    const closeForm = ({ discard = false } = {}) => { if (publishing && !discard) return; if (discard) { body.value = ''; count.textContent = '0 / 10,000'; media.clear(); location.checked = false; audience.value = 'public'; try { localStorage.removeItem(savedDraftKey); } catch (_) {} draftState.textContent = 'Drafts stay on this device'; } else saveDraft(); closePicker(view); if (!audienceSheet.hidden) closeAudience(); form.hidden = true; opener.hidden = false; opener.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); announce(view, ''); syncLocation(); focus(opener); };
    opener.addEventListener('click', openForm);
    close.addEventListener('click', () => closeForm());
    body.addEventListener('input', () => { count.textContent = `${body.value.length.toLocaleString()} / 10,000`; saveDraft(); });
    audience.addEventListener('change', () => { syncLocation(); saveDraft(); });
    audienceButton.addEventListener('click',openAudience);
    audienceBackdrop.addEventListener('click',closeAudience);
    audienceClose.addEventListener('click',closeAudience);
    audienceOptions.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeAudience();return;}if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){event.preventDefault();const options=[...audienceOptions.querySelectorAll('[role=radio]')];const current=options.indexOf(document.activeElement);const nextIndex=event.key==='Home'?0:event.key==='End'?options.length-1:(current+(event.key==='ArrowDown'||event.key==='ArrowRight'?1:-1)+options.length)%options.length;const next=options[nextIndex];next?.click();next?.focus({preventScroll:true});}});
    audienceOptions.addEventListener('click',event=>{if(event.target.closest('[data-audience]'))closeAudience();});
    location.addEventListener('change',()=>location.closest('label').classList.toggle('is-selected',location.checked));
    addMedia.addEventListener('click', () => { picker.hidden = false; document.body.classList.add('spike-composer-picker-open'); focus(pickerClose); });
    pickerBackdrop.addEventListener('click', () => closePicker(view));
    pickerClose.addEventListener('click', () => closePicker(view));
    picker.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); closePicker(view); return; } if (event.key === 'Tab') { const controls = [...picker.querySelectorAll('button:not(:disabled)')]; const first = controls[0]; const last = controls[controls.length - 1]; if (!first || !last) return; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !audienceSheet.hidden) { event.preventDefault(); closeAudience(); return; } if (event.key === 'Escape' && !form.hidden && picker.hidden && !publishing) closeForm(); });
    syncLocation();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (publishing) return;
      const draft = { body: body.value, files: media.getFiles(), visibility: audience.value };
      const shareLocation = location.checked;
      try { window.SPIKE_COMPOSER_CORE.validateDraft(draft); }
      catch (error) { announce(view, error.message, 'error'); return; }
      setBusy(true); announce(view, 'Preparing your post…');
      try {
        let coordinates = null;
        if (shareLocation) {
          if (audience.value !== 'public') throw new Error('Location can only be attached to public posts.');
          if (!navigator.geolocation) throw new Error('Location sharing is unavailable in this browser.');
          announce(view, 'Waiting for location permission…');
          coordinates = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(
            position => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
            error => reject(new Error(error.code === 1 ? 'Location permission was denied. Turn off location sharing or allow access and try again.' : 'Your location could not be found. Try again or publish without it.')),
            { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
          ));
        }
        announce(view, 'Publishing your post…');
        await window.SPIKE_POSTS.publishPost({ ...draft, shareLocation, location: coordinates });
        closeForm({ discard: true });
        window.spikePremiumToast?.('Your post has been published.', 'success', 3200);
        try { await window.SPIKE_FEED?.refresh(); }
        catch (refreshError) { console.warn('[SPIKE feed] Published; refresh failed:', refreshError); window.spikePremiumToast?.('Your post is published, but the feed could not refresh.', 'warning', 5200); }
      } catch (error) {
        announce(view, error?.message || 'SPIKE could not publish your post. Please try again.', 'error');
        window.spikePremiumToast?.(error?.message || 'Could not publish this post.', 'error', 6500);
      } finally { setBusy(false); }
    });
  }
  window.SPIKE_FEED_COMPOSER = Object.freeze({ mount });
})();
