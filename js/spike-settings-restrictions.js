/* SPIKE Settings — account restriction manager; reuses existing account tables. */
(() => {
  'use strict';
  if (window.__SPIKE_SETTINGS_RESTRICTIONS__) return;
  window.__SPIKE_SETTINGS_RESTRICTIONS__ = true;
  const $ = id => document.getElementById(id);
  const host = $('spikeRestrictionsList');
  if (!host) return;
  const state = { client:null, user:null, kind:'muted', rows:[], loadSequence:0 };
  const countNode = kind => $(kind === 'muted' ? 'spikeSettingsMutedCount' : 'spikeSettingsBlockedCount');
  const nameOf = person => person.display_name || person.username || 'SPIKE member';
  const profileUrl = id => `profile.html?uid=${encodeURIComponent(id)}`;
  const setCount = (kind,value) => { const node=countNode(kind); if(node)node.textContent=String(value); };
  const setMessage = (message, className='spike-restrictions-loading') => { const node=document.createElement('div');node.className=className;node.textContent=message;host.replaceChildren(node); };
  function render(){
    host.replaceChildren();
    const q=String($('spikeRestrictionsSearch')?.value||'').trim().toLocaleLowerCase();
    const rows=state.rows.filter(person=>!q||`${nameOf(person)} ${person.username||''}`.toLocaleLowerCase().includes(q));
    if(!rows.length){const empty=document.createElement('div');empty.className='spike-restrictions-empty';const title=document.createElement('strong');title.textContent=state.rows.length?(state.kind==='muted'?'No matching muted accounts':'No matching blocked accounts'):(state.kind==='muted'?'No muted accounts':'No blocked accounts');const detail=document.createElement('span');detail.textContent=state.rows.length?'Try another name or username.':(state.kind==='muted'?'People you mute will appear here.':'People you block will appear here.');empty.append(title,detail);host.append(empty);return;}
    rows.forEach(person=>{
      const row=document.createElement('div');row.className='spike-restriction-person';
      const avatar=document.createElement('a');avatar.className='spike-restriction-avatar';avatar.href=profileUrl(person.id);avatar.setAttribute('aria-label',`Open ${nameOf(person)}’s profile`);
      if(person.avatar_path){const img=document.createElement('img');img.src=person.avatar_path;img.alt='';img.loading='lazy';avatar.append(img);}else avatar.textContent=(nameOf(person).trim()[0]||'S').toUpperCase();
      const identity=document.createElement('a');identity.className='spike-restriction-identity';identity.href=profileUrl(person.id);const name=document.createElement('strong');name.textContent=nameOf(person);const username=document.createElement('small');username.textContent=person.username?`@${person.username}`:'SPIKE member';identity.append(name,username);
      const action=document.createElement('button');action.type='button';action.className='spike-restriction-action'+(state.kind==='blocked'?' danger':'');action.textContent=state.kind==='muted'?'Unmute':'Unblock';action.addEventListener('click',()=>changeRestriction(person,action));
      row.append(avatar,identity,action);host.append(row);
    });
  }
  async function load(kind){
    state.kind=kind;state.rows=[];const sequence=++state.loadSequence;
    document.querySelectorAll('[data-restriction-tab]').forEach(tab=>{const active=tab.dataset.restrictionTab===kind;tab.setAttribute('aria-selected',String(active));tab.setAttribute('tabindex',active?'0':'-1');});
    host.setAttribute('aria-labelledby',kind==='muted'?'spikeMutedTab':'spikeBlockedTab');setMessage(`Loading your ${kind} accounts…`);
    try{
      if(!state.client||!state.user)throw new Error('Sign in to manage your muted and blocked accounts.');
      const blocked=kind==='blocked',table=blocked?'blocks':'spike_muted_users',owner=blocked?'blocker_id':'user_id',target=blocked?'blocked_id':'muted_user_id';
      const result=await state.client.from(table).select(`${target},created_at`).eq(owner,state.user.id).order('created_at',{ascending:false}).limit(500);if(result.error)throw result.error;
      const ids=(result.data||[]).map(row=>row[target]).filter(Boolean);
      if(ids.length){const people=await state.client.from('profiles').select('id,username,display_name,avatar_path').in('id',ids);if(people.error)throw people.error;const byId=new Map((people.data||[]).map(person=>[String(person.id),person]));state.rows=ids.map(id=>byId.get(String(id))).filter(Boolean);}
      if(sequence!==state.loadSequence)return;setCount(kind,state.rows.length);render();
    }catch(error){if(sequence!==state.loadSequence)return;console.error('[SPIKE settings restrictions]',error);host.replaceChildren();const wrap=document.createElement('div');wrap.className='spike-restrictions-error';const msg=document.createElement('span');msg.textContent=error?.message||`Could not load ${kind} accounts.`;const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.addEventListener('click',()=>load(kind));wrap.append(msg,retry);host.append(wrap);}
  }
  async function refreshCounts(){
    if(!state.client||!state.user)return;
    const [muted,blocked]=await Promise.all([state.client.from('spike_muted_users').select('muted_user_id',{count:'exact',head:true}).eq('user_id',state.user.id),state.client.from('blocks').select('blocked_id',{count:'exact',head:true}).eq('blocker_id',state.user.id)]);
    if(muted.error)throw muted.error;if(blocked.error)throw blocked.error;setCount('muted',muted.count||0);setCount('blocked',blocked.count||0);
  }
  async function changeRestriction(person,button){
    button.disabled=true;
    try{
      if(state.kind==='blocked'){
        const details={title:`Unblock ${nameOf(person)}?`,message:'They may be able to find your profile and interact with you again, depending on your privacy settings. Unblocking will not automatically follow them.',confirmText:'Unblock account',cancelText:'Keep blocked',danger:true,kicker:'SPIKE PRIVACY'};
        if(!window.SPIKEPremiumDialog?.confirm)throw new Error('The SPIKE confirmation dialog is unavailable. Reload Settings and try again.');const approved=!!(await window.SPIKEPremiumDialog.confirm(details));
        if(!approved){button.disabled=false;return;}
        const result=await state.client.rpc('dm_unblock_user',{p_other_user_id:person.id});if(result.error)throw result.error;
      }else{
        const result=await state.client.from('spike_muted_users').delete().eq('user_id',state.user.id).eq('muted_user_id',person.id);if(result.error)throw result.error;
        try{const prefs=JSON.parse(localStorage.getItem('spike-settings-local-v1')||'{}');prefs.feedMutedUsers=(prefs.feedMutedUsers||[]).map(String).filter(id=>id!==String(person.id));localStorage.setItem('spike-settings-local-v1',JSON.stringify(prefs));}catch(_){/* Cloud state remains authoritative. */}
      }
      state.rows=state.rows.filter(item=>String(item.id)!==String(person.id));setCount(state.kind,state.rows.length);render();window.spikePremiumToast?.(state.kind==='muted'?'Account unmuted.':'Account unblocked.','success',2600);refreshCounts().catch(error=>console.warn('[SPIKE restriction counts]',error));
    }catch(error){console.error('[SPIKE restriction action]',error);window.spikePremiumToast?.(error?.message||'Could not update this account.','error',4000);button.disabled=false;}
  }
  document.querySelectorAll('[data-restriction-tab]').forEach(tab=>tab.addEventListener('click',()=>load(tab.dataset.restrictionTab)));
  $('spikeRestrictionsSearch')?.addEventListener('input',render);
  async function boot(){try{const platform=window.SPIKE_PLATFORM;if(!platform?.getClient||!platform?.getSession)throw new Error('SPIKE account services are not ready. Reload Settings and try again.');state.client=platform.getClient();const session=await platform.getSession();state.user=session?.user||null;if(!state.user)throw new Error('Sign in to manage your muted and blocked accounts.');await refreshCounts();await load('muted');}catch(error){console.error('[SPIKE settings restrictions boot]',error);setMessage(error?.message||'Could not connect to your SPIKE account.','spike-restrictions-error');}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else void boot();
})();
