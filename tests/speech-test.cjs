const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../speech.js'),'utf8');
function fixture(voices=[],options={}){
 let list=voices,played=[],cancelled=0,listener={},persisted=options.persisted||{},status=[];
 const engine={getVoices:()=>{if(options.readError)throw Error('unavailable');return list;},speak:u=>{if(options.error)throw Error('TTS');played.push(u)},cancel:()=>{cancelled++},addEventListener:(e,f)=>listener[e]=f};
 const window={speechSynthesis:options.unsupported?null:engine,SpeechSynthesisUtterance:options.rejectVoice?class{constructor(text){this.text=text;Object.defineProperty(this,'voice',{get:()=>null,set:()=>{}})}}:class{constructor(text){this.text=text}},addEventListener:(e,f)=>listener[e]=f};
 const document={getElementById:()=>null};
 vm.runInNewContext(source,{window,document,localStorage:{getItem:k=>persisted[k],setItem:(k,v)=>persisted[k]=v},console});
 const api=window.DLGermanSpeech;
 return {api,played,persisted,status,engine,play:(text='die',owner='words',slow=false)=>api.speak(text,{owner,slow,onStatus:(kind,detail)=>status.push([kind,detail])}),replace:v=>{list=v;listener.voiceschanged()},get cancelled(){return cancelled}};
}
const english={lang:'en-US',name:'English',default:true,localService:true,voiceURI:'en'};
const german={lang:'de-DE',name:'German',localService:true,voiceURI:'de'};
const other={lang:'de_DE',name:'Alternative',localService:false,voiceURI:'de-remote'};
for(const voices of [[],[english],[{lang:'de-AT',name:'Austria'}],[{lang:'de',name:'unspecified German'}]]){
 const f=fixture(voices);
 assert.equal(f.play(),false);assert.equal(f.played.length,0);
 assert.equal(f.status.at(-1)[0],'error');
}
const f=fixture([english,other,german]);
assert.equal(f.play(),true);assert.equal(f.played[0].voice,german);assert.equal(f.played[0].lang,'de-DE');
assert.equal(f.played[0].text,'die');assert.equal(f.played[0].rate,.92);
f.played[0].onstart();assert.equal(f.status.at(-1)[0],'playing');
assert.equal(f.play('Ich lerne Deutsch.','quiz',true),true);
assert.equal(f.played[1].voice,german);assert.ok(f.played[1].rate<.92);assert.equal(f.cancelled,1);
f.played[0].onerror();assert.ok(f.api.isPlaying('quiz'));
f.api.stop('words');assert.ok(f.api.isPlaying('quiz'));
f.played[1].onend();assert.ok(!f.api.isPlaying('quiz'));
f.replace([english]);assert.equal(f.play(),false);assert.equal(f.played.length,2);
f.replace([english,other]);assert.equal(f.play(),true);assert.equal(f.played[2].voice,other);assert.equal(f.played[2].lang,'de-DE');
f.replace([english]);assert.ok(!f.api.isPlaying('words'));
const key=JSON.stringify(['de-remote','Alternative','de-de',false]);
const store={'deutsch-lernen:speech:v1':JSON.stringify({voice:key,rate:1.15})};
const chosen=fixture([german,english,other],{persisted:store});
assert.equal(chosen.play(),true);assert.equal(chosen.played[0].voice,other);assert.equal(chosen.played[0].rate,1.15);
chosen.replace([german,english]);assert.equal(chosen.play(),false);assert.equal(chosen.played.length,1);
for(const options of [{unsupported:true},{readError:true},{rejectVoice:true},{error:true}]){
 const f=fixture([german,english],options);
 assert.equal(f.play(),false);assert.ok(!f.api.isPlaying());assert.equal(f.played.length,0);
 assert.equal(f.status.at(-1)[0],'error');
}
const fail=fixture([german,english]);assert.ok(fail.play());fail.played[0].onerror();assert.equal(fail.played.length,1);assert.ok(!fail.api.isPlaying());assert.equal(fail.status.at(-1)[0],'error');
console.log('PASS: strict de-DE selection, no empty/English/unknown-region fallback, late voices, voice preference, rate, ownership, interruption, error and no retry with default voice.');
