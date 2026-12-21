// Both learning modes must explicitly select German (Germany). Never let the
// browser choose an unspecified/default voice, even while voices are loading.
(function () {
 'use strict';
 const KEY='deutsch-lernen:speech:v1';
 const selectKey=v=>JSON.stringify([v.voiceURI||'',v.name||'',String(v.lang||'').replace(/_/g,'-').toLowerCase(),!!v.localService]);
 const isGerman=v=>String(v?.lang||'').replace(/_/g,'-').toLowerCase()==='de-de';
 const synth=()=>window.speechSynthesis;
 const supported=()=>!!(synth()&&typeof window.SpeechSynthesisUtterance==='function');
 const speeds=[.65,.8,.92,1,1.15];
 let preference={voice:'',rate:.92};
 try{
  const p=JSON.parse(localStorage.getItem(KEY)||'null');
  if(p)preference={voice:typeof p.voice==='string'?p.voice:'',rate:speeds.includes(p.rate)?p.rate:.92};
 }catch{}
 let current=null,voices=[],readFailed=false;
 const subscribers=new Set();
 const message={unavailable:'未找到德国德语（de-DE）语音。请在「发音设置」中刷新或安装德语语音。',unsupported:'此浏览器不支持语音朗读，请换用支持德语语音的浏览器。',missing:'所选德语语音已不可用。请在「发音设置」中重新选择。',error:'德语语音播放失败，请检查系统语音或网络，或更换另一种德语音色。'};
 function refresh(){
  readFailed=false;
  try{
   const map=new Map();
   for(const v of synth()?.getVoices()||[])if(isGerman(v)&&!map.has(selectKey(v)))map.set(selectKey(v),v);
   voices=[...map.values()].sort((a,b)=>Number(!!b.localService)-Number(!!a.localService));
  }catch{voices=[];readFailed=true;}
  return getState();
 }
 function getState(){
  const voice=preference.voice?voices.find(v=>selectKey(v)===preference.voice):voices[0];
  return {voices:voices.slice(),voice,voiceKey:preference.voice,rate:preference.rate,available:!!voice&&supported(),
   message:!supported()?message.unsupported:readFailed?message.error:!voices.length?message.unavailable:!voice?message.missing:''};
 }
 function notify(){const state=getState();for(const cb of [...subscribers]){try{cb(state)}catch(e){console.error(e)}}}
 function listen(cb){subscribers.add(cb);return()=>subscribers.delete(cb);}
 function status(job,state,detail=''){try{job?.callback?.(state,detail);}catch(e){console.error(e)}}
 function stop(owner){
  if(!current||(owner&&current.owner!==owner))return;
  const job=current;current=null;
  try{synth()?.cancel();}catch{}
  status(job,'stopped');
 }
 function updatePreferences(next){
  stop();
  preference={...preference,...next};
  try{localStorage.setItem(KEY,JSON.stringify(preference));}catch{}
  refresh();notify();
 }
 function speak(text,{owner='words',slow=false,onStatus}={}){
  // A fresh check on every play also handles engines that populate voices late
  // or never emit voiceschanged. No voice means no call to speak().
  stop();
  const state=refresh();
  const finish=(kind,detail)=>status({callback:onStatus},kind,detail);
  if(!state.available||!isGerman(state.voice)){finish('error',state.message||message.unavailable);notify();return false;}
  if(typeof text!=='string'||!text.trim()){finish('error','没有可朗读的德语内容。');return false;}
  let job;
  try{
   const u=new window.SpeechSynthesisUtterance(text);
   u.lang='de-DE';
   u.voice=state.voice;
   // Some engines reject a voice assignment. Never continue with null/default.
   if(!u.voice||!isGerman(u.voice)||selectKey(u.voice)!==selectKey(state.voice)){
    finish('error',message.error);return false;
   }
   u.rate=slow?Math.max(.5,state.rate*.74):state.rate;
   u.pitch=1;
   job={owner,utterance:u,callback:onStatus};current=job;
   u.onstart=()=>{if(current===job)status(job,'playing');};
   u.onend=()=>{if(current===job){current=null;status(job,'ended');}};
   u.onerror=()=>{if(current===job){current=null;status(job,'error',message.error);}};
   status(job,'loading');
   synth().speak(u);
   return true;
  }catch{
   if(current===job)current=null;
   finish('error',message.error);return false;
  }
 }
 function voicesChanged(){
  const state=refresh();
  if(current&&!voices.some(v=>selectKey(v)===selectKey(current.utterance.voice)))stop();
  notify();
 }
 try{synth()?.addEventListener?.('voiceschanged',voicesChanged);}catch{}
 window.addEventListener('pagehide',()=>stop());
 const api=window.DLGermanSpeech={refresh,getState,listen,selectKey,speak,stop,isPlaying:owner=>!!current&&(!owner||current.owner===owner)};
 // One shared settings panel, including a very short pronunciation check.
 function initPanel(){
  const dlg=document.getElementById('speechDialog');if(!dlg)return;
  const el=id=>document.getElementById(id);
  const picker=el('speechVoice'),rate=el('speechRate'),stateLine=el('speechState'),sample=el('speechSample'),output=el('speechFeedback'),test=el('speechTest');
  const render=state=>{
   picker.replaceChildren();
   const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;picker.append(o);};
   option('','自动选择德国德语（优先本机）');
   for(const v of state.voices)option(selectKey(v),(v.name||'Deutsch (Deutschland)')+' · '+(v.localService?'本机':'在线')+' · de-DE');
   if(state.voiceKey&&!state.voices.some(v=>selectKey(v)===state.voiceKey))option(state.voiceKey,'之前选择的语音不可用');
   picker.value=state.voiceKey;
   rate.value=String(state.rate);
   stateLine.textContent=state.available?'当前语音：'+(state.voice.name||'Deutsch (Deutschland)')+'（de-DE）':state.message;
   test.disabled=!state.available;
  };
  const open=()=>{
   stop();output.textContent='';test.textContent='▶ 试听';
   render(refresh());
   if(!dlg.open)dlg.showModal();
  };
  document.addEventListener('click',ev=>{if(ev.target.closest?.('[data-speech-settings]'))open();});
  listen(state=>{if(dlg.open)render(state);});
  el('speechClose').onclick=()=>dlg.close();
  dlg.addEventListener('close',()=>stop('preview'));
  el('speechRefresh').onclick=()=>{voicesChanged();output.textContent='已重新检测本机语音。';};
  picker.onchange=()=>{output.textContent='';updatePreferences({voice:picker.value});};
  rate.onchange=()=>{updatePreferences({rate:Number(rate.value)});output.textContent='语速已保存。';};
  test.onclick=()=>{
   if(api.isPlaying('preview')){stop('preview');return;}
   speak(sample.value,{owner:'preview',onStatus:(kind,detail)=>{
    test.textContent=kind==='loading'||kind==='playing'?'■ 停止试听':'▶ 试听';
    output.textContent=kind==='error'?detail:kind==='loading'?'准备播放…':kind==='playing'?'正在播放德语…':kind==='ended'?'试听结束。':'已停止。';
   }});
  };
 }
 refresh();
 initPanel();
})();
