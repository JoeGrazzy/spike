/* SPIKE notifications: RLS-scoped inbox, filters, read state, deletion and realtime. */
(() => {
  'use strict';
  const db=()=>window.SPIKE_SUPABASE||window.db,$=id=>document.getElementById(id);
  const loaderController=window.SpikeLoader?.register($('loader'),{minVisibleMs:260,stallMs:10000,stallMessage:'Your activity is taking longer than usual. Check your connection.',retryElement:$('notificationsLoaderRetry'),retry:'reload',subtitleElement:$('notificationsLoaderSubtitle'),stageElement:$('notificationsLoaderStage')});
  const hidePageLoader=()=>{if(loaderController)loaderController.hide();else $('loader')?.classList.add('hide');};
  const withTimeout=(promise,ms,message)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=window.setTimeout(()=>reject(new Error(message)),ms);})]).finally(()=>window.clearTimeout(timer));};
  let user=null,rows=[],filter='all',channel=null,busy=false,loadAgain=false,lastResumeRefreshAt=0;
  const heardNotificationIds=new Set();
  let channelHasSubscribed=false;
  function playIncomingAlert(row){
    const id=String(row?.id||'');
    if(!id||heardNotificationIds.has(id))return;
    heardNotificationIds.add(id);
    if(heardNotificationIds.size>300){const oldest=heardNotificationIds.values().next().value;heardNotificationIds.delete(oldest);}
    try{window.SPIKENotificationSound?.play({force:true});}catch(error){console.info('[SPIKE notifications] alert sound unavailable',error?.message||error);}
  }
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const time=v=>v?new Date(v).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  const display=window.SPIKE_DISPLAY;
  const displayType=row=>display?.formatEventLabel(row?.type)||String(row?.type||'Activity').replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const displayTitle=row=>display?.formatEventTitle(row?.title,row?.type)||String(row?.title||displayType(row));
  const notificationIcon=row=>display?.formatEventIcon(row?.type)||'🔔';
  const notificationPrefs=()=>{try{return JSON.parse(localStorage.getItem('spike-settings-local-v1')||'{}')}catch(_){return {}}};
  const preferenceKey=row=>{const t=String(row.type||'').toLowerCase();if(t.includes('like'))return'np_likes';if(t.includes('comment'))return'np_comments';if(t.includes('mention'))return'np_mentions';if(t.includes('friend')||t.includes('request'))return'np_friend_requests';if(t.includes('follow'))return'np_follows';if(t.includes('message'))return'np_messages';if(t.includes('coin')||t.includes('reward')||t.includes('gift'))return'np_coins';if(t.includes('purchase')||t.includes('payment'))return'np_purchases';if(t.includes('announcement'))return'np_announcements';if(t.includes('system')||t.includes('security'))return'np_system';return null;};
  const category=row=>{const t=String(row.type||'').toLowerCase();if(t.includes('mention'))return'mentions';if(t.includes('announcement')||t.includes('system')||t.includes('security')||t.includes('wallet'))return'important';return'social';};
  function toast(message,type='info'){if(typeof window.spikePremiumToast==='function')window.spikePremiumToast(message,type,3200);else console.info('[SPIKE notifications]',message);}
  function showNotificationToast(row){const host=$('spikeNotificationToastHost');if(!host)return;const card=el('article','spike-notification-toast');const icon=el('span','spike-notification-toast-icon',notificationIcon(row));icon.setAttribute('aria-hidden','true');const body=el('span','spike-notification-toast-body');body.append(el('strong','spike-notification-toast-title',displayTitle(row)),el('span','spike-notification-toast-preview',row.body||''));const meta=el('span','spike-notification-toast-meta');meta.append(el('time','notif-time',time(row.created_at)),el('span','notif-chip',displayType(row)));body.append(meta);card.append(icon,body);host.replaceChildren(card);window.setTimeout(()=>card.remove(),5200);}
  let modalReturnFocus=null,modalCloseTimer=null;
  async function requestDestination(row){
    const type=String(row?.type||'').toLowerCase().replace(/[\s-]+/g,'_');
    const entityType=String(row?.entity_type||'').toLowerCase().replace(/[\s-]+/g,'_');
    const entityId=String(row?.entity_id||'').trim();
    const isFriendRequest=type.includes('friend')&&type.includes('request');
    const isFollowRequest=type.includes('follow')&&type.includes('request');
    if(isFriendRequest||isFollowRequest){
      const actorId=String(row?.actor_id||((/^(user|profile|member)$/i.test(entityType))?entityId:'')||'').trim();
      const params=new URLSearchParams({tab:'requests'});
      if(actorId)params.set('highlight',actorId);
      return `friends.html?${params.toString()}`;
    }
    const isMessage=type.includes('message')||type==='dm'||entityType==='message'||entityType==='conversation';
    if(isMessage&&entityId){
      let conversationId=entityId, messageId='';
      if(entityType==='message'||type.includes('message')&&entityType!=='conversation'){
        const {data,error}=await db().from('messages').select('id,conversation_id').eq('id',entityId).maybeSingle();
        if(error)throw error;
        if(!data)return null;
        conversationId=String(data.conversation_id);messageId=String(data.id);
      }
      const params=new URLSearchParams({conversation_id:conversationId});
      if(messageId)params.set('message_id',messageId);
      return `message.html?${params.toString()}`;
    }
    if(row?.actor_id&&(/follow|profile/i.test(type))){return `profile.html?user_id=${encodeURIComponent(row.actor_id)}`;}
    return null;
  }
  function openModal(row){
    const modal=$('notificationModal');if(!modal)return;
    if(modalCloseTimer){window.clearTimeout(modalCloseTimer);modalCloseTimer=null;}
    modal.classList.remove('is-closing');
    modalReturnFocus=document.activeElement;
    $('notificationModalIcon').textContent=notificationIcon(row);
    $('notificationModalTitle').textContent=displayTitle(row);
    $('notificationModalMeta').textContent=`${displayType(row)} · ${time(row.created_at)}`;
    $('notificationModalBody').textContent=String(row.body||'No additional details.');
    const context=$('notificationModalContext');
    if(context){const details=[];if(row.entity_type)details.push(`Related to: ${String(row.entity_type).replace(/[_-]+/g,' ')}`);context.textContent=details.join(' · ');context.hidden=!details.length;}
    const actions=$('notificationModalAction');if(actions)actions.replaceChildren();
    modal.setAttribute('aria-hidden','false');modal.classList.add('open');document.body.classList.add('spike-notification-modal-open');
    requestAnimationFrame(()=>modal.querySelector('#notificationModalClose')?.focus());
  }
  function closeModal(){
    const modal=$('notificationModal');if(!modal||modal.getAttribute('aria-hidden')==='true'||modal.classList.contains('is-closing'))return;
    modal.classList.add('is-closing');
    if(modalCloseTimer)window.clearTimeout(modalCloseTimer);
    modalCloseTimer=window.setTimeout(()=>{
      modal.setAttribute('aria-hidden','true');modal.classList.remove('open','is-closing');document.body.classList.remove('spike-notification-modal-open');
      if(modalReturnFocus?.isConnected)modalReturnFocus.focus();modalReturnFocus=null;modalCloseTimer=null;
    },260);
  }
  function trapModalFocus(event){
    const modal=$('notificationModal');if(!modal||modal.getAttribute('aria-hidden')!=='false'||event.key!=='Tab')return;
    const focusable=[...modal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(node=>node.offsetParent!==null);
    if(!focusable.length){event.preventDefault();modal.focus();return;}
    const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
  async function setRead(id){const {error}=await db().from('notifications').update({is_read:true}).eq('id',id).eq('user_id',user.id);if(error)throw error;const row=rows.find(x=>x.id===id);if(row)row.is_read=true;render();}
  function render(){
    const list=$('notificationList');if(!list)return;
    const query=String($('notificationSearch')?.value||'').trim().toLowerCase();
    const prefs=notificationPrefs();
    const visible=rows.filter(r=>{const pref=preferenceKey(r);return (!pref||prefs[pref]!==false)&&(filter!=='unread'||!r.is_read)&&(filter==='all'||filter==='unread'||category(r)===filter)&&(!query||`${r.title} ${r.body} ${r.type}`.toLowerCase().includes(query));});
    list.replaceChildren();
    const unreadCount=rows.filter(row=>!row.is_read).length;
    const counts={all:rows.length,unread:unreadCount,mentions:rows.filter(row=>category(row)==='mentions').length,social:rows.filter(row=>category(row)==='social').length,important:rows.filter(row=>category(row)==='important').length};
    Object.entries(counts).forEach(([key,value])=>{const badge=document.querySelector(`[data-filter-count="${key}"]`);if(badge)badge.textContent=String(value);});
    const clearButton=$('clearNotificationSearch');
    if(clearButton){clearButton.hidden=!query;clearButton.disabled=!query;}
    if(!visible.length){
      const empty=el('div','empty');
      const icon=el('div','empty-icon');icon.setAttribute('aria-hidden','true');
      const bell=document.createElementNS('http://www.w3.org/2000/svg','svg');bell.setAttribute('viewBox','0 0 24 24');
      const bellPath=document.createElementNS('http://www.w3.org/2000/svg','path');bellPath.setAttribute('d','M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4');bell.append(bellPath);icon.append(bell);
      empty.append(icon,el('strong','',rows.length?'Nothing matches this filter':'You are all caught up'),el('div','muted','New activity will appear here.'));
      if(query||filter!=='all'){const reset=el('button','empty-reset',query&&filter!=='all'?'Clear search & filters':query?'Clear search':'Reset filters');reset.type='button';reset.addEventListener('click',()=>{const input=$('notificationSearch');if(input)input.value='';filter='all';document.querySelectorAll('[data-filter]').forEach(button=>{const active=button.dataset.filter==='all';button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});render();});empty.append(reset);}
      list.append(empty);
    }
    const dayBucket = row => { const date = new Date(row.created_at || 0); const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()); const delta = Math.round((today - day) / 86400000); return delta <= 0 ? 'Today' : delta === 1 ? 'Yesterday' : 'Earlier'; };
    const buckets = new Map();
    visible.forEach(row => { const key = dayBucket(row); if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(row); });
    ['Today','Yesterday','Earlier'].forEach(bucket => {
      const group = buckets.get(bucket); if (!group?.length) return;
      const section = el('section', 'spike-notification-group');
      const heading = el('h2', 'spike-notification-group-title', bucket);
      const count = el('span', 'spike-notification-group-count', `${group.length}`);
      heading.append(count); section.append(heading);
      group.forEach(row => {
      const card=el('article',`notification${row.is_read?'':' unread'} ${category(row)==='important'?'priority-system':category(row)==='social'?'priority-social':''}`);
      const button=el('button','notification-open');button.type='button';
      const avatar=el('span','notif-avatar',notificationIcon(row));
      const body=el('span','notif-body');body.append(el('strong','notif-title',displayTitle(row)),el('span','notif-preview',row.body||''));
      const meta=el('span','notif-meta');meta.append(el('time','notif-time',time(row.created_at)),el('span','notif-chip',displayType(row)));body.append(meta);button.append(avatar,body);if(!row.is_read)button.append(el('span','notif-new','NEW'));button.addEventListener('click',async()=>{try{if(!row.is_read)await setRead(row.id);const destination=await requestDestination(row);if(destination){location.assign(destination);return;}openModal(row);}catch(e){toast(e.message||'Could not update notification.','error');}});card.append(button);section.append(card);
      });
      list.append(section);
    });
    const unread=rows.filter(x=>!x.is_read).length;
    $('markAll').disabled=!unread;
    $('statusSub').textContent=`${rows.length} notification${rows.length===1?'':'s'} · ${unread} unread`;
  }
  async function load(){if(!user)return;if(busy){loadAgain=true;return;}busy=true;$('statusSub').textContent='Syncing your activity…';try{const client=db();if(!client)throw new Error('SPIKE database is not ready. Refresh this page and try again.');const {data,error}=await withTimeout(client.from('notifications').select('id,user_id,actor_id,type,entity_type,entity_id,title,body,is_read,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100),15000,'Notifications took too long to load. Check your connection and retry.');if(error)throw error;rows=data||[];render();}catch(e){console.error('[SPIKE notifications]',e);const list=$('notificationList');if(list){list.replaceChildren();const message=el('div','empty error',e.message||'Notifications could not load.');const retry=el('button','btn primary','Retry');retry.type='button';retry.addEventListener('click',load);message.append(retry);list.append(message);}$('statusSub').textContent='Connection issue · Retry loading your activity';}finally{busy=false;hidePageLoader();if(loadAgain){loadAgain=false;queueMicrotask(()=>load());}}}
  async function markAll(){const ids=rows.filter(x=>!x.is_read).map(x=>x.id);if(!ids.length)return;const {error}=await db().from('notifications').update({is_read:true}).in('id',ids).eq('user_id',user.id);if(error)throw error;rows.forEach(x=>x.is_read=true);render();toast('All notifications marked as read.','success');}
  async function removeWhere(predicate,message){const ids=rows.filter(predicate).map(x=>x.id);if(!ids.length){toast('There is nothing to delete.','info');return;}if(!await window.SPIKEPremiumDialog.confirm({title:'Confirm notification removal',message,confirmText:'Delete',cancelText:'Keep notifications',danger:true}))return;const {error}=await db().from('notifications').delete().in('id',ids).eq('user_id',user.id);if(error)throw error;rows=rows.filter(x=>!ids.includes(x.id));render();toast('Notifications deleted.','success');}
  async function boot(){const client=db();if(!client)throw new Error('SPIKE database did not initialize. Refresh this page and try again.');const {data,error}=await withTimeout(client.auth.getUser(),12000,'Session verification timed out. Check your connection and retry.');if(error)throw error;if(!data.user)throw new Error('Your session has expired. Please sign in again.');user=data.user;
    $('refreshBtn')?.addEventListener('click',load);$('markAll')?.addEventListener('click',()=>markAll().catch(e=>toast(e.message,'error')));document.querySelectorAll('[data-spike-nav=\"discover\"]').forEach(button=>button.addEventListener('click',()=>{location.href='feed.html#discover';}));
    $('moreActionsBtn')?.addEventListener('click',()=>{const p=$('bulkPanel');p.hidden=!p.hidden;p.style.display=p.hidden?'none':'flex';$('moreActionsBtn').setAttribute('aria-expanded',String(!p.hidden));});
    $('clearAll')?.addEventListener('click',()=>removeWhere(()=>true,'Delete all your notifications? This cannot be undone.').catch(e=>toast(e.message,'error')));
    $('deleteRead')?.addEventListener('click',()=>removeWhere(x=>x.is_read,'Delete all read notifications? This cannot be undone.').catch(e=>toast(e.message,'error')));
    $('notificationSearch')?.addEventListener('input',render);$('clearNotificationSearch')?.addEventListener('click',()=>{const input=$('notificationSearch');if(input){input.value='';input.focus();}render();});document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});render();}));
    $('notificationModalClose')?.addEventListener('click',closeModal);$('notificationModal')?.addEventListener('click',e=>{if(e.target.id==='notificationModal')closeModal();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();trapModalFocus(e);});
    await load();channel=client.channel('spike-notifications-'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'notifications',filter:`user_id=eq.${user.id}`},payload=>{
      const eventType=String(payload?.eventType||payload?.event||'').toUpperCase();
      const incoming=payload?.new;
      if(eventType==='INSERT'){
        if(!incoming||!incoming.id||rows.some(row=>String(row.id)===String(incoming.id)))return;
        rows.unshift(incoming);rows=rows.slice(0,100);render();
        if(document.visibilityState==='visible'){playIncomingAlert(incoming);showNotificationToast(incoming);}
        return;
      }
      if(eventType==='UPDATE'){
        if(!incoming?.id)return;
        const index=rows.findIndex(row=>String(row.id)===String(incoming.id));
        if(index>=0){rows[index]={...rows[index],...incoming};render();}
        return;
      }
      if(eventType==='DELETE'){
        const removedId=payload?.old?.id;
        if(removedId==null)return;
        const next=rows.filter(row=>String(row.id)!==String(removedId));
        if(next.length!==rows.length){rows=next;render();}
      }
    }).subscribe((status,error)=>{
      if(status==='SUBSCRIBED'&&channelHasSubscribed){load().catch(e=>console.warn('[SPIKE notifications] reconnect refresh failed',e));}
      if(status==='SUBSCRIBED')channelHasSubscribed=true;
      if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status))console.warn('[SPIKE notifications] realtime unavailable',status,error||'');
    });
  }
  async function refreshOnResume(){
    if(!user||document.hidden||!navigator.onLine)return;
    const now=Date.now();if(now-lastResumeRefreshAt<1800)return;lastResumeRefreshAt=now;
    await load();
  }
  window.addEventListener('online',()=>refreshOnResume().catch(e=>console.warn('[SPIKE notifications] resume refresh failed',e)));
  window.addEventListener('pageshow',()=>refreshOnResume().catch(e=>console.warn('[SPIKE notifications] resume refresh failed',e)));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshOnResume().catch(e=>console.warn('[SPIKE notifications] resume refresh failed',e));});

  function showBootError(error){const message=error?.message||'Could not initialize notifications.';$('statusSub').textContent=message;const list=$('notificationList');if(list){list.replaceChildren();const panel=el('div','empty error',message);const retry=el('button','btn primary','Retry');retry.type='button';retry.addEventListener('click',()=>location.reload());panel.append(retry);list.append(panel);}hidePageLoader();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>boot().catch(showBootError),{once:true});else boot().catch(showBootError);
  window.addEventListener('pagehide',event=>{if(event.persisted)return;if(channel&&db()){db().removeChannel(channel);channel=null;}});
})();
