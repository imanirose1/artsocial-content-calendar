'use strict';
(() => {
  // This is the project's browser-safe publishable key, never a service-role key.
  const endpoint='https://crysynidomxmkhzagctk.supabase.co/rest/v1/rpc/';
  const publishable='sb_publishable_i2Yk7NYVmqrhQ9w8P0zXUA_z5lmSEpS';
  const labels={draft:'Draft',ready:'Ready for review',approved:'Approved',changes_requested:'Changes requested'};
  let key='',current=null,currentEvent=null,images=[],baseline='',busy=false,generation=0;
  const statuses=new Map();
  const area=document.getElementById('post-review');
  const dialog=document.getElementById('detail');
  const text=(id,value)=>document.getElementById(id).textContent=value;
  const message=(value,error=false)=>{const el=document.getElementById('review-message');if(el){el.textContent=value;el.classList.toggle('error',error);}};
  const keyFrom=value=>{try{const fragment=value.includes('#')?value.split('#')[1]:value;const candidate=new URLSearchParams(fragment).get('review')||value;return /^[a-f0-9]{64}$/.test(candidate)?candidate:'';}catch{return '';}};
  try{key=keyFrom(location.hash.slice(1))||keyFrom(sessionStorage.getItem('artsocial-review-link')||'');}catch{}
  function remember(){try{sessionStorage.setItem('artsocial-review-link',key);}catch{}}
  function reviewLink(){return new URL('./',location.href).href+'#review='+key;}
  async function rpc(name,args){
    const response=await fetch(endpoint+'artsocial_review_'+name,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({p_key:key,...args}),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    const result=await response.json().catch(()=>null);
    if(!response.ok){if(response.status===404)throw Error('The calendar needs its latest Supabase setup update. Run the provided script, then refresh.');if(response.status===409)throw Error(result?.message||'This post changed elsewhere. Copy any unsaved text, close it and reopen before saving.');throw Error(result?.message||'Could not connect. Please try again.');}
    return result;
  }
  function badges(){for(const button of document.querySelectorAll('.event[data-id]')){button.querySelector('.review-badge')?.remove();const state=statuses.get(button.dataset.id);if(state){const badge=document.createElement('span');badge.className='review-badge status-'+state;badge.textContent=labels[state]||state;button.append(badge);}}}
  async function connect(){
    if(!key)return;
    remember();
    const banner=document.getElementById('review-banner');banner.hidden=false;banner.textContent='Opening shared reviews…';
    try{const rows=await rpc('list',{});statuses.clear();for(const row of rows)statuses.set(row.post_id,row.status);badges();banner.textContent='Shared reviews are open. Click a post for photos, notes and approval.';document.getElementById('review-access').textContent='Share review link';}
    catch(error){banner.textContent=error.message;}
  }
  function draft(){if(!current||!document.getElementById('review-caption'))return null;return {caption:document.getElementById('review-caption').value,notes:document.getElementById('review-notes').value,feedback:document.getElementById('review-feedback').value,media_url:document.getElementById('review-media').value.trim(),images};}
  function isDirty(){return !!current&&!!draft()&&JSON.stringify(draft())!==baseline;}
  function buttonsDisabled(value){busy=value;for(const control of area.querySelectorAll('button,input,textarea'))control.disabled=value;if(!value&&current){for(const id of ['review-approve','review-changes']){const button=document.getElementById(id);if(button)button.disabled=current.status!=='ready';}}}
  function showImages(){
    const gallery=document.getElementById('review-images');gallery.replaceChildren();
    images.forEach((image,index)=>{const item=document.createElement('div');item.className='review-image';const img=document.createElement('img');img.src=image.data;img.alt=image.name||'Post preview '+(index+1);img.loading='lazy';const remove=document.createElement('button');remove.type='button';remove.className='button';remove.textContent='Remove image '+(index+1);remove.onclick=()=>{images.splice(index,1);showImages();message('Image removed from this draft. Save to keep the change.');};item.append(img,remove);gallery.append(item);});
  }
  function show(record){
    current=record;images=structuredClone(record.images||[]);
    area.innerHTML=`<div class="review-top"><h3>Photos & review</h3><span class="review-state"></span></div><div class="schedule-controls"><label for="review-date">Publication date</label><div class="schedule-row"><input id="review-date" type="date" min="2027-01-01" max="2027-01-31"><button class="button" id="review-save-date">Save date</button><button class="button danger" id="review-delete-event">Delete from calendar</button></div></div><p class="small" id="review-saved"></p><div id="review-images" class="review-images"></div><label class="upload-label" for="review-files">Add preview photos</label><input id="review-files" type="file" accept="image/jpeg,image/png,image/webp" multiple><p class="small">Up to 5 images. Photos are resized for review; keep full-quality originals in Canva. For video, add a viewing link below.</p><label for="review-media">Canva or video link (optional)</label><input id="review-media" type="url" placeholder="https://…"><a id="review-media-open" target="_blank" rel="noopener noreferrer" hidden>Open media ↗</a><label for="review-caption">Caption</label><textarea id="review-caption" rows="4" maxlength="10000"></textarea><label for="review-notes">Your notes</label><textarea id="review-notes" rows="3" maxlength="10000"></textarea><label for="review-feedback">Feedback / changes requested</label><textarea id="review-feedback" rows="3" maxlength="10000"></textarea><label for="review-author">Your name (optional)</label><input id="review-author" maxlength="80" placeholder="Imani or Karyn"><div class="review-actions"><button class="button primary" id="review-save">Save changes</button><button class="button" id="review-ready">Ready for review</button><button class="button" id="review-approve">Approve</button><button class="button" id="review-changes">Request changes</button></div><p id="review-message" role="status" aria-live="polite"></p><p class="small">Changing photos, caption, notes or media returns an approved post to Draft. Names and approvals are informal; the shared link does not verify identity.</p>`;
    area.querySelector('.review-state').textContent=labels[record.status]||'Draft';
    area.querySelector('.review-state').classList.add('status-'+record.status);
    for(const [field,id] of [['caption','review-caption'],['notes','review-notes'],['feedback','review-feedback'],['media_url','review-media']])document.getElementById(id).value=record[field]||'';
    try{document.getElementById('review-author').value=sessionStorage.getItem('artsocial-review-name')||'';}catch{}
    const media=document.getElementById('review-media-open');if(/^https:\/\//.test(record.media_url||'')){media.href=record.media_url;media.hidden=false;}
    if(record.updated_at){const saved=new Date(record.updated_at).toLocaleString();text('review-saved','Last saved '+saved+(record.author?' · '+record.author:''));}
    document.getElementById('review-date').value=currentEvent.date;
    document.getElementById('review-save-date').onclick=()=>changeCalendar(false);
    document.getElementById('review-delete-event').onclick=()=>changeCalendar(true);
    showImages();baseline=JSON.stringify(draft());
    document.getElementById('review-files').onchange=async event=>{
      const files=[...event.target.files],ticket=generation;
      if(images.length+files.length>5){message('Choose up to five images in total.',true);event.target.value='';return;}
      buttonsDisabled(true);message('Preparing image previews…');
      try{const prepared=[];for(const file of files)prepared.push(await resize(file));if(ticket!==generation)return;images.push(...prepared);showImages();message('Photos added to this draft. Save changes to share them.');}
      catch(error){if(ticket===generation)message(error.message,true);}
      finally{if(ticket===generation){buttonsDisabled(false);event.target.value='';}}
    };
    document.getElementById('review-save').onclick=()=>save();
    document.getElementById('review-ready').onclick=()=>setStatus('ready');
    document.getElementById('review-approve').onclick=()=>setStatus('approved');
    document.getElementById('review-changes').onclick=()=>setStatus('changes_requested');
    document.getElementById('review-approve').disabled=record.status!=='ready';
    document.getElementById('review-changes').disabled=record.status!=='ready';
  }
  async function resize(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use a JPG, PNG or WebP image. Export HEIC photos as JPG first.');
    if(file.size>20*1024*1024)throw Error('Choose an image smaller than 20 MB.');
    const url=URL.createObjectURL(file),img=new Image();
    try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('This image could not be opened. Try a JPG or PNG.'));img.src=url;});
      const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const context=canvas.getContext('2d');context.fillStyle='white';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(img,0,0,canvas.width,canvas.height);
      let data='';for(const quality of [.84,.7,.56,.42,.28]){data=canvas.toDataURL('image/jpeg',quality);if(data.length<=650000)break;}
      if(data.length>650000)throw Error('This photo is too detailed for a small preview. Export a smaller JPG first.');
      return {name:file.name.slice(0,160),data};
    }finally{URL.revokeObjectURL(url);}
  }
  function author(){const name=document.getElementById('review-author').value.trim();try{sessionStorage.setItem('artsocial-review-name',name);}catch{}return name;}
  async function save(){
    if(busy)return;const data=draft();if(data.media_url&&!/^https:\/\/\S+$/.test(data.media_url)){message('Use a full https:// viewing link.',true);return;}
    const ticket=generation;const name=author();buttonsDisabled(true);message('Saving…');
    try{const result=await rpc('save',{p_post_id:current.post_id,p_expected_revision:current.revision,p_caption:data.caption,p_notes:data.notes,p_feedback:data.feedback,p_media_url:data.media_url,p_images:data.images,p_author:name});if(ticket!==generation)return;show(result);statuses.set(result.post_id,result.status);badges();message('Saved. Everyone with the review link can see these changes.');}
    catch(error){if(ticket===generation)message(error.message,true);}
    finally{if(ticket===generation)buttonsDisabled(false);}
  }
  async function setStatus(status){
    if(busy)return;if(isDirty()){message('Save your changes before updating the review status.',true);return;}
    const ticket=generation,name=author();buttonsDisabled(true);message('Updating review status…');
    try{const result=await rpc('status',{p_post_id:current.post_id,p_expected_revision:current.revision,p_status:status,p_author:name});if(ticket!==generation)return;show(result);statuses.set(result.post_id,result.status);badges();message('Saved · '+labels[result.status]);}
    catch(error){if(ticket===generation)message(error.message,true);}
    finally{if(ticket===generation)buttonsDisabled(false);}
  }
  async function editCalendar(event,date,deleted){
    return rpc('edit_event',{p_id:event.id,p_expected_revision:event.revision||0,p_date:date,p_title:event.title,p_notes:event.description||'',p_deleted:deleted});
  }
  async function changeCalendar(deleted){
    if(busy)return;
    if(isDirty()){message('Save your photos and notes before changing the calendar entry.',true);return;}
    const date=deleted?currentEvent.date:document.getElementById('review-date').value;
    if(!/^2027-01-(0[1-9]|[12][0-9]|3[01])$/.test(date)){message('Choose a date in January.',true);return;}
    if(!deleted&&date===currentEvent.date){message('That is already the publication date.');return;}
    if(deleted&&!confirm('Remove “'+currentEvent.title+'” from the calendar? Saved photos and notes will be kept.'))return;
    const ticket=generation;buttonsDisabled(true);message(deleted?'Removing from calendar…':'Saving date…');
    try{
      const changed=await editCalendar(currentEvent,date,deleted);if(ticket!==generation)return;
      statuses.set(changed.id,'draft');window.artSocialCalendar.update(changed);
      if(deleted){
        dialog.close();const banner=document.getElementById('review-banner');banner.hidden=false;banner.replaceChildren(document.createTextNode('Removed from calendar. '));
        const undo=document.createElement('button');undo.className='button';undo.textContent='Undo';banner.append(undo);
        undo.onclick=async()=>{undo.disabled=true;try{const restored=await editCalendar(changed,changed.date,false);statuses.set(restored.id,'draft');window.artSocialCalendar.update(restored);banner.textContent='Calendar entry restored. Saved photos and notes are still attached.';}catch(error){banner.textContent=error.message;}};
      }else{await open(changed);message('Date updated. Photos and notes kept; the post is back in Draft for a fresh review.');}
    }catch(error){if(ticket===generation)message(error.message,true);}
    finally{if(ticket===generation)buttonsDisabled(false);}
  }
  async function open(event){
    generation++;const ticket=generation;currentEvent=event;current=null;baseline='';busy=false;
    if(!key){area.innerHTML='<p class="small review-locked">Photos, notes and approvals open through your shared review link.</p>';return;}
    area.innerHTML='<p role="status">Loading photos and notes…</p>';
    try{const record=await rpc('get',{p_post_id:event.id});if(ticket!==generation||!dialog.open)return;show(record);statuses.set(event.id,record.status);badges();}
    catch(error){if(ticket===generation){area.replaceChildren();const p=document.createElement('p');p.textContent=error.message;area.append(p);}}
  }
  dialog.addEventListener('close',()=>{generation++;current=null;baseline='';busy=false;});
  dialog.addEventListener('cancel',event=>{if(busy||isDirty()){event.preventDefault();if(!busy&&confirm('Close without saving your changes?'))dialog.close();}});
  const access=document.getElementById('access-dialog');
  document.getElementById('review-access').onclick=()=>{
    const input=document.getElementById('access-link');input.value=key?reviewLink():'';input.type=key?'text':'password';document.getElementById('open-review').textContent=key?'Copy review link':'Open reviews';text('access-message',key?'Share this link only with people who should review and edit posts.':'');access.showModal();
  };
  document.getElementById('close-access').onclick=()=>access.close();
  document.getElementById('open-review').onclick=async()=>{
    const candidate=keyFrom(document.getElementById('access-link').value.trim());if(!candidate){text('access-message','Paste the complete review link from Supabase.');return;}
    if(key&&candidate===key){try{await navigator.clipboard.writeText(reviewLink());text('access-message','Review link copied.');}catch{document.getElementById('access-link').select();text('access-message','Copy the selected review link.');}return;}
    key=candidate;remember();access.close();await connect();
  };
  async function loadEvents(){
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
      let response;try{response=await fetch(endpoint+'artsocial_review_events',{headers:{apikey:publishable},signal:controller.signal,cache:'no-store',referrerPolicy:'no-referrer'});}finally{clearTimeout(timer);}
      if(!response.ok)throw Error('Calendar additions unavailable');
      const events=await response.json();if(!Array.isArray(events))throw Error('Unexpected additions');return events;
    }catch{try{const response=await fetch('additions.json',{cache:'no-store'});return response.ok?await response.json():[];}catch{return [];}}
  }
  const eventDialog=document.getElementById('event-dialog');
  document.getElementById('add-event').onclick=()=>{
    if(!key){document.getElementById('review-access').click();return;}
    document.getElementById('event-form').reset();document.getElementById('event-date').value='2027-01-01';text('event-message','');eventDialog.showModal();
  };
  document.getElementById('close-event').onclick=()=>eventDialog.close();
  document.getElementById('event-form').onsubmit=async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button[type=submit]');
    const date=document.getElementById('event-date').value,type=document.getElementById('event-type').value,topic=document.getElementById('event-topic').value.trim(),notes=document.getElementById('event-note').value;
    if(!/^2027-01-(0[1-9]|[12][0-9]|3[01])$/.test(date)||!topic||/[|\x00-\x1f]/.test(topic)){text('event-message','Choose a January date and a simple topic.');return;}
    if(window.artSocialCalendar.exists(date,type+' | '+topic)){text('event-message','That entry is already on the calendar.');return;}
    button.disabled=true;text('event-message','Adding to calendar…');
    try{const added=await rpc('add_event',{p_date:date,p_type:type,p_topic:topic,p_notes:notes});eventDialog.close();window.artSocialCalendar.add(added);}
    catch(error){text('event-message',error.message);}
    finally{button.disabled=false;}
  };
  window.artSocialReview={open,isDirty:()=>busy||isDirty(),badges,loadEvents};
  if(key)connect();
})();
