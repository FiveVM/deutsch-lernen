// Release checks do not reset storage or interrupt an exercise in progress.
(function(){
 'use strict';
 const RELEASE=20, el=id=>document.getElementById(id);
 const label=n=>n>=20?'V0.'+n:'V'+n;
 const btn=el('checkUpdate'),speechBtn=el('checkUpdateSpeech'),banner=el('updateBanner');
 const setStatus=message=>{for(const id of ['updateStatus','updateStatusSpeech']){const e=el(id);if(e)e.textContent=message;}};
 const disable=value=>{for(const e of [btn,speechBtn])if(e)e.disabled=value;};
 if(!btn||!('serviceWorker' in navigator)||!location.protocol.startsWith('http')){if(btn)btn.hidden=true;if(speechBtn)speechBtn.hidden=true;return;}
 const sw=navigator.serviceWorker;
 let reg, lastCheck=0,checking=false,latest=false,queuedManual=false;
 function inspect(worker=sw.controller){
  if(!worker)return Promise.resolve(null);
  return new Promise(resolve=>{
   const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();resolve(null);},1250);
   ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(Number.isSafeInteger(e.data?.release)?e.data.release:null);};
   try{worker.postMessage({type:'DL_GET_RELEASE'},[ch.port2]);}catch{clearTimeout(timer);ch.port1.close();resolve(null);}
  });
 }
 async function refreshState(worker){
  const release=await inspect(worker);
  if(release>RELEASE){
   latest=true;banner.hidden=false;
   el('updateMessage').textContent=label(release)+' 已准备好。完成当前题目后即可刷新，学习记录会保留。';
   setStatus('发现新版 '+label(release)+'。请关闭设置后刷新。');
  }
  return release;
 }
 el('applyUpdate').onclick=()=>{
  const home=new URL('./',location.href);home.hash=location.hash;
  // An old version-specific rescue link must not trap the user on that version.
  if(location.pathname===home.pathname)location.reload();else location.replace(home.href);
 };
 sw.addEventListener('controllerchange',()=>{void refreshState();});
 async function check(manual=false){
  if(checking){if(manual){queuedManual=true;disable(true);setStatus('正在检查更新…');}return;}
  if(!manual&&Date.now()-lastCheck<60000)return;
  checking=true;lastCheck=Date.now();
  if(manual){disable(true);setStatus('正在检查更新…');}
  try{
   reg=reg||await sw.register('./sw.js',{updateViaCache:'none'});
   await reg.update();
   let worker=reg.installing||reg.waiting;
   if(worker&&worker.state!=='activated'&&worker.state!=='redundant'){
    await new Promise(resolve=>{
     const done=()=>{clearTimeout(timer);worker.removeEventListener('statechange',changed);resolve();};
     const changed=()=>{if(['activated','redundant'].includes(worker.state))done();};
     const timer=setTimeout(done,8000);
     worker.addEventListener('statechange',changed);changed();
    });
   }
   const release=await refreshState(reg.active||sw.controller);
   if(manual&&!latest)setStatus(release===RELEASE?'当前已是最新可用版本 '+label(RELEASE)+'。':reg.installing?'新版仍在下载，完成后会提示刷新。':'正在切换缓存；请联网后再检查。');
  }catch{if(manual&&!latest)setStatus('暂时无法检查更新。已下载的学习内容仍可使用。');}
  finally{checking=false;disable(false);if(queuedManual){queuedManual=false;void check(true);}}
 }
 btn.onclick=()=>void check(true);
 if(speechBtn)speechBtn.onclick=()=>void check(true);
 window.addEventListener('load',()=>void check());
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void check();});
})();
