/* SPIKE feed data + a small, real Supabase publishing surface. */
(() => {
  'use strict';
  const db=()=>window.SPIKE_SUPABASE||window.db, $=id=>document.getElementById(id);
  let user=null, mode='forYou', loading=false, reloadQueued=false, feedOffset=0, feedHasMore=true, paginationPaused=false, lastFeedSuccessAt=0, realtimeChannel=null, realtimeRetryTimer=0, realtimeRefreshTimer=0, realtimeRetryAttempt=0, pageDisposed=false;
  const feedPrefs=()=>{try{return JSON.parse(localStorage.getItem('spike-settings-local-v1')||'{}')}catch(_){return {}}};
  const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const iconSvg=name=>{const paths={image:['M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z','M4 15.5 9 11l4 4 2.5-2.5L20 17','M15.5 8.5h.01'],camera:['M4 7.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 9v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z','M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z'],folder:['M3 7.5A1.5 1.5 0 0 1 4.5 6h5l2 2h8A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z'],globe:['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z','M3 12h18','M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z'],users:['M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20','M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z','M16 4.5a3.5 3.5 0 0 1 0 6.8','M17 15h1.5a3.5 3.5 0 0 1 3.5 3.5V20'],lock:['M5 10h14v10H5z','M8 10V7a4 4 0 1 1 8 0v3','M12 14v2']};const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');(paths[name]||paths.image).forEach(d=>{const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',d);svg.append(el)});return svg;};
  const status=(message,error=false)=>{const n=$('onlineStatus');if(n){n.textContent=message;n.dataset.state=error?'error':'ready';}};
  const withTimeout=(promise,ms,message)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=window.setTimeout(()=>reject(new Error(message)),ms)})]).finally(()=>window.clearTimeout(timer));};
  function renderPost(post,profile,media){
    const card=node('article','spike-db-post');card.dataset.postId=post.id;
    const head=node('header','spike-db-post-head');
    const avatar=node('span','spike-db-post-avatar',(profile.display_name||profile.username||'S').slice(0,1).toUpperCase());
    if(profile.avatar_path){const img=node('img');img.src=profile.avatar_path;img.alt='';img.loading='lazy';img.decoding='async';avatar.replaceChildren(img);}
    const identity=node('div','spike-db-post-identity');
    const author=node('strong','spike-db-post-author',profile.display_name||profile.username||'SPIKE member');
    if(profile.is_verified===true){const badge=node('span','spike-verified-inline','✓');badge.setAttribute('role','img');badge.setAttribute('aria-label','SPIKE Verified');author.append(' ',badge);}
    const meta=node('div','spike-db-post-meta');
    const handle=node('span','spike-db-post-handle',`@${profile.username||'member'}`);
    const separator=node('span','spike-db-post-meta-dot','·');separator.setAttribute('aria-hidden','true');
    const created=node('time','spike-db-post-time','');
    if(post.created_at){const date=new Date(post.created_at);created.textContent=new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',year:'numeric'}).format(date)+' · '+new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(date);created.dateTime=post.created_at;created.title=date.toLocaleString();}
    meta.append(handle,separator,created);identity.append(author,meta);head.append(avatar,identity);card.append(head);
    if(post.body){card.append(node('p','spike-db-post-body',post.body));}
    if(media.length){
      const gallery=node('div','spike-db-post-media');gallery.dataset.mediaCount=String(media.length);gallery.setAttribute('aria-label',`${media.length} post attachment${media.length===1?'':'s'}`);
      media.forEach((item,index)=>{const frame=node('div','spike-db-post-media-item');frame.dataset.mediaType=item.media_type;
        if(item.media_type==='image'){const img=node('img');img.src=item.signedUrl;img.alt=`Post image ${index+1}`;img.loading='lazy';img.decoding='async';frame.append(img);}
        else if(item.media_type==='video'){const video=node('video');video.src=item.signedUrl;video.controls=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label',`Post video ${index+1}`);frame.append(video);}
        else{const audio=node('audio');audio.src=item.signedUrl;audio.controls=true;audio.preload='metadata';frame.append(audio);}
        gallery.append(frame);
      });card.append(gallery);
    }
    const footer=node('footer','spike-db-post-footer');
    const visibility=node('span','spike-db-post-visibility');
    const visibilityLabel=post.visibility==='public'?'Public':post.visibility==='followers'?'Followers':'Only me';
    const visibilityIcon=post.visibility==='public'?'🌐':post.visibility==='followers'?'👥':'🔒';
    visibility.append(node('span','spike-db-post-visibility-icon',visibilityIcon),node('span','',visibilityLabel));
    footer.append(visibility);card.append(footer);
    window.SPIKE_SOCIAL_ACTIONS?.attach(card,post,user?.id);return card;
  }
  async function loadFeed(reset=true){
    const host=$('posts');if(!host||pageDisposed)return;if(loading){if(reset)reloadQueued=true;return;}if(reset){feedOffset=0;feedHasMore=true;paginationPaused=false;host.querySelectorAll('[data-feed-error]').forEach(x=>x.remove());host.replaceChildren();}else if(!feedHasMore||paginationPaused)return;loading=true;host.setAttribute('aria-busy','true');
    try{
      let query=db().from('posts').select('id,author_id,body,visibility,comments_enabled,status,created_at').eq('status','published').order('created_at',{ascending:false}).order('id',{ascending:false}).range(feedOffset,feedOffset+19); // Fast first paint: fetch 20 posts per page instead of 60.
      let followingIds=null;
      const prefs=feedPrefs();
      if(mode==='following'||prefs.feedFollowingOnly===true){
        const {data,error}=await withTimeout(db().from('follows').select('following_id').eq('follower_id',user.id).eq('status','accepted').limit(2000),7000,'Your Following list timed out. Try the For You feed or reconnect.');if(error)throw error;
        followingIds=(data||[]).map(x=>x.following_id);followingIds.push(user.id);query=query.in('author_id',followingIds);
      }
      const {data:posts,error}=await withTimeout(query,12000,'The posts service did not respond within 12 seconds. Check your mobile connection and try again.');if(error)throw error;
      const fetched=posts||[];feedOffset+=fetched.length;feedHasMore=fetched.length===20;lastFeedSuccessAt=Date.now();
      const muted=String(prefs.feedMutedKeywords||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
      const hiddenPosts=new Set((prefs.feedHiddenPosts||[]).map(String));
      const mutedUsers=new Set((prefs.feedMutedUsers||[]).map(String));
      let cloudMuted=[];
      try{const mutedResult=await withTimeout(db().from('spike_muted_users').select('muted_user_id').eq('user_id',user.id).limit(500),5000,'Muted-account preferences timed out.');if(mutedResult.error)throw mutedResult.error;cloudMuted=mutedResult.data||[];}catch(muteError){console.warn('[SPIKE feed] Cloud mute preferences unavailable; continuing with device preferences.',muteError);}
      cloudMuted.forEach(row=>mutedUsers.add(String(row.muted_user_id)));
      let rows=fetched.filter(post=>!hiddenPosts.has(String(post.id))&&!mutedUsers.has(String(post.author_id))&&!muted.some(term=>String(post.body||'').toLowerCase().includes(term)));
      if(mode==='forYou'&&rows.length>1){try{const ids=rows.map(x=>x.id);const [likes,comments,saves]=await withTimeout(Promise.all([db().from('post_likes').select('post_id').in('post_id',ids),db().from('comments').select('post_id').in('post_id',ids).eq('status','published'),db().from('saved_posts').select('post_id').in('post_id',ids)]),6000,'Feed ranking metrics timed out.');for(const r of [likes,comments,saves])if(r.error)throw r.error;const metrics={likes:new Map(),comments:new Map(),saves:new Map()};for(const [key,result] of [['likes',likes],['comments',comments],['saves',saves]])for(const item of result.data||[])metrics[key].set(item.post_id,(metrics[key].get(item.post_id)||0)+1);const now=Date.now();const score=p=>{const age=Math.max(0,(now-new Date(p.created_at).getTime())/3600000);const freshness=Math.exp(-Math.LN2*age/30);const engagement=Math.min(1,Math.log1p((metrics.likes.get(p.id)||0)+1.8*(metrics.comments.get(p.id)||0)+2.4*(metrics.saves.get(p.id)||0))/Math.log(61));const discussion=Math.min(1,Math.log1p(metrics.comments.get(p.id)||0)/Math.log(16));return .48*freshness+.37*engagement+.15*discussion;};rows.sort((a,b)=>score(b)-score(a));}catch(rankError){console.warn('[SPIKE feed ranking] Using chronological order:',rankError);}}
      if(!rows.length){if(reset)host.append(node('div','spike-db-feed-empty',(mode==='following'||feedPrefs().feedFollowingOnly===true)?'No posts from people you follow yet.':'No posts match your current feed preferences.'));else if(!feedHasMore)host.append(node('div','spike-db-feed-empty','You are all caught up.'));status('Feed connected');return;}
      const ids=[...new Set(rows.map(x=>x.author_id))],postIds=rows.map(x=>x.id);
      const optionalResults=await Promise.allSettled([
        withTimeout(db().from('profiles').select('id,username,display_name,avatar_path,is_verified').in('id',ids),8000,'Author profiles timed out.'),
        withTimeout(db().from('post_media').select('id,post_id,object_path,media_type,position').in('post_id',postIds).order('position'),8000,'Post attachments timed out.')
      ]);
      const profileResult=optionalResults[0].status==='fulfilled'?optionalResults[0].value:null;
      const mediaResult=optionalResults[1].status==='fulfilled'?optionalResults[1].value:null;
      const profiles=profileResult?.data||[];
      let mediaRows=mediaResult?.data||[];
      if(!profileResult||profileResult.error)console.warn('[SPIKE feed] Author profiles unavailable; showing posts with fallback identities.',profileResult?.error||optionalResults[0].reason);
      if(!mediaResult||mediaResult.error){console.warn('[SPIKE feed] Attachments unavailable; showing text posts.',mediaResult?.error||optionalResults[1].reason);mediaRows=[];}
      const people=Object.fromEntries((profiles||[]).map(p=>[p.id,p]));
      // Sign all private media paths in one Storage request instead of one request per attachment.
      const signedByPath=new Map();
      if(mediaRows.length){
        const paths=[...new Set(mediaRows.map(item=>item.object_path).filter(Boolean))];
        try{const signedResult=await withTimeout(db().storage.from('post-media').createSignedUrls(paths,3600),8000,'Post attachment links timed out.');
          if(signedResult.error)throw signedResult.error;
          (signedResult.data||[]).forEach(row=>{if(row?.path&&row?.signedUrl)signedByPath.set(row.path,row.signedUrl);});
        }catch(storageError){console.warn('[SPIKE feed] Secure media links unavailable; continuing without attachments.',storageError);mediaRows=[];}
      }
      const signed=mediaRows.map(item=>{const signedUrl=signedByPath.get(item.object_path);return signedUrl?{...item,signedUrl}:null;}).filter(Boolean);
      const byPost={};signed.forEach(item=>(byPost[item.post_id]??=[]).push(item));
      rows.forEach(post=>host.append(renderPost(post,people[post.author_id]||{},byPost[post.id]||[])));
      status(`Feed connected · ${feedOffset} posts loaded`);
    }catch(err){console.error('[SPIKE feed]',err);const panel=node('div','spike-db-feed-empty');panel.dataset.feedError='true';panel.append(node('p','',err.message||'Feed could not be loaded.'));const retry=node('button','spike-native-compose-open',reset?'Retry feed':'Retry loading more');retry.type='button';retry.addEventListener('click',()=>{if(!reset)paginationPaused=false;panel.remove();loadFeed(reset);});panel.append(retry);if(reset)host.replaceChildren(panel);else{paginationPaused=true;host.append(panel);}status(navigator.onLine?'Feed connection issue':'You are offline',true);}
    finally{loading=false;host.setAttribute('aria-busy','false');if(reloadQueued){reloadQueued=false;queueMicrotask(()=>loadFeed(true));}}
  }
  function queueRealtimeRefresh(){
    if(document.hidden||!navigator.onLine||pageDisposed)return;
    window.clearTimeout(realtimeRefreshTimer);
    realtimeRefreshTimer=window.setTimeout(()=>{realtimeRefreshTimer=0;loadFeed(true);},350);
  }
  function scheduleRealtimeRecovery(){
    if(pageDisposed||!navigator.onLine||realtimeRetryTimer)return;
    const delay=Math.min(30000,1000*Math.pow(2,Math.min(realtimeRetryAttempt++,5)));
    realtimeRetryTimer=window.setTimeout(()=>{realtimeRetryTimer=0;replaceRealtimeChannel();},delay);
  }
  function removeRealtimeChannel(){
    const previous=realtimeChannel;realtimeChannel=null;
    if(previous&&db()){try{db().removeChannel(previous);}catch(error){console.warn('[SPIKE feed] Realtime cleanup failed.',error);}}
  }
  function startRealtime(){
    if(pageDisposed||!navigator.onLine||!db()||realtimeChannel)return;
    const channel=db().channel('spike-feed-posts').on('postgres_changes',{event:'INSERT',schema:'public',table:'posts'},queueRealtimeRefresh);
    realtimeChannel=channel;
    channel.subscribe((state,error)=>{
      if(realtimeChannel!==channel||pageDisposed)return;
      if(state==='SUBSCRIBED'){
        const recovered=realtimeRetryAttempt>0;realtimeRetryAttempt=0;
        window.clearTimeout(realtimeRetryTimer);realtimeRetryTimer=0;
        if(!document.hidden)status('Feed connected');
        if(recovered)queueRealtimeRefresh();
      }else if(state==='CHANNEL_ERROR'||state==='TIMED_OUT'||state==='CLOSED'){
        status('Live updates reconnecting…',true);
        if(state==='CLOSED'||state==='CHANNEL_ERROR'||state==='TIMED_OUT')scheduleRealtimeRecovery();
      }
      if(error)console.warn('[SPIKE feed] Realtime status:',state,error);
    });
  }
  async function replaceRealtimeChannel(){
    if(pageDisposed||!navigator.onLine)return;
    window.clearTimeout(realtimeRetryTimer);realtimeRetryTimer=0;
    const previous=realtimeChannel;realtimeChannel=null;
    if(previous&&db()){try{await db().removeChannel(previous);}catch(error){console.warn('[SPIKE feed] Realtime replacement cleanup failed.',error);}}
    startRealtime();
  }
  function recoverRealtimeIfNeeded(){
    if(pageDisposed||!navigator.onLine)return;
    if(!realtimeChannel){startRealtime();return;}
    if(realtimeChannel.state==='closed'||realtimeChannel.state==='errored')replaceRealtimeChannel();
  }
  function handleOnline(){
    if(pageDisposed)return;
    status('Connection restored · refreshing Feed');
    recoverRealtimeIfNeeded();loadFeed(true);
  }
  function handleVisibility(){
    if(document.hidden||pageDisposed||!navigator.onLine)return;
    if(Date.now()-lastFeedSuccessAt>45000)loadFeed(true);
  }
  function handlePageShow(){
    if(pageDisposed)return;
    if(navigator.onLine){recoverRealtimeIfNeeded();loadFeed(true);}
  }
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return;
    pageDisposed=true;window.clearTimeout(realtimeRetryTimer);window.clearTimeout(realtimeRefreshTimer);
    realtimeRetryTimer=0;realtimeRefreshTimer=0;removeRealtimeChannel();
    window.removeEventListener('online',handleOnline);document.removeEventListener('visibilitychange',handleVisibility);
    window.removeEventListener('pageshow',handlePageShow);
  });
  window.SPIKE_FEED = Object.freeze({ refresh: loadFeed, getUser: () => user });
  async function boot(){
    try{
      if(!db()||!window.SPIKE_POSTS)throw new Error('SPIKE services did not finish loading. Check your connection and refresh.');
      // Check the persisted session before calling getUser(). During logout or
      // cross-tab expiry, getUser() can reject with AuthSessionMissingError;
      // render neither that raw SDK error nor an empty protected Feed shell.
      const sessionResult=await withTimeout(db().auth.getSession(),10000,'Your secure session check timed out. Check your connection and try again.');
      if(sessionResult.error)throw sessionResult.error;
      if(!sessionResult.data?.session?.user){location.replace('/?signed_out=1');return;}
      const {data,error}=await withTimeout(db().auth.getUser(),12000,'Your secure session check timed out. Check your connection and try again.');
      if(error)throw error;
      if(!data.user){location.replace('/?signed_out=1');return;}
      user=data.user;
      // The composer avatar is sourced only from this project's profiles row.
      // Auth user_metadata may contain an avatar URL from a previous Supabase project.
      let ownProfile=null;
      try{
        const profileResult=await withTimeout(db().from('profiles').select('id,username,display_name,avatar_path').eq('id',user.id).maybeSingle(),8000,'Your profile photo lookup timed out.');
        if(profileResult.error)throw profileResult.error;
        ownProfile=profileResult.data||null;
      }catch(profileError){console.warn('[SPIKE composer] Current-project profile lookup unavailable; using initials instead of an old Auth avatar.',profileError);}
      if(!window.SPIKE_FEED_COMPOSER)throw new Error('The post composer did not finish loading. Refresh and try again.');
      window.SPIKE_FEED_COMPOSER.mount(user,ownProfile);
      await withTimeout(loadFeed(),24000,'The Feed did not finish its first load within 24 seconds. The posts service may be unreachable; retry when the connection is stable.');
      $('filters')?.addEventListener('click',e=>{const button=e.target.closest('[data-filter]');if(!button)return;mode=button.dataset.filter==='following'?'following':'forYou';$('filters').querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===button));loadFeed(true);});
      const sentinel=$('infiniteScrollSentinel');if(sentinel&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)&&feedHasMore&&!paginationPaused&&!loading&&navigator.onLine)loadFeed(false);},{rootMargin:'500px 0px'});observer.observe(sentinel);window.addEventListener('pagehide',event=>{if(!event.persisted)observer.disconnect();});}
      startRealtime();
      window.addEventListener('online',handleOnline);
      window.addEventListener('offline',()=>status('You are offline. Feed will reconnect automatically.',true));
      document.addEventListener('visibilitychange',handleVisibility);
      window.addEventListener('pageshow',handlePageShow);
      window.dispatchEvent(new CustomEvent('spike:feed-ready',{detail:{source:'feed-boot'}}));
    }catch(error){
      if(error?.name==='AuthSessionMissingError'||/auth session missing|session.*not found|no authenticated user/i.test(String(error?.message||''))){
        location.replace('/?signed_out=1');
        return;
      }
      console.error('[SPIKE feed boot]',error);
      window.dispatchEvent(new CustomEvent('spike:feed-failed',{detail:{source:'feed-boot'}}));
      status(error?.message||'SPIKE could not finish loading. Please refresh.',true);
      const host=$('posts');if(host&&!host.childNodes.length)host.append(node('div','spike-db-feed-empty',error?.message||'SPIKE could not finish loading.'));
    }finally{
      // The feed overlay must never depend on a successful data request to disappear.
      window.SPIKE_HIDE_FEED_LOADER?.();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
