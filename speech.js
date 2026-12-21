// Static German neural audio is primary. Device speech is optional, for
// private custom words only. No request for personal text goes to a TTS service.
(function(){
 'use strict';
 const KEY='deutsch-lernen:speech:v1', CACHE='deutsch-lernen:audio:sha256-v1';
 const index=window.DL_AUDIO_INDEX, entries=index?.schema===1&&index.locale==='de-DE'?index.entries||{}:{};
 const speeds=[.65,.8,.92,1,1.15], hash=/^[a-f0-9]{64}$/;
 const normalize=t=>String(t??'').normalize('NFC').trim();
 const item=t=>{const v=Object.prototype.hasOwnProperty.call(entries,normalize(t))&&entries[normalize(t)];return Array.isArray(v)&&hash.test(v[0])&&Number.isSafeInteger(v[1])&&v[1]>0?v:null;};
 const urlOf=d=>new URL('audio/'+d+'.mp3',document.baseURI).href;
 const files=new Map(Object.values(entries).filter(v=>Array.isArray(v)&&hash.test(v[0])&&v[1]>0).map(v=>[v[0],v[1]]));
 let pref={rate:.92,deviceFallback:false};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved){if(speeds.includes(saved.rate))pref.rate=saved.rate;pref.deviceFallback=saved.deviceFallback===true;}}catch{}
 let current=null,download=null,localScope='',localClips=new Map(),localLoad=0,dbPromise;
 const subs=new Set();
 const localLimit=24*1024*1024,clipLimit=3*1024*1024;
 const audioAvailable=()=>files.size>0&&typeof window.Audio==='function';
 const isGerman=v=>String(v?.lang||'').replace(/_/g,'-').toLowerCase()==='de-de';
 function germanVoice(){
  try{return (window.speechSynthesis?.getVoices()||[]).filter(isGerman).sort((a,b)=>Number(!!b.localService)-Number(!!a.localService))[0]||null;}catch{return null;}
 }
 function getState(){return {available:audioAvailable(),rate:pref.rate,deviceFallback:pref.deviceFallback,deviceVoice:germanVoice(),clips:files.size,bytes:[...files.values()].reduce((a,b)=>a+b,0),message:audioAvailable()?'':'内置德语音频库未就绪，请联网刷新应用。'};}
 function refresh(){return getState();}
 function notify(){for(const cb of [...subs]){try{cb(getState());}catch(e){console.error(e);}}}
 function listen(fn){subs.add(fn);return()=>subs.delete(fn);}
 function status(job,kind,text=''){try{job?.callback?.(kind,text);}catch(e){console.error(e);}}
 function release(job){
  if(job.audio){try{job.audio.pause();job.audio.removeAttribute?.('src');job.audio.load?.();}catch{}}
  if(job.objectURL){try{URL.revokeObjectURL(job.objectURL);}catch{}}
 }
 function stop(owner){
  if(!current||(owner&&current.owner!==owner))return;
  const job=current;current=null;
  if(job.utterance){try{window.speechSynthesis?.cancel();}catch{}}
  release(job);status(job,'stopped');
 }
 function prefs(next){stop();pref={...pref,...next};try{localStorage.setItem(KEY,JSON.stringify(pref));}catch{}notify();}
 function finish(job,kind,text){
  if(current!==job)return;
  current=null;release(job);status(job,kind,text);
 }
 function playAudio(source,opt,objectURL){
  const job={owner:opt.owner,callback:opt.onStatus,objectURL};current=job;
  try{
   // play() begins synchronously within the user's click/touch handler.
   const a=job.audio=new window.Audio(source);
   a.preload='auto';a.playbackRate=opt.slow?Math.max(.5,pref.rate*.74):pref.rate;
   if('preservesPitch' in a)a.preservesPitch=true;
   if('webkitPreservesPitch' in a)a.webkitPreservesPitch=true;
   a.onplaying=()=>{if(current===job)status(job,'playing');};
   a.onwaiting=()=>{if(current===job)status(job,'loading');};
   a.onended=()=>finish(job,'ended');
   a.onerror=()=>finish(job,'error',navigator.onLine?'无法加载德语音频，请稍后重试。':'此音频尚未下载，请联网播放或下载离线音频。');
   status(job,'loading');
   const promise=a.play();
   promise?.catch?.(e=>finish(job,'error',e?.name==='NotAllowedError'?'浏览器拦截自动播放，请手动点击朗读按钮。':navigator.onLine?'德语音频播放失败，请重试。':'此音频尚未缓存，请先联网。'));
   return true;
  }catch(e){finish(job,'error','当前设备无法播放音频文件，请尝试重新打开应用。');return false;}
 }
 function playDevice(text,opt){
  if(!pref.deviceFallback||!opt.custom)return false;
  const voice=germanVoice();
  if(!voice||typeof window.SpeechSynthesisUtterance!=='function')return false;
  const job={owner:opt.owner,callback:opt.onStatus};
  try{
   const u=new window.SpeechSynthesisUtterance(text);
   u.voice=voice;u.lang='de-DE';
   if(!isGerman(u.voice))return false;
   u.rate=opt.slow?Math.max(.5,pref.rate*.74):pref.rate;
   job.utterance=u;current=job;
   u.onstart=()=>{if(current===job)status(job,'playing');};
   u.onend=()=>finish(job,'ended');
   u.onerror=()=>finish(job,'error','设备德语语音不可用。可在自添词详情添加本机音频。');
   status(job,'loading');window.speechSynthesis.speak(u);return true;
  }catch{if(current===job)current=null;return false;}
 }
 function speak(text,{owner='words',slow=false,onStatus,custom=false,scope='',cardId=''}={}){
  stop();
  const opt={owner,slow,onStatus,custom}, t=normalize(text),v=item(t);
  if(v&&typeof window.Audio==='function')return playAudio(urlOf(v[0]),opt);
  if(custom&&scope===localScope){
   const c=localClips.get(cardId);
   if(c&&c.text===t&&c.blob instanceof Blob){
    try{const objectURL=URL.createObjectURL(c.blob);return playAudio(objectURL,opt,objectURL);}
    catch{}
   }
  }
  if(playDevice(t,opt))return true;
  status({callback:onStatus},'error',custom?'这张自添词没有内置音频。请在词库详情添加本机音频，或等下一次词库更新。':'尚未找到对应的内置德语音频，请联网刷新应用。');
  return false;
 }
 // Custom recordings stay in a separate device-local IndexedDB; no change to
 // vocabulary/sync schema and no external transfer. Account scopes are isolated.
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('no local database'));return;}
   const r=indexedDB.open('deutsch-lernen-custom-audio',1);
   r.onupgradeneeded=()=>{const store=r.result.createObjectStore('clips',{keyPath:['scope','cardId']});store.createIndex('scope','scope');};
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('blocked'));
  }).catch(e=>{dbPromise=null;throw e;});
  return dbPromise;
 }
 function txResult(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('aborted'));tx.onerror=()=>reject(tx.error||Error('storage'));});}
 async function loadLocalClips(scope){
  const token=++localLoad;localScope=scope;localClips=new Map();
  if(!scope)return;
  try{
   const d=await db(),tx=d.transaction('clips','readonly'),r=tx.objectStore('clips').index('scope').getAll(IDBKeyRange.only(scope));
   const rows=await new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   if(token!==localLoad||scope!==localScope)return;
   localClips=new Map(rows.filter(c=>c.scope===scope&&c.blob instanceof Blob).map(c=>[c.cardId,c]));
  }catch{}
 }
 async function setLocalClip(scope,cardId,text,file){
  if(!scope||scope!==localScope||typeof cardId!=='string'||!cardId.startsWith('user-vocab-'))throw Error('账号已切换');
  if(!(file instanceof Blob)||!file.size||file.size>clipLimit)throw Error('请选择不超过 3 MB 的音频文件');
  if(!/^audio\/(?:mpeg|mp3|wav|x-wav|mp4|ogg|webm|aac|m4a|x-m4a|flac)$/i.test(file.type)&&!(/\.(mp3|wav|m4a|ogg|aac|webm|flac)$/i.test(file.name||'')&&(!file.type||file.type==='application/octet-stream')))throw Error('请选择 MP3、M4A、WAV 或其他常见音频文件');
  const total=[...localClips.values()].filter(c=>c.cardId!==cardId).reduce((s,c)=>s+c.blob.size,0);
  if(total+file.size>localLimit)throw Error('本机自添词音频已达 24 MB 上限');
  const d=await db();if(scope!==localScope)throw Error('账号已切换');
  const row={scope,cardId,text:normalize(text),blob:file};
  const tx=d.transaction('clips','readwrite'),done=txResult(tx);tx.objectStore('clips').put(row);await done;
  if(scope===localScope)localClips.set(cardId,row);
 }
 async function removeLocalClip(scope,cardId){
  if(scope!==localScope)throw Error('账号已切换');
  const d=await db();if(scope!==localScope)throw Error('账号已切换');
  const tx=d.transaction('clips','readwrite'),done=txResult(tx);tx.objectStore('clips').delete([scope,cardId]);await done;
  if(scope===localScope)localClips.delete(cardId);
 }
 function localHas(scope,id,text){return scope===localScope&&localClips.get(id)?.text===normalize(text);}
 // User-initiated bulk offline cache. Already-cached clips are reused. Verify
 // every content address before declaring the download complete.
 async function checked(response,digest,bytes){
  if(!response?.ok||response.status!==200)return false;
  try{const b=await response.clone().arrayBuffer();if(b.byteLength!==bytes)return false;return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')===digest;}
  catch{return false;}
 }
 async function downloadAll(onProgress){
  if(download)throw Error('下载正在进行');
  if(!window.caches||!window.crypto?.subtle||!files.size)throw Error('当前浏览器不支持离线音频缓存');
  const controller=new AbortController();download=controller;
  let completed=0,failed=0,next=0;
  const list=[...files],cache=await caches.open(CACHE).catch(e=>{download=null;throw e;});
  const worker=async()=>{
   while(!controller.signal.aborted){
    const i=next++;if(i>=list.length)return;
    const [digest,size]=list[i],url=urlOf(digest);
    try{
     let saved=await cache.match(url);
     if(!(await checked(saved,digest,size))){
      if(saved)await cache.delete(url);
      const response=await fetch(url,{signal:controller.signal});
      if(!(await checked(response,digest,size)))throw Error('audio checksum');
      await cache.put(url,response.clone());
     }
     completed++;
    }catch{if(!controller.signal.aborted)failed++;}
    onProgress?.({completed,failed,total:list.length});
   }
  };
  try{await Promise.all(Array.from({length:4},worker));return {completed,failed,total:list.length,aborted:controller.signal.aborted};}
  finally{if(download===controller)download=null;}
 }
 const api=window.DLGermanSpeech={getState,refresh,listen,speak,stop,isPlaying:owner=>!!current&&(!owner||current.owner===owner),
  hasAudio:t=>!!item(t),loadLocalClips,setLocalClip,removeLocalClip,localHas,downloadAll,cancelDownload:()=>download?.abort()};
 window.addEventListener('pagehide',()=>{stop();download?.abort();});
 try{window.speechSynthesis?.addEventListener?.('voiceschanged',notify);}catch{}
 function initPanel(){
  const dlg=document.getElementById('speechDialog');if(!dlg)return;
  const el=id=>document.getElementById(id);
  const rate=el('speechRate'),sample=el('speechSample'),output=el('speechFeedback'),test=el('speechTest'),
   enable=el('speechDevice'),load=el('speechDownload'),progress=el('speechProgress'),progressText=el('speechCacheState');
  const direct=el('speechDirect');
  const renderDirect=()=>{if(!direct)return;const entry=item(sample.value);direct.hidden=!entry;if(entry)direct.href=urlOf(entry[0]);};
  sample.addEventListener('change',renderDirect);
  direct?.addEventListener('click',()=>stop('preview'));
  const render=s=>{renderDirect();
   rate.value=String(s.rate);enable.checked=s.deviceFallback;
   el('speechState').textContent=s.available?'Thorsten · 德国德语（内置神经语音）':s.message;
   el('speechDeviceState').textContent=s.deviceVoice?'本机已检测到德国德语音色。':'本机没有德国德语音色；不影响内置音频。';
   test.disabled=!s.available;load.disabled=!s.available;
   if(!download)progressText.textContent=s.available?'全部音频约 '+(s.bytes/1048576).toFixed(1)+' MB；首次联网试听也会自动缓存。':'';
  };
  document.addEventListener('click',ev=>{if(ev.target.closest?.('[data-speech-settings]')){stop();output.textContent='';test.textContent='▶ 试听';render(getState());if(!dlg.open)dlg.showModal();}});
  listen(s=>{if(dlg.open)render(s);});
  el('speechClose').onclick=()=>dlg.close();
  dlg.addEventListener('close',()=>stop('preview'));
  rate.onchange=()=>{prefs({rate:Number(rate.value)});output.textContent='语速已保存。';};
  enable.onchange=()=>prefs({deviceFallback:enable.checked});
  test.onclick=()=>{if(api.isPlaying('preview')){stop('preview');return;}
   speak(sample.value,{owner:'preview',onStatus:(k,d)=>{
    test.textContent=k==='loading'||k==='playing'?'■ 停止试听':'▶ 试听';
    output.textContent=k==='error'?d:k==='loading'?'准备播放…':k==='playing'?'正在播放德国德语…':k==='ended'?'试听结束。':'已停止。';
   }});
  };
  load.onclick=async()=>{
   if(download){api.cancelDownload();return;}
   load.textContent='停止下载';progress.hidden=false;progress.max=files.size;progress.value=0;
   progressText.textContent='正在检查和下载音频…';
   try{
    const r=await downloadAll(({completed,failed,total})=>{progress.value=completed;progressText.textContent='已缓存 '+completed+' / '+total+' 段'+(failed?' · '+failed+' 段失败':'');});
    progressText.textContent=r.aborted?'已暂停；下次继续时会复用已缓存的音频。':r.failed?'已缓存 '+r.completed+' 段；'+r.failed+' 段未完成，可重新下载。':'全部 '+r.total+' 段音频已下载，可离线播放。';
   }catch(e){progressText.textContent='无法完成下载：'+(e.message||'检查网络和存储空间');}
   finally{load.textContent='下载全部离线音频';}
  };
 }
 initPanel();
})();
