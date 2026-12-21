// Test controller behavior without relying on system voices or actual playback.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../speech.js'),'utf8');
const digest='a'.repeat(64);
const german={lang:'de-DE',name:'German',localService:true};
const english={lang:'en-US',name:'English',default:true};
function fixture({voiceList=[],saved={},audioError=false,deviceError=false}={}){
 const media=[],device=[],statuses=[];
 class MockAudio{constructor(src){this.src=src;media.push(this);}play(){if(audioError)return Promise.reject(Object.assign(Error('blocked'),{name:'NotAllowedError'}));return Promise.resolve();}pause(){this.paused=true;}removeAttribute(){}load(){}}
 const window={Audio:MockAudio,DL_AUDIO_INDEX:{schema:1,locale:'de-DE',entries:{die:[digest,1234,1],der:[digest,1234,1]}},
 speechSynthesis:{getVoices:()=>voiceList,speak:u=>{if(deviceError)throw Error('failed');device.push(u)},cancel:()=>{}},
 SpeechSynthesisUtterance:class{constructor(t){this.text=t}},addEventListener(){}};
 const context={window,document:{baseURI:'https://example.test/deutsch/',getElementById:()=>null},navigator:{onLine:true},URL,Blob,console,localStorage:{getItem:()=>JSON.stringify(saved),setItem(){}}};
 vm.runInNewContext(source,context);
 const api=window.DLGermanSpeech;
 const play=(text='die',opt={})=>api.speak(text,{onStatus:(...a)=>statuses.push(a),...opt});
 return {api,media,device,statuses,play};
}
(async()=>{
 for(const voices of [[],[english],[german,english]]){
  const f=fixture({voiceList:voices});
  assert.ok(f.api.getState().available);assert.ok(f.play());
  assert.equal(f.media[0].src,'https://example.test/deutsch/audio/'+digest+'.mp3');
  assert.equal(f.device.length,0);assert.equal(f.media[0].playbackRate,.92);
  assert.ok(f.play('der',{owner:'quiz',slow:true}));
  assert.ok(f.media[0].paused);assert.ok(f.media[1].playbackRate<.92);
  f.api.stop('words');assert.ok(f.api.isPlaying('quiz'));
  f.media[0].onended();assert.ok(f.api.isPlaying('quiz'));
  f.media[1].onended();assert.ok(!f.api.isPlaying('quiz'));
  assert.equal(f.play('missing',{custom:true}),false);assert.equal(f.device.length,0);
 }
 const f=fixture({voiceList:[german,english],saved:{rate:.8,deviceFallback:true}});
 assert.ok(f.play());assert.equal(f.media[0].playbackRate,.8);assert.equal(f.device.length,0);
 // Never synthesize a missing built-in item, or any English voice.
 assert.equal(f.play('missing'),false);
 assert.ok(f.play('Mein Wort',{custom:true}));assert.equal(f.device[0].voice,german);
 assert.equal(f.device[0].lang,'de-DE');
 const en=fixture({voiceList:[english],saved:{deviceFallback:true}});
 assert.equal(en.play('unknown',{custom:true}),false);assert.equal(en.device.length,0);
 const blocked=fixture({audioError:true});assert.ok(blocked.play());await new Promise(r=>setImmediate(r));
 assert.equal(blocked.statuses.at(-1)[0],'error');assert.ok(!blocked.api.isPlaying());
 console.log('PASS: static clip primary without system voices, exact text, shared speed, stop/ownership, custom-only strict German fallback, playback failure.');
})().catch(e=>{console.error(e);process.exitCode=1});
