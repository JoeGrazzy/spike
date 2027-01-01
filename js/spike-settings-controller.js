/* SPIKE account settings: persist supported privacy fields to the signed-in profile;
   keep device-only feed/notification preferences local and label unsupported fields. */
(() => {
  'use strict';
  if (window.__SPIKE_SETTINGS_CONTROLLER__) return;
  window.__SPIKE_SETTINGS_CONTROLLER__ = true;
  const $ = (id) => document.getElementById(id);
  const PREF_KEY = 'spike-settings-local-v1';
  const localIds = [
    'feedSensitive','feedSpoilers','feedPolitical','feedFollowingOnly','feedMutedKeywords',
    'messageTone','np_likes','np_comments','np_mentions','np_follows','np_friend_requests',
    'np_messages','np_coins','np_purchases','np_announcements','np_system'
  ];
  const defaults = {
    feedSensitive:false,feedSpoilers:true,feedPolitical:true,feedFollowingOnly:false,feedMutedKeywords:'',
    messageTone:false,np_likes:true,np_comments:true,np_mentions:true,np_follows:true,
    np_friend_requests:true,np_messages:true,np_coins:true,np_purchases:true,np_announcements:true,np_system:true
  };
  const say = (message, bad=false) => { const node=$('status'); if(node){node.textContent=message;node.style.color=bad?'#fb7185':'';} };
  const readLocal = () => { try { return {...defaults,...JSON.parse(localStorage.getItem(PREF_KEY)||'{}')}; } catch (_) { return {...defaults}; } };
  const writeLocal = (prefs) => { try { localStorage.setItem(PREF_KEY,JSON.stringify(prefs)); return true; } catch (_) { return false; } };
  function setValue(id,value){const node=$(id);if(!node)return;if(node.type==='checkbox')node.checked=!!value;else node.value=String(value??'');}
  function getValue(id){const node=$(id);if(!node)return undefined;return node.type==='checkbox'?node.checked:node.value;}
  function loadLocal(){const prefs=readLocal();localIds.forEach(id=>setValue(id,prefs[id]));}
  function saveLocal(){const prefs={};localIds.forEach(id=>{prefs[id]=getValue(id)});if(!writeLocal(prefs))throw new Error('This device could not save local preferences. Check browser storage permissions.');try{localStorage.setItem('spike-setting-messageTone',prefs.messageTone?'1':'0')}catch(_){}}
  function markUnsupported(){
    for(const id of ['feedSensitive','feedSpoilers','feedPolitical']){const node=$(id);if(node){node.disabled=true;node.title='Not supported by the current post schema.';const label=node.closest('.row')?.querySelector('small');if(label)label.textContent='Unavailable for now — published posts do not yet store this content classification.';}}
    for(const id of ['posts','media','friends','discovery']){const node=$(id);if(node){node.disabled=true;node.title='This setting is not enforced by the current backend yet.';const label=node.closest('.row')?.querySelector('small');if(label)label.textContent='Unavailable for now — this privacy rule is not yet enforced by SPIKE’s backend. It is disabled so it cannot give a false sense of protection.';}}
    const profile=$('profile');if(profile){profile.querySelectorAll('option').forEach(o=>{if(o.value==='friends')o.remove()});}
    const messages=$('messages');if(messages){messages.querySelectorAll('option').forEach(o=>{if(o.value==='friends')o.value='followers';if(o.value==='followers')o.textContent='People I follow'});}
  }
  async function boot(){
    const client=window.SPIKE_PLATFORM?.getClient?.();
    if(!client){say('Account settings could not connect to SPIKE.',true);return;}
    try{
      const session=await window.SPIKE_PLATFORM.getSession();
      if(!session?.user){location.replace('/');return;}
      const {data,error}=await client.from('profiles').select('id,username,display_name,is_private,presence_visible,message_privacy,account_status').eq('id',session.user.id).maybeSingle();
      if(error)throw error;if(!data)throw new Error('Your account profile could not be found.');
      const accountLabel=$('accountLabel');
      if(accountLabel)accountLabel.textContent=[data.display_name||'SPIKE member',data.username?`@${data.username}`:''].filter(Boolean).join(' · ');
      setValue('online',data.presence_visible!==false);
      setValue('messages',data.message_privacy||'everyone');
      setValue('profile',data.is_private?'private':'public');
      loadLocal();markUnsupported();
      window.dispatchEvent(new CustomEvent('spike:settings-ready',{detail:{userId:session.user.id}}));
      try{localStorage.setItem('spike-setting-messageTone',getValue('messageTone')?'1':'0')}catch(_){}
      const themeSelect=$('theme');const normalizeTheme=raw=>{const n=Number.parseInt(raw,10);if(n===1||n===2||n===3)return n;if(n===4)return 2;if(n===5)return 1;return 1;};if(themeSelect){themeSelect.value=String(normalizeTheme(localStorage.getItem('spike-theme-choice-v3')||'1'));}
      const themeNames={1:'Obsidian Violet',2:'Porcelain Daylight',3:'Jade Carbon'};
      const setupTheme=$('setupTheme');if(setupTheme)setupTheme.textContent=themeNames[Number(themeSelect?.value)||1]||'SPIKE theme';
      const setupPrivacy=$('setupPrivacy');if(setupPrivacy)setupPrivacy.textContent=`Profile: ${data.is_private?'Private':'Public'}`;
      const setupPresence=$('setupPresence');if(setupPresence)setupPresence.textContent=data.presence_visible===false?'Hidden':'Online';
      const setupNotifications=$('setupNotifications');if(setupNotifications)setupNotifications.textContent='Alerts configured';
      const saveButton=$('save');
      const savebar=$('settingsSavebar');
      if(savebar)savebar.classList.remove('is-dirty');
      if(saveButton)saveButton.dataset.dirty='false';
      const localSnapshot=()=>({prefs:localStorage.getItem(PREF_KEY),tone:localStorage.getItem('spike-setting-messageTone')});
      const restoreLocal=snapshot=>{try{if(snapshot.prefs===null)localStorage.removeItem(PREF_KEY);else localStorage.setItem(PREF_KEY,snapshot.prefs);if(snapshot.tone===null)localStorage.removeItem('spike-setting-messageTone');else localStorage.setItem('spike-setting-messageTone',snapshot.tone);}catch(_){}};
      const markDirty=()=>{if(saveButton){saveButton.dataset.dirty='true';saveButton.innerHTML='Save changes <span aria-hidden="true">→</span>';}savebar?.classList.add('is-dirty');say('You have unsaved changes. Save when you are ready.');};
      document.querySelectorAll('#settingsPages input:not([disabled]),#settingsPages select:not([disabled])').forEach(control=>{if(control.id==='theme')return;control.addEventListener('change',markDirty);if(control.type==='text')control.addEventListener('input',markDirty);});
      saveButton?.addEventListener('click',async()=>{
        const button=saveButton;if(button.dataset.dirty!=='true')return;button.disabled=true;say('Saving your settings…');
        const before=localSnapshot();
        try{
          const visibility=getValue('profile');
          const privacy={presence_visible:!!getValue('online'),message_privacy:getValue('messages'),is_private:visibility==='private'};
          if(!['everyone','followers','nobody'].includes(privacy.message_privacy))throw new Error('Choose a valid message privacy option.');
          // Persist device preferences first, then roll them back if the account update fails.
          saveLocal();
          const update=await client.from('profiles').update(privacy).eq('id',session.user.id).select('id').maybeSingle();
          if(update.error)throw update.error;if(!update.data)throw new Error('No account settings were updated. Please sign in again.');
          const setupPrivacy=$('setupPrivacy');if(setupPrivacy)setupPrivacy.textContent=`Profile: ${privacy.is_private?'Private':'Public'}`;
          const setupPresence=$('setupPresence');if(setupPresence)setupPresence.textContent=privacy.presence_visible?'Online':'Hidden';
          button.dataset.dirty='false';button.innerHTML='Saved <span aria-hidden="true">✓</span>';savebar?.classList.remove('is-dirty');
          say('Saved. Account privacy and notification choices sync to SPIKE; appearance, sound and Feed preferences stay on this device.');
          window.dispatchEvent(new CustomEvent('spike:settings-saved',{detail:{userId:session.user.id}}));
        }catch(err){restoreLocal(before);say(err.message||'Settings could not be saved.',true)}finally{button.disabled=false;}
      });
      const passwordForm=$('spikePasswordChangeForm');
      passwordForm?.addEventListener('submit',async(event)=>{
        event.preventDefault();
        const button=$('spikePasswordChangeBtn');
        const feedback=$('spikePasswordChangeStatus');
        const currentPassword=$('securityCurrentPassword')?.value||'';
        const newPassword=$('securityNewPassword')?.value||'';
        const confirmPassword=$('securityConfirmPassword')?.value||'';
        const report=(message,bad=false)=>{if(feedback){feedback.textContent=message;feedback.style.color=bad?'#fb7185':'';}};
        if(!currentPassword)return report('Enter your current password.',true);
        if(newPassword.length<8||newPassword.length>128)return report('Your new password must be between 8 and 128 characters.',true);
        if(newPassword!==confirmPassword)return report('The new passwords do not match.',true);
        if(newPassword===currentPassword)return report('Choose a password different from your current one.',true);
        if(!session.user.email)return report('This account has no email/password sign-in. Use its configured sign-in provider or password recovery.',true);
        button.disabled=true;button.textContent='Updating…';report('Verifying your current password…');
        try{
          // Re-authenticate with the existing credential; currentPassword is not a valid updateUser attribute.
          const reauth=await client.auth.signInWithPassword({email:session.user.email,password:currentPassword});
          if(reauth.error)throw reauth.error;
          const {error}=await client.auth.updateUser({password:newPassword});
          if(error)throw error;
          passwordForm.reset();report('Password updated successfully. Keep it private and do not reuse it on other sites.');
        }catch(error){
          const message=String(error?.message||'Password could not be updated.');
          report(/current.?password|password.*incorrect|invalid.*credentials/i.test(message)?'Your current password was not accepted. Check it and try again.':message,true);
        }finally{button.disabled=false;button.textContent='Update password';}
      });
      say('Settings loaded. Account privacy and notification choices sync to SPIKE; appearance, sound and Feed preferences stay on this device.');
    }catch(err){console.error('[SPIKE Settings]',err);say(err.message||'Settings could not load.',true);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else void boot();
})();
