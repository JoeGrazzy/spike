/* SPIKE Feed Composer View — semantic UI construction; no publishing or state logic. */
(() => {
  'use strict';
  const el = (tag, cls, text) => { const item = document.createElement(tag); if (cls) item.className = cls; if (text !== undefined) item.textContent = text; return item; };
  const button = (cls, text, label) => { const item = el('button', cls, text); item.type = 'button'; if (label) item.setAttribute('aria-label', label); return item; };
  function create(user, profile = null) {
    const root = el('section', 'spike-composer'); root.id = 'spikeNativeComposer'; root.dataset.spikePrimaryComposer = 'true'; root.setAttribute('aria-labelledby', 'spikeComposerTitle');
    const opener = button('spike-composer-launch', '', 'Create a post'); opener.setAttribute('aria-expanded', 'false'); opener.setAttribute('aria-controls', 'spikeComposerForm');
    const displayName = profile?.display_name || profile?.username || 'SPIKE member';
    const avatar = el('span', 'spike-composer-avatar', displayName.trim().slice(0, 1).toUpperCase() || 'S');
    const paintAvatar = value => {
      const avatarUrl = typeof value === 'string' && /^https:\/\//i.test(value.trim()) ? value.trim() : '';
      avatar.replaceChildren();
      if (avatarUrl) { const image = el('img'); image.src = avatarUrl; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.referrerPolicy = 'no-referrer'; image.onerror = () => { image.remove(); avatar.textContent = displayName.trim().slice(0, 1).toUpperCase() || 'S'; }; avatar.append(image); }
      else avatar.textContent = displayName.trim().slice(0, 1).toUpperCase() || 'S';
    };
    paintAvatar(profile?.avatar_path);
    window.addEventListener('spike:profile-media-updated', event => { if (event.detail?.column === 'avatar_path') paintAvatar(event.detail.url); });
    const launchCopy = el('span', 'spike-composer-launch-copy'); launchCopy.append(el('strong', '', 'Create a post'), el('small', '', 'Share a thought, photo, video or audio.'));
    opener.append(avatar, launchCopy, el('span', 'spike-composer-launch-mark', '+'));

    const form = el('form', 'spike-composer-form'); form.id = 'spikeComposerForm'; form.hidden = true;
    const header = el('header', 'spike-composer-header'); const titleWrap = el('div', 'spike-composer-title-wrap');
    titleWrap.append(el('span', 'spike-composer-kicker', 'YOUR SPACE TO SHARE'), el('h2', '', 'Create something worth sharing'), el('p', '', 'Make it yours. Your audience is always in your control.')); titleWrap.querySelector('h2').id = 'spikeComposerTitle';
    const close = button('spike-composer-close', '×', 'Close composer'); header.append(titleWrap, close);
    const bodyWrap = el('div', 'spike-composer-body-wrap'); const body = el('textarea', 'spike-composer-body'); body.id = 'spikeComposerBody'; body.maxLength = 10000; body.rows = 5; body.placeholder = 'What’s happening?'; body.setAttribute('aria-label', 'Post text'); body.autocomplete = 'off';
    const bodyMeta = el('div', 'spike-composer-body-meta'); const prompt = el('span', '', 'A little or a lot — it’s your story.'); const metaRight = el('span', 'spike-composer-meta-right'); const draftState = el('span', 'spike-composer-draft-state', 'Drafts stay on this device'); draftState.setAttribute('aria-live', 'polite'); const count = el('span', 'spike-composer-count', '0 / 10,000'); metaRight.append(draftState, count); bodyMeta.append(prompt, metaRight); bodyWrap.append(body, bodyMeta);

    const fileInput = el('input'); fileInput.type = 'file'; fileInput.id = 'spikeComposerFiles'; fileInput.multiple = true; fileInput.accept = 'image/jpeg,image/png,image/webp,image/avif,video/mp4,audio/mpeg,audio/mp4,audio/webm'; fileInput.hidden = true;
    const toolbar = el('div', 'spike-composer-toolbar'); const addMedia = button('spike-composer-add-media', '', 'Add photos, videos or audio'); addMedia.append(el('span', 'spike-composer-action-icon', '🖼️'), el('span', '', 'Add media'));
    const locationLabel = el('label', 'spike-composer-location'); const location = el('input'); location.type = 'checkbox'; location.id = 'spikeComposerLocation'; const locationIcon = el('span', 'spike-composer-location-icon', '📍'); locationIcon.setAttribute('aria-hidden', 'true'); locationLabel.append(location, locationIcon, el('span', '', 'Add location')); toolbar.append(addMedia, locationLabel);
    const mediaHost = el('div', 'spike-composer-media-grid'); mediaHost.hidden = true; mediaHost.setAttribute('aria-label', 'Selected media previews');

    const footer = el('footer', 'spike-composer-footer'); const audienceWrap = el('div', 'spike-composer-audience-wrap'); audienceWrap.append(el('span', 'spike-composer-field-label', 'AUDIENCE'));
    const audience = el('select', 'spike-composer-audience-state'); audience.id = 'spikeComposerAudience'; audience.setAttribute('aria-label', 'Post audience'); audience.setAttribute('data-native-select',''); audience.setAttribute('data-spike-surface-skip',''); audience.hidden = true;
    [['public','Public'],['followers','Followers'],['private','Only me']].forEach(([value,label]) => { const option = el('option', '', label); option.value = value; audience.append(option); });
    const audienceButton = button('spike-composer-audience-trigger', '', 'Choose who can see this post');
    const audienceIcon = el('span', 'spike-composer-audience-icon', '🌐'); audienceIcon.setAttribute('aria-hidden', 'true');
    const audienceLabel = el('span', 'spike-composer-audience-label', 'Public');
    const audienceChevron = el('span', 'spike-composer-audience-chevron', '⌄'); audienceChevron.setAttribute('aria-hidden', 'true');
    audienceButton.append(audienceIcon, audienceLabel, audienceChevron); audienceButton.setAttribute('aria-haspopup','dialog'); audienceButton.setAttribute('aria-expanded','false'); audienceWrap.append(audienceButton, audience);
    const publish = button('spike-composer-publish', 'Publish post'); publish.type = 'submit'; footer.append(audienceWrap, publish);
    const audienceSheet = el('div','spike-audience-sheet'); audienceSheet.hidden = true; audienceSheet.setAttribute('role','presentation');
    const audienceBackdrop = button('spike-audience-backdrop','','Close audience options');
    const audiencePanel = el('section','spike-audience-panel'); audiencePanel.setAttribute('role','dialog'); audiencePanel.setAttribute('aria-modal','true'); audiencePanel.setAttribute('aria-labelledby','spikeAudienceTitle');
    const audienceHead = el('header','spike-audience-head'); const audienceTitle = el('div',''); audienceTitle.append(el('span','spike-composer-kicker','YOUR POST · YOUR CHOICE'),el('h3','','Post audience'),el('p','','Choose who can see this post.')); audienceTitle.querySelector('h3').id='spikeAudienceTitle';
    const audienceClose = button('spike-composer-close','×','Close audience options'); audienceHead.append(audienceTitle,audienceClose);
    const audienceOptions = el('div','spike-audience-options'); audienceOptions.setAttribute('role','radiogroup'); audienceOptions.setAttribute('aria-label','Post audience');
    const audienceMap = window.SPIKE_DISPLAY?.audiences || {
      public:{icon:'🌐',label:'Public',description:'Anyone on Spike'},
      followers:{icon:'👥',label:'Followers',description:'People who follow you'},
      private:{icon:'🔒',label:'Only me',description:'Only visible to you'}
    };
    const audienceChoices = ['public','followers','private'].map(value => ({value,...audienceMap[value]}));
    audienceChoices.forEach(choice => { const option = button('spike-audience-option'); option.dataset.audience=choice.value; option.setAttribute('role','radio'); option.setAttribute('aria-checked','false'); option.tabIndex=-1; const icon=el('span','spike-audience-option-icon',choice.icon); icon.setAttribute('aria-hidden','true'); const copy=el('span','spike-audience-option-copy'); copy.append(el('strong','',choice.label),el('small','',choice.description)); const check=el('span','spike-audience-check','✓'); check.setAttribute('aria-hidden','true'); option.append(icon,copy,check); option.addEventListener('click',()=>{audience.value=choice.value;audience.dispatchEvent(new Event('change',{bubbles:true}));}); audienceOptions.append(option); });
    audiencePanel.append(audienceHead,audienceOptions); audiencePanel.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const controls=[...audiencePanel.querySelectorAll('button:not(:disabled)')];const first=controls[0],last=controls[controls.length-1];if(!first||!last)return;if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}); audienceSheet.append(audienceBackdrop,audiencePanel); document.body.append(audienceSheet);
    const note = el('p', 'spike-composer-note', 'Up to 8 attachments · 6 MB each. Location is shared only when you enable it on a public post.');
    const status = el('p', 'spike-composer-status', ''); status.id = 'spikeComposerStatus'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    form.append(header, bodyWrap, toolbar, fileInput, mediaHost, footer, note, status); root.append(opener, form);

    const picker = el('div', 'spike-composer-picker'); picker.hidden = true; picker.setAttribute('role', 'presentation');
    const pickerBackdrop = button('spike-composer-picker-backdrop', '', 'Close media picker'); const pickerPanel = el('section', 'spike-composer-picker-panel'); pickerPanel.setAttribute('role', 'dialog'); pickerPanel.setAttribute('aria-modal', 'true'); pickerPanel.setAttribute('aria-labelledby', 'spikeComposerPickerTitle');
    const pickerHead = el('header', 'spike-composer-picker-head'); const pickerTitle = el('div', ''); pickerTitle.append(el('span', 'spike-composer-kicker', 'ADD TO YOUR POST'), el('h3', '', 'Choose your media'), el('p', '', 'Capture a moment or select a file.')); pickerTitle.querySelector('h3').id = 'spikeComposerPickerTitle';
    const pickerClose = button('spike-composer-close', '×', 'Close media picker'); pickerHead.append(pickerTitle, pickerClose);
    const pickerChoices = el('div', 'spike-composer-picker-choices');
    const choice = (symbol, title, description, accept, capture) => { const item = button('spike-composer-picker-choice'); item.append(el('span', 'spike-composer-picker-icon', symbol)); const copy = el('span', 'spike-composer-picker-copy'); copy.append(el('strong', '', title), el('small', '', description)); item.append(copy, el('span', 'spike-composer-picker-arrow', '›')); item.addEventListener('click', () => { fileInput.accept = accept; if (capture) fileInput.setAttribute('capture', capture); else fileInput.removeAttribute('capture'); picker.hidden = true; document.body.classList.remove('spike-composer-picker-open'); fileInput.click(); }); return item; };
    pickerChoices.append(choice('◎', 'Take a photo', 'Open your camera', 'image/*', 'environment'), choice('🖼️', 'Photo & video library', 'Choose photos, videos or audio', 'image/*,video/*,audio/*'), choice('⌁', 'Browse files', 'Select supported media from your device', 'image/jpeg,image/png,image/webp,image/avif,video/mp4,audio/mpeg,audio/mp4,audio/webm'));
    pickerPanel.append(pickerHead, pickerChoices); picker.append(pickerBackdrop, pickerPanel); document.body.append(picker);
    return { root, opener, form, close, body, count, draftState, fileInput, addMedia, location, audience, audienceButton, audienceIcon, audienceLabel, audienceSheet, audienceBackdrop, audienceClose, audienceOptions, publish, status, mediaHost, picker, pickerBackdrop, pickerClose };
  }
  window.SPIKE_COMPOSER_VIEW = Object.freeze({ create });
})();
