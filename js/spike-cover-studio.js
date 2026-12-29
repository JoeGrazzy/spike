/* SPIKE Cover Studio — isolated editor, gesture handling and display controller. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const framing = () => window.SPIKE_COVER_FRAMING;
  const service = () => window.SPIKE_COVER_SERVICE;
  const state = { file: null, objectUrl: null, frame: null, busy: false, initialized: false, previousFocus: null, pointers: new Map(), gesture: null, originalFrame: null };
  const notify = (message, kind = 'info') => window.spikePremiumToast?.(message, kind, 4800) || console.info('[SPIKE Cover Studio]', message);
  const profileState = () => window.SPIKE_PROFILE?.getState?.() || {};
  function setFrame(frame) { state.frame = framing().normalize(frame); renderPreview(); }
  function applyDisplay(url, frame) {
    const stage = $('coverArea'), image = $('coverImg');
    if (!stage || !image) return;
    if (!url) { image.removeAttribute('src'); image.classList.add('hidden'); image.style.cssText = ''; return; }
    image.classList.remove('hidden');
    if (image.getAttribute('src') !== url) image.src = url;
    const paint = () => framing().apply(stage, image, frame);
    image.onload = paint;
    if (image.complete && image.naturalWidth) paint();
  }
  function renderPreview() {
    const stage = $('coverEditorPreview'), image = $('coverEditorImg');
    if (!stage || !image || !image.naturalWidth) return;
    framing().apply(stage, image, state.frame);
    const slider = $('coverZoom'), output = $('coverZoomValue');
    if (slider) slider.value = String(state.frame.zoom);
    if (output) output.textContent = `${Math.round(state.frame.zoom)}%`;
  }
  function syncStageRatio() {
    const stage = $('coverEditorPreview'), cover = $('coverArea');
    if (!stage || !cover) return;
    const rect = cover.getBoundingClientRect();
    if (rect.width && rect.height) stage.style.aspectRatio = `${rect.width} / ${rect.height}`;
    requestAnimationFrame(renderPreview);
  }
  function show(file) {
    const overlay = $('coverEditorOverlay'), image = $('coverEditorImg');
    if (!overlay || !image || state.busy) return;
    if (file && (!String(file.type || '').startsWith('image/') || file.size > 10 * 1024 * 1024)) {
      notify(String(file.type || '').startsWith('image/') ? 'Cover photos must be 10 MB or smaller.' : 'Choose a valid image file.', String(file.type || '').startsWith('image/') ? 'warning' : 'error');
      return;
    }
    const currentProfile = profileState().profile;
    if (!file && !currentProfile?.cover_path) { notify('Choose a cover photo first.', 'warning'); return; }
    state.previousFocus = document.activeElement === $('coverFile') ? $('coverEdit') : document.activeElement;
    state.file = file || null;
    state.originalFrame = framing().normalize(profileState().user?.user_metadata?.spike_cover_frame || framing().DEFAULT);
    state.frame = file ? framing().normalize(framing().DEFAULT) : state.originalFrame;
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
    if (file) {
      state.objectUrl = URL.createObjectURL(file);
      image.onload = renderPreview;
      image.onerror = () => { notify('This image could not be previewed. Choose another photo.', 'error'); close(); };
      image.src = state.objectUrl;
      $('coverEditorTitle').textContent = 'Create your cover';
      $('coverEditorHelp').textContent = 'Position your photo exactly how you want it to appear on your profile.';
      $('coverEditorSave').textContent = 'Upload & save cover';
    } else {
      const url = currentProfile.cover_path;
      image.onload = renderPreview;
      image.onerror = () => notify('Your current cover could not be loaded. Please retry.', 'error');
      image.src = url;
      $('coverEditorTitle').textContent = 'Fine-tune your cover';
      $('coverEditorHelp').textContent = 'Move and zoom your cover. The preview uses the same framing as your profile banner.';
      $('coverEditorSave').textContent = 'Save framing';
    }
    $('coverEditorOverlay').classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    syncStageRatio();
    $('coverEditorClose')?.focus({ preventScroll: true });
  }
  function close() {
    if (state.busy) return;
    $('coverEditorOverlay')?.classList.remove('open');
    $('coverEditorOverlay')?.setAttribute('aria-hidden', 'true');
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null; state.file = null; state.pointers.clear(); state.gesture = null;
    const button = $('coverEditorSave'); if (button) { button.disabled = false; button.textContent = 'Save framing'; }
    const profile = profileState().profile;
    if (profile) applyDisplay(profile.cover_path, state.originalFrame || profileState().user?.user_metadata?.spike_cover_frame || framing().DEFAULT);
    if (state.previousFocus?.isConnected) state.previousFocus.focus({ preventScroll: true });
    state.previousFocus = null;
  }
  async function save() {
    const button = $('coverEditorSave'), { user, profile } = profileState();
    if (!button || button.disabled || state.busy || !user || !profile) return;
    state.busy = true; button.disabled = true;
    const file = state.file, frame = framing().normalize(state.frame);
    try {
      button.textContent = file ? 'Uploading cover…' : 'Saving framing…';
      if (file) {
        const result = await service().uploadAndSave(file, user.id, frame, profile.cover_path);
        profile.cover_path = result.url;
        if (result.user) user.user_metadata = result.user.user_metadata;
        state.originalFrame = result.frame;
        applyDisplay(result.url, result.frame);
        window.dispatchEvent(new CustomEvent('spike:profile-media-updated', { detail: { column: 'cover_path', url: result.url, frame: result.frame } }));
        notify('Your new cover is saved and matches the preview.', 'success');
      } else {
        const result = await service().saveFrame(frame);
        if (result.user) user.user_metadata = result.user.user_metadata;
        state.originalFrame = result.frame;
        applyDisplay(profile.cover_path, result.frame);
        notify('Your cover framing has been saved.', 'success');
      }
      state.busy = false;
      close();
    } catch (error) {
      console.error('[SPIKE Cover Studio save]', error);
      notify(error.message || 'Your cover could not be saved. Your existing cover has been kept.', 'error');
    } finally {
      state.busy = false; button.disabled = false;
      button.textContent = state.file ? 'Upload & save cover' : 'Save framing';
    }
  }
  function bindGestures() {
    const stage = $('coverEditorPreview');
    if (!stage || stage.dataset.coverStudioGestures === '1') return;
    stage.dataset.coverStudioGestures = '1';
    stage.style.touchAction = 'none';
    const image = $('coverEditorImg');
    stage.addEventListener('pointerdown', event => {
      if (!image?.naturalWidth || state.busy) return;
      event.preventDefault(); try { stage.setPointerCapture?.(event.pointerId); } catch (_) {}
      state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      state.gesture = { frame: { ...state.frame }, points: [...state.pointers.values()], distance: distance([...state.pointers.values()]) };
      stage.classList.add('is-interacting');
    });
    stage.addEventListener('pointermove', event => {
      if (!state.pointers.has(event.pointerId) || !state.gesture) return;
      event.preventDefault(); state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const points = [...state.pointers.values()], base = state.gesture;
      if (points.length >= 2 && base.points.length >= 2) {
        const ratio = distance(points) / Math.max(1, base.distance);
        state.frame = framing().withPinch(base.frame, ratio);
      } else if (points.length === 1) {
        const dx = points[0].x - base.points[0].x, dy = points[0].y - base.points[0].y;
        state.frame = framing().fromDrag(base.frame, dx, dy, stage, image);
      }
      renderPreview();
    });
    const end = event => {
      if (!state.pointers.has(event.pointerId)) return;
      state.pointers.delete(event.pointerId);
      if (!state.pointers.size) { state.gesture = null; stage.classList.remove('is-interacting'); }
      else { const points = [...state.pointers.values()]; state.gesture = { frame: { ...state.frame }, points, distance: distance(points) }; }
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => stage.addEventListener(type, end));
    stage.addEventListener('contextmenu', event => event.preventDefault());
  }
  function distance(points) { return points.length < 2 ? 1 : Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y); }
  function init() {
    if (state.initialized) return; state.initialized = true;
    $('coverEdit')?.addEventListener('click', () => $('coverFile')?.click());
    $('coverAdjust')?.addEventListener('click', () => show());
    $('coverEditorClose')?.addEventListener('click', close);
    $('coverEditorCancel')?.addEventListener('click', close);
    $('coverEditorSave')?.addEventListener('click', save);
    $('coverReset')?.addEventListener('click', () => setFrame(framing().DEFAULT));
    $('coverZoom')?.addEventListener('input', event => setFrame({ ...state.frame, zoom: Number(event.target.value) }));
    $('coverFile')?.addEventListener('change', event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) show(file); });
    bindGestures();
    document.addEventListener('keydown', event => {
      const overlay = $('coverEditorOverlay');
      if (!overlay?.classList.contains('open')) return;
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key === 'Tab') {
        const focusable = [...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),[href],[tabindex]:not([tabindex="-1"])')].filter(node => !node.hidden);
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    $('coverEditorOverlay')?.addEventListener('click', event => { if (event.target === $('coverEditorOverlay')) close(); });
    window.addEventListener('resize', () => { const profile = profileState().profile; if (profile) applyDisplay(profile.cover_path, state.originalFrame || profileState().user?.user_metadata?.spike_cover_frame || framing().DEFAULT); if ($('coverEditorOverlay')?.classList.contains('open')) syncStageRatio(); }, { passive: true });
    window.addEventListener('spike:profile-loaded', event => {
      const profile = event.detail?.profile || profileState().profile;
      const user = profileState().user;
      state.originalFrame = framing().normalize(user?.user_metadata?.spike_cover_frame || framing().DEFAULT);
      applyDisplay(profile?.cover_path, state.originalFrame);
    });
    window.addEventListener('spike:profile-updated', event => { const profile = event.detail?.profile; if (profile) applyDisplay(profile.cover_path, state.originalFrame || framing().DEFAULT); });
    window.addEventListener('spike:profile-media-updated', event => { const d = event.detail || {}; if (d.column === 'cover_path') { state.originalFrame = framing().normalize(d.frame || state.originalFrame || framing().DEFAULT); applyDisplay(d.url, state.originalFrame); } });
    const initial = profileState(); if (initial.profile) { state.originalFrame = framing().normalize(initial.user?.user_metadata?.spike_cover_frame || framing().DEFAULT); applyDisplay(initial.profile.cover_path, state.originalFrame); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  window.SPIKE_COVER_STUDIO = Object.freeze({ open: show, close, render: applyDisplay, getFrame: () => ({ ...(state.originalFrame || state.frame || framing().DEFAULT) }) });
})();
