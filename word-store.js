// All durable changes are immutable events. A saved start contains the exact draw,
// so a second device can resume a shuffled round without rerolling its cards.
import * as engine from './vocab-engine.js?v=16';
const DB='deutsch-vocabulary-v1';
let ready;
function openDb(){
 if(!ready)ready=new Promise((resolve,reject)=>{
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('events',{keyPath:['owner','event_id']});
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>resolve(req.result);
 });
 return ready;
}
const range=owner=>IDBKeyRange.bound([owner,''],[owner,'\uffff']);
async function transaction(write,body){
 const db=await openDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('events',write?'readwrite':'readonly');
  tx.onabort=()=>reject(tx.error||Error('storage'));
  const result=body(tx.objectStore('events'));
  tx.oncomplete=()=>resolve(result?.result);
 });
}
export const readRows=owner=>transaction(false,s=>s.getAll(range(owner)));
export const saveLocal=(owner,row)=>transaction(true,s=>s.add({...row,owner,pending:true}));
export function takeGuest(owner){
 if(owner==='guest')return;
 return transaction(true,s=>{
  const read=s.getAll(range('guest'));
  read.onsuccess=()=>{for(const row of read.result){
   const q=s.get([owner,row.event_id]);
   q.onsuccess=()=>{if(!q.result)s.put({...row,owner,pending:true});s.delete(['guest',row.event_id]);};
  }};
 });
}
const remoteFields='event_id,kind,occurred_at,payload,inserted_at';
const checkpoints=new Map();
export async function reconcile(owner,request,full=false){
 const local=await readRows(owner);
 const pending=local.filter(r=>r.pending);
 for(let i=0;i<pending.length;i+=80)await request(owner,null,pending.slice(i,i+80));
 // Request an overlapping range from server time. Only clear pending flags on readback.
 const since=full?null:checkpoints.get(owner);
 const received=new Map();let maxTime=since||0;
 async function pull(extra){
  let cursor='';
  for(;;){
   const q={select:remoteFields,order:'event_id.asc',limit:500,...extra};
   if(cursor)q.event_id='gt.'+cursor;
   const page=await request(owner,q);
   if(!Array.isArray(page))throw Error('Invalid response');
   for(const r of page){received.set(r.event_id,r);maxTime=Math.max(maxTime,Date.parse(r.inserted_at)||0);}
   if(page.length===0)return;
   const next=page.at(-1).event_id;if(!next||cursor===next)throw Error('Pagination');cursor=next;
  }
 }
 await pull(since?{inserted_at:'gte.'+new Date(since-60000).toISOString()}:{});
 if(since&&pending.some(r=>!received.has(r.event_id)))await pull({});
 if(pending.some(r=>!received.has(r.event_id)))throw Error('Missing upload');
 if(received.size)await transaction(true,s=>{for(const r of received.values())s.put({...r,owner,pending:false})});
 if(maxTime)checkpoints.set(owner,maxTime);
 return readRows(owner);
}
export const make=(kind,payload,event_id=crypto.randomUUID(),occurred_at=Date.now())=>({kind,payload,event_id,occurred_at});
export const eventOrder=(a,b)=>a.occurred_at-b.occurred_at||a.event_id.localeCompare(b.event_id);
export function buildIndex(rows){
 const stars=new Set(),archived=new Set(),extras=[],logs=[],starts=[],actions=new Map(),closed=new Set();
 const active=(set,id,value)=>value?set.add(id):set.delete(id);
 for(const row of [...rows].sort(eventOrder)){
  const {kind,payload:p,event_id:id,occurred_at:at}=row;
  if(!p||typeof p!=='object')continue;
  switch(kind){
   case 'custom':
    if(p.id==='user-vocab-'+id&&typeof p.display==='string'&&typeof p.zh==='string'&&['custom','external','class_notes'].includes(p.sourceLayer)&&Array.isArray(p.categories)&&Array.isArray(p.units))extras.push(p);
    break;
   case 'star':active(stars,p.cardId,p.on);break;
   case 'archive':active(archived,p.cardId,p.on);break;
   case 'close':closed.add(p.sessionId);break;
   case 'start':
    if(Array.isArray(p.draw)&&p.draw.length<=100&&p.draw.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&['de-zh','zh-de'].includes(x[1]))&&engine.MODES.includes(p.mode)&&p.filters)starts.push(row);
    break;
   case 'rating':
    if(!engine.RATINGS.includes(p.rating)||typeof p.cardId!=='string'||!p.cardId)break;
    logs.push({id,at,cardId:p.cardId,sessionId:p.sessionId,direction:p.direction,attempt:p.attempt,rating:p.rating});
    actions.set(id,row);break;
   case 'skip':actions.set(id,row);break;
  }
 }
 const progress=engine.replayProgress(logs);
 return {stars,archived,extras,logs,starts,actions,closed,progress};
}
export function startRow(plan,cycleId,starOnly){
 return make('start',{mode:plan.mode,direction:plan.direction,size:plan.size,filters:plan.filters,
  poolSize:plan.poolSize,starOnly,cycleId,draw:plan.queue.map(q=>[q.cardId,q.direction])},plan.id,plan.createdAt);
}
export function replayRound(index,row){
 if(!row||index.closed.has(row.event_id))return null;
 const {event_id:id,occurred_at:createdAt,payload:p}=row;
 const queue=p.draw.map(([cardId,direction],i)=>({cardId,direction,key:id+':'+i+':1',attempt:1}));
 let s={version:1,id,mode:p.mode,direction:p.direction,filters:p.filters,createdAt,size:p.size,initialIds:queue.map(q=>q.cardId),queue,index:0,revealed:false,results:[],cycleSeen:[],poolSize:p.poolSize};
 while(engine.currentEntry(s)){
  const q=engine.currentEntry(s),r=index.actions.get(q.key);
  if(!r||r.payload.cardId!==q.cardId)break;
  s=r.kind==='skip'?engine.skipSession(s):engine.rateSession(engine.reveal(s),[],r.payload.rating,r.occurred_at).session;
 }
 return s;
}
export function cycleFor(index,filters,starOnly){
 const key=engine.cycleKey(filters);
 const relevant=index.starts.filter(({payload:p})=>p.mode==='free'&&p.starOnly===starOnly&&engine.cycleKey(p.filters)===key);
 const id=relevant.at(-1)?.payload.cycleId;
 const sessions=new Set(relevant.filter(r=>r.payload.cycleId===id).map(r=>r.event_id));
 return {id,seen:[...new Set(index.logs.filter(r=>sessions.has(r.sessionId)).map(r=>r.cardId))]};
}
