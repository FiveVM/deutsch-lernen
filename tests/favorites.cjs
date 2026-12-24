// Isolated fake REST storage using the same conflict order as the database.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const code=fs.readFileSync(path.join(__dirname,'../favorites.js'),'utf8');
const cloud=new Map();let now=1000,failOnce=false,hook=null;
function device(storage=new Map()){
 const elements={};let user='guest',blocked=false;
 const el=id=>elements[id]??={};
 const ctx=vm.createContext({
  document:{addEventListener(){},querySelectorAll:()=>[]},window:{addEventListener(){},dispatchEvent(){}},
  CustomEvent:class{},clearTimeout(){},setTimeout(){},setInterval(){},$:el,
  qById:id=>/^q[0-9]+$/.test(id),navigator:{onLine:true},Date:{now:()=>now},crypto:{randomUUID},URLSearchParams,
  localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i],removeItem:k=>storage.delete(k),
    getItem:k=>storage.get(k)||null,setItem(k,v){if(blocked)throw Error('quota');storage.set(k,v)}}
 });
 vm.runInContext(code,ctx);
 const api=ctx.window.createQuestionFavorites({scope:()=>user,sessionKey:'session',withLock:(_,f)=>f(),
 async request(uid,url,opts){
  const u=new URL(url,'https://unit.test');
  assert.equal(u.pathname,'/rest/v1/de_question_favorites');
  if(opts){
   assert.equal(u.searchParams.get('on_conflict'),'user_id,question_id');
   assert.equal(opts.prefer,'resolution=merge-duplicates,return=minimal');
   for(const row of opts.body){
    assert.equal(row.user_id,uid);assert(!('selected_answer' in row));
    const key=uid+'|'+row.question_id,old=cloud.get(key);
    if(!old||row.changed_ms>old.changed_ms||(row.changed_ms===old.changed_ms&&row.change_id>old.change_id))cloud.set(key,row);
   }
   if(hook){const f=hook;hook=null;f();}
   if(failOnce){failOnce=false;throw Error('lost response');}
   return null;
  }
  assert.equal(u.searchParams.get('user_id'),'eq.'+uid);
  const start=Number(u.searchParams.get('offset'));
  return [...cloud.values()].filter(r=>r.user_id===uid).slice(start,start+500);
 }});
 function login(u,merge=false){
  const finish=merge&&user==='guest'?api.migrate(u):null;
  user=u;if(u==='guest')storage.delete('session');else storage.set('session',JSON.stringify({uid:u}));
  finish?.();api.account();
 }
 return {api,login,storage,el,block:x=>blocked=x,online:x=>ctx.navigator.onLine=x};
}
(async()=>{
 let a=device();assert(a.api.toggle('q1'));assert.equal(a.api.toggle('bogus'),false);
 a=device(a.storage);assert(a.api.saved('q1'));
 a.login('A');await a.api.sync();assert(!a.api.saved('q1'));a.login('guest');assert(a.api.saved('q1'));
 a.login('A',true);await a.api.sync();assert(a.api.saved('q1'));a.login('guest');assert(!a.api.saved('q1'));
 a.login('A');const b=device();b.login('A');await b.api.sync();assert(b.api.saved('q1'));
 a.online(false);now++;a.api.toggle('q1');await a.api.sync();assert(!a.api.saved('q1'));
 now+=2;b.api.toggle('q1');b.api.toggle('q1');await b.api.sync();
 a.online(true);await a.api.sync();assert(a.api.saved('q1')); // stale offline cancellation lost
 now+=10;failOnce=true;b.api.toggle('q1');await b.api.sync();
 assert.match(b.el('favoriteStatus').textContent,/未完成/);await b.api.sync();assert.equal(cloud.size,1);
 await a.api.sync();assert(!a.api.saved('q1'));
 hook=()=>a.api.toggle('q2');a.api.toggle('q2');await a.api.sync();assert(!a.api.saved('q2'));
 await a.api.sync();await b.api.sync();assert(!b.api.saved('q2'));assert(!cloud.get('A|q2').saved);
 a.block(true);assert(!a.api.toggle('q3'));assert(!a.api.saved('q3'));a.block(false);
 a.api.toggle('q4');hook=()=>a.login('B');await a.api.sync();assert(!a.api.saved('q4'));
 a.login('A');await a.api.sync();assert(a.api.saved('q4'));
 a.login('guest');a.api.toggle('q4');a.api.toggle('q4');a.login('A',true);await a.api.sync();assert(a.api.saved('q4'));
 for(let i=10;i<=520;i++)cloud.set('A|q'+i,{question_id:'q'+i,changed_ms:9000+i,saved:true,change_id:randomUUID(),user_id:'A'});
 await b.api.sync();assert.equal(b.api.ids().length,512);assert.equal(b.api.ids()[0],'q520');
 assert.equal([...b.storage.keys()].filter(k=>k.includes('pending:')).length,0);
 console.log('PASS favorites: guest opt-in, multiple devices, offline conflicts, lost responses, concurrent clicks, quota, account switch, pagination');
})().catch(e=>{console.error(e);process.exit(1)});
