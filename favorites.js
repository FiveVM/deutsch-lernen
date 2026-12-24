'use strict';
/* A saved question is independent of its answer. Retain removals so older offline
   requests cannot resurrect a star. The server uses the same (time, UUID) order. */
window.createQuestionFavorites=function({scope,request,withLock,sessionKey}){
 const root='deutsch-favorites:v1:',guest='guest',base='/rest/v1/de_question_favorites?';
 const cache=u=>root+u+':cache',queue=u=>root+u+':pending:',job=(u,r)=>queue(u)+r.change_id;
 const read=(k,fallback)=>JSON.parse(localStorage.getItem(k)||'null')??fallback;
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const valid=r=>r&&qById(r.question_id)&&typeof r.saved==='boolean'&&Number.isSafeInteger(r.changed_ms)&&r.changed_ms>0&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(r.change_id);
 const compare=(a,b)=>a.changed_ms-b.changed_ms||(a.change_id===b.change_id?0:a.change_id>b.change_id?1:-1);
 function latest(rows){
  const map=new Map();
  for(const row of rows){
   if(!valid(row))continue;
   const old=map.get(row.question_id);
   if(!old||compare(row,old)>0)map.set(row.question_id,row);
  }
  return map;
 }
 function pending(u){
  const prefix=queue(u),out=[];
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(k?.startsWith(prefix)){const r=read(k,null);if(valid(r))out.push(r);}
  }
  return out;
 }
 const snapshot=u=>latest([...read(cache(u),[]),...pending(u)]);
 const current=u=>scope()===u&&(read(sessionKey,null)?.uid||guest)===u;
 let rows=new Map(),owner=scope(),timer,active=null,dirty=0;
 const saved=id=>rows.get(id)?.saved===true;
 const ids=()=>[...rows.values()].filter(r=>r.saved).sort((a,b)=>compare(b,a)).map(r=>r.question_id);
 function status(message=''){
  const node=$('favoriteStatus');node.textContent=message;node.hidden=!message;
  $('favoriteAccount').textContent='收藏题目 '+ids().length+(dirty?' · '+dirty+' 项待同步':'');
 }
 function paint(button){
  const id=button.dataset.favorite,yes=saved(id);
  button.setAttribute('aria-pressed',String(yes));
  button.setAttribute('aria-label',yes?'取消收藏':'收藏题目');
  button.title=yes?'取消收藏':'收藏题目';
  button.textContent=yes?'已收藏':'收藏';
 }
 function refresh(){
  document.querySelectorAll('[data-favorite]').forEach(paint);
  window.dispatchEvent(new CustomEvent('de-favorites-changed'));
 }
 function load(u){
  if(owner!==u||scope()!==u)return;
  const jobs=pending(u);
  rows=latest([...read(cache(u),[]),...jobs]);
  dirty=u===guest?0:latest(jobs).size;
  status(dirty?(navigator.onLine===false?'收藏已保存在本机 · 待联网同步':'收藏待同步'):'');
  refresh();
 }
 function account(){
  clearTimeout(timer);owner=scope();rows=new Map();dirty=0;
  try{load(owner);}catch{refresh();status('收藏暂不可用，请检查浏览器存储。');}
 }
 function migrate(uid){
  // Copy positive guest choices only. A guest removal never clears an account favorite.
  const before=pending(guest);
  for(const r of latest(before).values())if(r.saved)write(job(uid,r),r);
  return ()=>{for(const r of before)localStorage.removeItem(job(guest,r));};
 }
 function schedule(delay=350){
  clearTimeout(timer);
  if(owner!==guest)timer=setTimeout(sync,delay);
 }
 function toggle(id){
  const uid=owner;
  if(!qById(id)||uid!==scope())return false;
  try{
   if(!current(uid)){status('账户已切换，请刷新后再收藏。');return false;}
   const old=snapshot(uid).get(id);
   const r={question_id:id,saved:!old?.saved,changed_ms:Math.max(Date.now(),(old?.changed_ms||0)+1),change_id:crypto.randomUUID()};
   const previous=pending(uid).filter(x=>x.question_id===id);
   // Separate keys avoid clearing a new click when an older upload finishes.
   write(job(uid,r),r);
   for(const event of previous)if(compare(event,r)<0)localStorage.removeItem(job(uid,event));
   load(uid);schedule();return true;
  }catch{status('收藏未能保存，请检查本机存储空间。');return false;}
 }
 async function exchange(uid){
  if(!current(uid))return;
  const jobs=pending(uid),batch=[...latest(jobs).values()];
  for(let i=0;i<batch.length;i+=100){
   if(!current(uid))return;
   await request(uid,base+'on_conflict=user_id,question_id',{
    method:'POST',prefer:'resolution=merge-duplicates,return=minimal',
    body:batch.slice(i,i+100).map(r=>({...r,user_id:uid}))
   });
  }
  let offset=0;const cloud=[];
  for(;;){
   if(!current(uid))return;
   const query=new URLSearchParams({select:'question_id,saved,changed_ms,change_id',user_id:'eq.'+uid,order:'question_id.asc',limit:'500',offset:String(offset)});
   const page=await request(uid,base+query);
   if(!Array.isArray(page))throw Error('Invalid favorite response');
   cloud.push(...page);
   if(!page.length)break;
   offset+=page.length;
  }
  if(!current(uid))return;
  const confirmed=latest(cloud);
  const merged=latest([...read(cache(uid),[]),...cloud]);
  write(cache(uid),[...merged.values()]);
  let missing=false;
  for(const event of jobs){
   const found=confirmed.get(event.question_id);
   if(found&&compare(found,event)>=0)localStorage.removeItem(job(uid,event));
   else missing=true;
  }
  load(uid);
  if(missing)throw Error('Unconfirmed favorites');
  if(dirty)schedule();
 }
 async function sync(){
  const uid=owner;
  if(uid===guest||scope()!==uid||navigator.onLine===false)return;
  if(active?.uid===uid)return active.promise;
  const token={uid};active=token;
  token.promise=(async()=>{
   try{await withLock('favorites:'+uid,()=>exchange(uid));}
   catch{if(uid===owner)status('收藏同步未完成 · 稍后自动重试');}
   finally{if(active===token)active=null;}
  })();
  return token.promise;
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('button[data-favorite]');
  if(button&&!button.disabled){e.preventDefault();toggle(button.dataset.favorite);}
 });
 window.addEventListener('storage',e=>{
  if(e.key===null||e.key===cache(owner)||e.key?.startsWith(queue(owner))){
   try{load(owner);if(dirty)schedule();}catch{status('无法读取本机收藏。');}
  }
 });
 window.addEventListener('online',()=>schedule(0));
 window.addEventListener('focus',()=>schedule());
 setInterval(()=>{if(!document.hidden)sync();},45000);
 account();
 return {saved,ids,toggle,paint,account,migrate,sync,schedule};
};
