// Deutsch Lernen — original, dependency-free vocabulary engine.
// Stage 3: no DOM, no I/O, no account access. Save returned state atomically in stage 4.
export const VERSION = 1;
export const DEFAULT_BATCH = 20;
export const RATINGS = Object.freeze(['again','hard','good','easy']);
export const MODES = Object.freeze(['daily','new','review','weak','free']);
export const DIRECTIONS = Object.freeze(['de-zh','zh-de','mixed']);
export const DAY = 86400000;
const MINUTE=60000;
export const INTERVAL_DAYS=Object.freeze([0,1,3,7,14,30,60]);
export const UNITS = Object.freeze([...Array.from({length:6},(_,i)=>'V'+(i+1)),...Array.from({length:10},(_,i)=>'L'+(i+1))]);
export const LAYERS = Object.freeze(['textbook','textbook_names','textbook_context','class_notes','external','custom']);
const validTime=(v)=>{if(!Number.isSafeInteger(v)||v<0||v>8.64e15-DAY*60)throw new TypeError('Invalid timestamp');return v};
const arr=(v)=>Array.isArray(v)?v:[];
const safeCount=(x)=>Number.isInteger(x)&&x>=0?x:0;
const unique=(v)=>[...new Set(v)];
const copy=(o)=>JSON.parse(JSON.stringify(o));
const plain=(v)=>typeof v==='string'&&v.trim().length>0;
const norm=(v)=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de-DE');
function assert(condition,message){if(!condition)throw new Error(message)}
export function seedRandom(seed){
 let n=2166136261;
 for(const c of String(seed)){n^=c.codePointAt(0);n=Math.imul(n,16777619)}
 return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^(n>>>15),1|n);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
}
function shuffled(xs,rng){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function uid(){return globalThis.crypto?.randomUUID?.()??('s-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2))}
function cardList(catalog){return Array.isArray(catalog)?catalog:arr(catalog?.cards)}
export function normalizeFilters(input={}){
 const units=input.units==null||input.units==='all'?null:unique(arr(input.units).flatMap(u=>u==='Vorkurs'?UNITS.filter(x=>x.startsWith('V')):[u]));
 const categories=input.categories==null||input.categories==='all'?null:unique(arr(input.categories));
 const layers=input.layers==null?['textbook']:input.layers==='all'?[...LAYERS]:unique(arr(input.layers));
 return {units,categories,layers,query:typeof input.query==='string'?input.query.trim():''};
}
export function cycleKey(filters={}){
 const f=normalizeFilters(filters);return JSON.stringify({units:f.units===null?null:[...f.units].sort(),categories:f.categories===null?null:[...f.categories].sort(),layers:[...f.layers].sort(),query:norm(f.query)});
}
export function filterCards(catalog,filters={}){
 const f=normalizeFilters(filters);const seen=new Set();const q=norm(f.query);
 return cardList(catalog).filter(c=>{
  if(!c||!plain(c.id)||seen.has(c.id))return false;seen.add(c.id);
  if(!f.layers.includes(c.sourceLayer))return false;
  if(f.units!==null&&!arr(c.units).some(u=>f.units.includes(u)))return false;
  if(f.categories!==null&&!arr(c.categories).some(t=>f.categories.includes(t)))return false;
  if(q&&!norm([c.display,c.lemma,c.zh,...arr(c.aliases)].join(' ')).includes(q))return false;
  return true;
 });
}
// User-provided words only. No automatic external vocabulary or AI-generated translations.
export function addCustomCards(catalog,entries,{idFactory=uid}={}){
 const original=cardList(catalog);const output=[...original];const accepted=[],duplicates=[],invalid=[];
 const key=c=>[norm(c.display??c.lemma),norm(c.zh),c.pos].join('\u0000');
 const keys=new Set(output.map(key)), ids=new Set(output.map(c=>c.id));
 for (const [index,e] of arr(entries).entries()){
  if(!e||!plain(e.de)||!plain(e.zh)){invalid.push({index,reason:'德语和中文不能为空'});continue}
  if(e.de.length>280||e.zh.length>500){invalid.push({index,reason:'词条或释义过长'});continue}
  const sourceLayer=e.sourceLayer??'custom';
  if(!['custom','external','class_notes','textbook_context'].includes(sourceLayer)){invalid.push({index,reason:'不可通过导入冒充正式课本词表'});continue}
  const pos=e.pos??'fixed_phrase';
  const allowed=['noun','verb','adjective','adverb','preposition','pronoun','determiner','conjunction','numeral','particle','interjection','sentence','verb_phrase','noun_phrase','fixed_phrase','proper_name'];
  if(!allowed.includes(pos)){invalid.push({index,reason:'未知词性'});continue}
  const gender=pos==='noun'?unique(arr(e.gender).filter(g=>['m','f','n'].includes(g))):[];
  const categories=unique([pos,...gender.map(g=>'noun_'+g),...(pos==='noun'&&e.pluralOnly===true?['noun_plural']:[]),...(pos==='verb'&&e.separable===true?['separable_verb']:[])]);
  const units=unique(arr(e.units));
  if(units.some(u=>!UNITS.includes(u))){invalid.push({index,reason:'单元不在已收录的范围'});continue}
  const de=e.de.trim(),zh=e.zh.trim();
  const c={id:'user-vocab-'+idFactory(),lemma:de,display:de,zh,pos,posZh:e.posZh??pos,categories,gender,units,sourceLayer,defaultEnabled:false,aliases:[],plural:arr(e.plural).filter(plain),article:e.article??null,grammarNotes:e.notes??'',senses:[{unit:units[0]??null,zh,raw:de,sourceId:'user-provided',photo:null,page:null,section:'用户添加',sourceNote:''}],meanings:[zh]};
  if(keys.has(key(c))){duplicates.push({index,display:de});continue}
  assert(plain(c.id)&&!ids.has(c.id),'Custom ID collision');
  ids.add(c.id);keys.add(key(c));output.push(c);accepted.push(c);
 }
 return {cards:output,accepted,duplicates,invalid};
}
export function emptyProgress(cardId){return {cardId,stage:0,seen:0,again:0,hard:0,good:0,easy:0,lapses:0,firstAt:null,lastAt:null,dueAt:null,lastRating:null};}
function verifyEvent(e){
 assert(e&&plain(e.id)&&plain(e.cardId)&&RATINGS.includes(e.rating),'Invalid rating event');
 validTime(e.at);
 return {id:e.id,cardId:e.cardId,rating:e.rating,at:e.at,sessionId:e.sessionId??null,attempt:e.attempt??1,direction:e.direction??null};
}
export function mergeEvents(...eventLists){
 const seen=new Map();
 for(const list of eventLists)for(const raw of arr(list)){
  const e=verifyEvent(raw),old=seen.get(e.id);
  if(old){assert(JSON.stringify(old)===JSON.stringify(e),'Conflicting review event: '+e.id);}
  else seen.set(e.id,e);
 }
 return [...seen.values()].sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));
}
// Ratings are subjective recall judgments, not an automatic translation correctness score.
export function schedule(previous,event){
 const e=verifyEvent(event);
 const prior=previous??emptyProgress(e.cardId);
 assert(prior.cardId===e.cardId,'Progress belongs to a different card');
 assert(prior.lastAt==null||e.at>=prior.lastAt,'Replay events chronologically');
 const p={...prior,seen:safeCount(prior.seen)+1,firstAt:prior.firstAt??e.at,lastAt:e.at,lastRating:e.rating};
 p[e.rating]=safeCount(prior[e.rating])+1;
 let stage=prior.stage||0, due=prior.dueAt;
 const early=prior.seen>0&&due!==null&&e.at<due;
 const recovering=prior.lastRating==='again'||prior.lastRating==='hard';
 if(e.rating==='again'){
  p.lapses=safeCount(prior.lapses)+1;
  stage=0;due=e.at+10*MINUTE;
 }else if(e.rating==='hard'){
  stage=Math.max(0,stage-1);due=e.at+30*MINUTE;
 }else if(early&&!recovering){
  // Repeating an already-known card before its scheduled time does not inflate the interval.
 }else{
  // A recovery answer may advance one step (never skip ahead while relearning).
  stage=Math.min(INTERVAL_DAYS.length-1,stage+(e.rating==='easy'&&!recovering?2:1));
  due=e.at+INTERVAL_DAYS[stage]*DAY;
 }
 p.stage=stage;p.dueAt=due;
 return p;
}
export function replayProgress(events=[]){
 const map=Object.create(null);
 for(const e of mergeEvents(events))map[e.cardId]=schedule(map[e.cardId],e);
 return map;
}
export function progressFor(progress,cardId){return progress?.[cardId]??emptyProgress(cardId);}
export function isDue(p,now=Date.now()){return p.seen>0&&p.dueAt!==null&&p.dueAt<=now;}
export function isWeak(p){return p.seen>0&&(p.stage<=1||p.lastRating==='again'||p.lastRating==='hard');}
export function familiarity(p){
 if(!p.seen)return 'new';
 if(p.lastRating==='again'||p.lastRating==='hard')return 'unfamiliar';
 if(p.stage>=4)return 'mastered';
 return p.stage>=2?'familiar':'learning';
}
const dayKey=(zone)=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format;
export function stats(catalog,events=[],filters={},now=Date.now(),timeZone='Asia/Taipei'){
 validTime(now);const cards=filterCards(catalog,filters);const ids=new Set(cards.map(c=>c.id));
 const logs=mergeEvents(events); const progress=replayProgress(logs);
 const day=dayKey(timeZone),today=day(now);const todayEvents=logs.filter(e=>ids.has(e.cardId)&&e.at<=now&&day(e.at)===today);
 const out={total:cards.length,new:0,seen:0,due:0,weak:0,mastered:0,learning:0,familiar:0,unfamiliar:0,todayCards:new Set(todayEvents.map(e=>e.cardId)).size,todayAttempts:todayEvents.length,todayRatings:Object.fromEntries(RATINGS.map(r=>[r,todayEvents.filter(e=>e.rating===r).length])),nextDueAt:null};
 for(const c of cards){const p=progressFor(progress,c.id);out[familiarity(p)]++;
  if(p.seen){out.seen++;if(isDue(p,now))out.due++;if(isWeak(p))out.weak++;if(p.dueAt>now&&(out.nextDueAt==null||p.dueAt<out.nextDueAt))out.nextDueAt=p.dueAt;}
 }
 return out;
}
function byDue(items,progress,rng){
 return shuffled(items,rng).sort((a,b)=>progress[a.id].dueAt-progress[b.id].dueAt);
}
export function planSession(catalog,events=[],options={}){
 const {mode='daily',direction='de-zh',now=Date.now(),seed=uid(),sessionId=uid(),cycleSeen=[]}=options;
 validTime(now);assert(MODES.includes(mode),'Invalid mode');assert(DIRECTIONS.includes(direction),'Invalid direction');
 assert(plain(sessionId),'Invalid session ID');const size=options.size??DEFAULT_BATCH;
 assert(Number.isInteger(size)&&size>=1&&size<=100,'Batch size must be 1–100');
 const filters=normalizeFilters(options.filters),pool=filterCards(catalog,filters),progress=replayProgress(events),rng=seedRandom(seed);
 const p=c=>progressFor(progress,c.id);
 const due=byDue(pool.filter(c=>isDue(p(c),now)),progress,rng);const fresh=shuffled(pool.filter(c=>!p(c).seen),rng);
 let eligible;
 if(mode==='daily')eligible=[...due,...fresh];
 else if(mode==='new')eligible=fresh;
 else if(mode==='review')eligible=due;
 else if(mode==='weak')eligible=shuffled(pool.filter(c=>isWeak(p(c))),rng);
 else {const seen=new Set(arr(cycleSeen));eligible=shuffled(pool.filter(c=>!seen.has(c.id)),rng);}
 const selected=eligible.slice(0,size);
 const queue=selected.map((c,i)=>({cardId:c.id,attempt:1,key:sessionId+':'+i+':1',direction:direction==='mixed'?(rng()<.5?'de-zh':'zh-de'):direction}));
 return {version:VERSION,id:sessionId,mode,direction,filters,seed:String(seed),createdAt:now,size,initialIds:selected.map(c=>c.id),queue,index:0,revealed:false,results:[],cycleSeen:unique(arr(cycleSeen)),poolSize:pool.length,eligibleCount:eligible.length,emptyReason:queue.length?null:pool.length===0?'no_matching_cards':mode==='free'?'cycle_exhausted':'no_eligible_cards'};
}
export function currentEntry(session){return session.queue[session.index]??null;}
export function cardFace(catalog,session){
 const item=currentEntry(session);if(!item)return null;
 const c=cardList(catalog).find(x=>x.id===item.cardId);
 if(!c)return {missing:true,cardId:item.cardId};
 const front=item.direction==='de-zh'?c.display:c.zh;
 const back=item.direction==='de-zh'?c.zh:c.display;
 // No answer in the returned front face before reveal.
 return {cardId:c.id,direction:item.direction,front,category:c.posZh??c.pos,revealed:session.revealed,
  ...(session.revealed?{back,details:{de:c.display,zh:c.zh,article:c.article??null,plural:arr(c.plural),pluralStatus:c.pluralStatus??null,verbForms:c.verbForms??null,cases:arr(c.cases),government:c.government??null,grammarNotes:c.grammarNotes??'',example:c.example??null,units:arr(c.units),sourceLayer:c.sourceLayer}}:{})};
}
export function reveal(session){assert(currentEntry(session),'Round finished');return {...session,revealed:true};}
function commit(session,rawEvents,rating,at){
 const current=currentEntry(session);assert(current,'Round finished');
 assert(session.revealed,'Reveal answer before rating');
 assert(RATINGS.includes(rating),'Invalid rating');validTime(at);
 const existing=mergeEvents(rawEvents),old=existing.find(e=>e.id===current.key);
 // Recover from an interrupted save: same event ID is only counted once, using the recorded grade.
 const e=old??verifyEvent({id:current.key,cardId:current.cardId,rating,at,sessionId:session.id,attempt:current.attempt,direction:current.direction});
 assert(e.cardId===current.cardId&&e.sessionId===session.id&&e.attempt===current.attempt,'Event does not belong to this round');
 const events=mergeEvents(existing,[e]),queue=[...session.queue];let requeued=false;
 if((e.rating==='again'||e.rating==='hard')&&current.attempt===1){
  // At least 3 intervening exposures when enough remain; otherwise append.
  const next=Math.min(queue.length,session.index+4);
  const retry={...current,attempt:2,key:current.key.replace(/:1$/,':2')};
  if(!queue.some(x=>x.key===retry.key)){queue.splice(next,0,retry);requeued=true;}
 }
 const results=[...session.results,{cardId:e.cardId,eventId:e.id,rating:e.rating,attempt:e.attempt,at:e.at,requeued}];
 const next={...session,queue,index:session.index+1,revealed:false,results};
 return {session:next,events,event:e,progress:progressFor(replayProgress(events),e.cardId)};
}
export function rateSession(session,events,rating,at=Date.now()){return commit(session,events,rating,at);}
export function skipSession(session){
 const x=currentEntry(session);assert(x,'Round finished');
 return {...session,index:session.index+1,revealed:false,results:[...session.results,{cardId:x.cardId,attempt:x.attempt,rating:null,skipped:true}]};
}
export function sessionSummary(session){
 const scored=session.results.filter(r=>r.rating),first=scored.filter(r=>r.attempt===1);
 const uniqueScored=unique(scored.map(r=>r.cardId));
 const last=new Map();for(const r of scored)last.set(r.cardId,r.rating);
 const cycleSeen=unique([...arr(session.cycleSeen),...uniqueScored]);
 return {finished:session.index>=session.queue.length,planned:session.initialIds.length,uniqueRated:uniqueScored.length,attempts:scored.length,retries:scored.filter(r=>r.attempt===2).length,skipped:session.results.filter(r=>r.skipped).length,initialRatings:Object.fromEntries(RATINGS.map(x=>[x,first.filter(r=>r.rating===x).length])),finalRatings:Object.fromEntries(RATINGS.map(x=>[x,[...last.values()].filter(r=>r===x).length])),cycleSeen,remainingExposures:Math.max(0,session.queue.length-session.index)};
}
export function cardHistory(events,cardId){return mergeEvents(events).filter(x=>x.cardId===cardId);}
export function encodeState({events=[],session=null,customCards=[],cycleSeen=[]}={}){
 return JSON.stringify({version:VERSION,events:mergeEvents(events),session:session?copy(session):null,customCards:copy(customCards),cycleSeen:unique(arr(cycleSeen))});
}
export function decodeState(raw){
 const parsed=JSON.parse(raw);assert(parsed.version===VERSION,'Unsupported state version');
 const {events,session,customCards,cycleSeen}=parsed;
 assert(Array.isArray(events)&&Array.isArray(customCards)&&Array.isArray(cycleSeen),'Invalid state');
 assert(cycleSeen.every(plain),'Invalid cycle history');
 if(session){
  assert(session.version===VERSION&&plain(session.id)&&MODES.includes(session.mode)&&DIRECTIONS.includes(session.direction)&&Array.isArray(session.queue)&&Array.isArray(session.results)&&Array.isArray(session.initialIds)&&Number.isInteger(session.index)&&session.index>=0&&session.index<=session.queue.length&&typeof session.revealed==='boolean','Invalid round snapshot');
  assert(session.initialIds.every(plain)&&new Set(session.initialIds).size===session.initialIds.length&&session.initialIds.length<=100&&session.queue.length<=2*session.initialIds.length,'Invalid initial cards');
  const keys=new Set();const pairs=new Set();
  for(const q of session.queue){
   assert(q&&session.initialIds.includes(q.cardId)&&[1,2].includes(q.attempt)&&plain(q.key)&&q.key.startsWith(session.id+':')&&!keys.has(q.key)&&['de-zh','zh-de'].includes(q.direction),'Invalid queue item');
   const pair=JSON.stringify([q.cardId,q.attempt]);assert(!pairs.has(pair),'Duplicate attempt');keys.add(q.key);pairs.add(pair);
  }
  assert(session.results.length===session.index&&session.results.every((r,i)=>r.cardId===session.queue[i].cardId&&r.attempt===session.queue[i].attempt&&(r.skipped===true&&r.rating===null||RATINGS.includes(r.rating)&&r.eventId===session.queue[i].key)),'Invalid round history');
  assert(session.initialIds.every(id=>pairs.has(JSON.stringify([id,1]))),'Missing first attempt');
 }
 assert(customCards.every(c=>c&&plain(c.id)&&plain(c.display)&&plain(c.zh)&&['custom','external','class_notes','textbook_context'].includes(c.sourceLayer)),'Invalid extra cards');
 return {version:VERSION,events:mergeEvents(events),session:session??null,customCards,cycleSeen:unique(cycleSeen)};
}
