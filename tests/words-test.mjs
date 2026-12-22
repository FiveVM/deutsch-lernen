import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as e from '../vocab-engine.js';
const catalog={cards:JSON.parse(readFileSync(new URL('../words.json',import.meta.url),'utf8'))};
const t=Date.UTC(2026,11,21,4);
const {DAY}=e, MIN=60000;
const all=e.filterCards(catalog),id=all[0].id;
const ev=(rating,at=t,cardId=id,id2=rating+'-'+at+'-'+cardId)=>({id:id2,cardId,rating,at});
const plan=(options={},events=[])=>e.planSession(catalog,events,{now:t,seed:'test',sessionId:'round',...options});
test('corpus: 1326 default, 1396 opt-in, 16 units and stable unique IDs',()=>{
 assert.equal(all.length,1326);assert.equal(e.filterCards(catalog,{layers:'all'}).length,1396);
 assert.equal(new Set(catalog.cards.map(c=>c.id)).size,1396);
 for(const u of e.UNITS)assert(e.filterCards(catalog,{units:[u]}).length>0,u);
 assert.equal(e.filterCards(catalog,{units:['L9']}).length,133);
});
test('union by unit/category, intersection across filters, no accidental expansion',()=>{
 const f={units:['Vorkurs','L9'],categories:['noun_m','noun_n']};
 const a=e.filterCards(catalog,f);assert(a.length>0);
 assert(a.every(c=>c.units.some(u=>u.startsWith('V')||u==='L9')&&c.categories.some(k=>k==='noun_m'||k==='noun_n')));
 for(const k of ['units','categories','layers'])assert.equal(e.filterCards(catalog,{[k]:[]}).length,0);
 assert(e.filterCards(catalog,{query:'Arbeitszimmer'}).some(c=>c.units.includes('L9')));
 assert.equal(e.cycleKey({units:['L2','L1']}),e.cycleKey({units:['L1','L2']}));
 assert.notEqual(e.cycleKey({units:['L1']}),e.cycleKey({units:['L2']}));
});
test('custom cards require explicit source opt-in and valid categories; duplicate import checked',()=>{
 const x={de:'das Testheft',zh:'测试练习册',pos:'noun',gender:['n'],units:['L9']};
 const y=e.addCustomCards(catalog,[x,x,{de:'',zh:'a'},{...x,sourceLayer:'textbook'}],{idFactory:()=> 'test'});
 assert.equal(y.accepted.length,1);assert.equal(y.duplicates.length,1);assert.equal(y.invalid.length,2);
 assert.equal(e.filterCards(y.cards).length,1326);assert.equal(e.filterCards(y.cards,{layers:['custom'],categories:['noun_n']}).length,1);
 assert.equal(e.addCustomCards(y.cards,[x]).duplicates.length,1);
});
test('20 distinct cards, seeded order, scoped direction and no-match states',()=>{
 const a=plan({direction:'mixed'}),b=plan({direction:'mixed'});
 assert.equal(a.queue.length,20);assert.equal(new Set(a.initialIds).size,20);
 assert.deepEqual(a.queue,b.queue);assert(a.queue.some(q=>q.direction==='de-zh'));assert(a.queue.some(q=>q.direction==='zh-de'));
 assert.notDeepEqual(a.initialIds,plan({seed:'other'}).initialIds);
 assert.equal(plan({filters:{units:[]}}).emptyReason,'no_matching_cards');
 assert.equal(plan({mode:'review'}).emptyReason,'no_eligible_cards');
 assert.throws(()=>plan({size:0}));assert.throws(()=>plan({size:101}));
});
test('free cycle: no duplicates across all 67 rounds, no silent restart',()=>{
 let seen=[];let rounds=0;
 for(;;){
  const s=plan({mode:'free',cycleSeen:seen,seed:rounds,sessionId:'free'+rounds});
  assert(s.initialIds.every(x=>!seen.includes(x)));
  if(!s.queue.length){assert.equal(s.emptyReason,'cycle_exhausted');break}
  seen=[...seen,...s.initialIds];rounds++;
  assert(rounds<=67);
 }
 assert.equal(seen.length,1326);assert.equal(rounds,67);
 assert.equal(plan({mode:'free',cycleSeen:[]}).queue.length,20);
});
test('daily prioritizes overdue, new excludes reviewed, weak and review differ',()=>{
 const p0=all[0].id,p1=all[1].id,p2=all[2].id;
 const history=[ev('again',t-20*MIN,p0),ev('good',t-2*DAY,p1),ev('easy',t-1000,p2)];
 const daily=plan({},history);assert.deepEqual(daily.initialIds.slice(0,2),[p1,p0]);
 assert(!daily.initialIds.includes(p2));
 const fresh=plan({mode:'new'},history);assert(!fresh.initialIds.some(x=>[p0,p1,p2].includes(x)));
 assert.deepEqual(plan({mode:'review'},history).initialIds,[p1,p0]);
 assert.deepEqual(new Set(plan({mode:'weak'},history).initialIds),new Set([p0,p1]));
 assert.equal(plan({mode:'free',size:100,filters:{query:all[2].display}},history).initialIds.includes(p2),true);
});
test('grades and exact due times; recovery does not skip steps; early repetition cannot inflate',()=>{
 let p=e.schedule(null,ev('again'));assert.equal(p.dueAt,t+10*MIN);assert.equal(p.stage,0);
 assert(!e.isDue(p,t+10*MIN-1));assert(e.isDue(p,t+10*MIN));
 p=e.schedule(p,ev('easy',t+1000));assert.equal(p.stage,1);assert.equal(p.dueAt,t+1000+DAY);
 const early=e.schedule(p,ev('easy',t+2000));assert.equal(early.stage,1);assert.equal(early.dueAt,p.dueAt);
 p=e.schedule(early,ev('easy',p.dueAt));assert.equal(p.stage,3);
 p=e.schedule(p,ev('hard',p.dueAt));assert.equal(p.stage,2);assert.equal(p.dueAt,p.lastAt+30*MIN);
 p=e.schedule(p,ev('again',p.lastAt+1000));assert.equal(p.stage,0);assert.equal(p.lapses,2);
});
test('all interval levels and 60 day cap',()=>{
 let p=null,at=t;
 for(const [i,d] of [1,3,7,14,30,60,60].entries()){
  p=e.schedule(p,ev('good',at));assert.equal(p.stage,Math.min(i+1,6));assert.equal(p.dueAt,at+d*DAY);at=p.dueAt;
 }
 assert.equal(e.familiarity(p),'mastered');
});
test('answer hidden until reveal, correct bilingual faces, no score before reveal',()=>{
 for(const direction of ['de-zh','zh-de']){
  let s=plan({direction,size:1});let face=e.cardFace(catalog,s);
  const c=catalog.cards.find(x=>x.id===face.cardId);
  assert(!('back' in face));assert(!('details' in face));assert.equal(face.front,direction==='de-zh'?c.display:c.zh);
  assert.throws(()=>e.rateSession(s,[],'good',t));
  s=e.reveal(s);face=e.cardFace(catalog,s);assert.equal(face.back,direction==='de-zh'?c.zh:c.display);
  assert.equal(face.details.de,c.display);
  const r=e.rateSession(s,[],'good',t);assert.equal(e.currentEntry(r.session),null);
 }
});
test('wrong or vague recall retries once, at least three intervening exposures when available',()=>{
 let s=plan({size:20}),logs=[],at=t;
 const first=s.initialIds[0];let r=e.rateSession(e.reveal(s),logs,'again',at++);s=r.session;logs=r.events;
 assert.equal(s.queue[4].cardId,first);assert.equal(s.queue[4].attempt,2);
 while(e.currentEntry(s)){r=e.rateSession(e.reveal(s),logs,'hard',at++);s=r.session;logs=r.events;}
 assert.equal(logs.length,40);assert.equal(s.queue.length,40);assert.equal(e.sessionSummary(s).uniqueRated,20);
 assert.equal(e.sessionSummary(s).retries,20);assert.equal(e.sessionSummary(s).initialRatings.again,1);
 assert.equal(e.cardHistory(logs,first).length,2);
});
test('skip is not scored; free-cycle tracks only actually rated cards',()=>{
 let s=plan({size:2,mode:'free'}),first=s.initialIds[0];s=e.skipSession(s);
 const r=e.rateSession(e.reveal(s),[],'good',t);
 const sum=e.sessionSummary(r.session);assert.equal(sum.skipped,1);assert.equal(sum.uniqueRated,1);assert(!sum.cycleSeen.includes(first));
 assert.equal(r.events.length,1);
});
test('resume and interruption dedup; history merge is deterministic and detects conflict',()=>{
 let s=e.reveal(plan({size:2}));const r=e.rateSession(s,[],'again',t);
 const resumed=e.decodeState(e.encodeState({session:r.session,events:r.events}));
 assert.deepEqual(resumed.session,r.session);
 assert.deepEqual(resumed.events,r.events);
 const repeat=e.rateSession(s,r.events,'good',t+10);
 assert.deepEqual(repeat.events,r.events);assert.equal(repeat.event.rating,'again');
 const second=ev('good',t+DAY,r.event.cardId);
 assert.deepEqual(e.mergeEvents([second],r.events,r.events),e.mergeEvents(r.events,[second]));
 assert.throws(()=>e.mergeEvents(r.events,[{...r.event,rating:'easy'}]));
 assert.throws(()=>e.decodeState('{"version":2}'));
 assert.throws(()=>e.decodeState(JSON.stringify({...resumed,session:{...r.session,index:20}})));
 assert.throws(()=>e.decodeState(JSON.stringify({...resumed,session:{...r.session,queue:[r.session.queue[0],r.session.queue[0]]}})));
});
test('stats count unique words vs attempts, timezone day boundary and source filter',()=>{
 const now=Date.UTC(2026,11,21,16,15); // 00:15 next day locally
 const prev=now-30*MIN;const same=now-10*MIN;
 const logs=[ev('again',prev,id),ev('hard',same,id),ev('good',now,id)];
 const a=e.stats(catalog,logs,{},now,'Asia/Taipei');
 assert.equal(a.total,1326);assert.equal(a.new,1325);assert.equal(a.seen,1);assert.equal(a.todayCards,1);assert.equal(a.todayAttempts,2);assert.equal(a.todayRatings.hard,1);
 assert.equal(e.stats(catalog,logs,{},now,'UTC').todayAttempts,3);
 assert.equal(e.stats(catalog,logs,{layers:['textbook_names']},now).todayAttempts,0);
});
test('missing cards handled, corrupt and conflicting event data rejected',()=>{
 const s=plan({size:1});assert.equal(e.cardFace([],s).missing,true);
 assert.throws(()=>e.mergeEvents([ev('unknown')]));
 assert.throws(()=>e.mergeEvents([ev('again',-1)]));
 assert.throws(()=>e.schedule(e.schedule(null,ev('good',t)),ev('hard',t-1)));
});
