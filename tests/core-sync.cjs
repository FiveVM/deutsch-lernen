const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const path=require('node:path'),root=path.resolve(__dirname,'..');
const db=new Map();let network=true,loseResponse=false;
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const token=uid=>'access-'+uid,refresh=uid=>'refresh-'+uid;
const sessions=uid=>({access_token:token(uid),refresh_token:refresh(uid),expires_in:3600,user:{id:uid,email:'test@example.test'}});
let refreshes=0;
function json(data,status=200){return new Response(data===null?null:JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}})}
async function fakeFetch(url,opts){
 if(!network)throw Error('offline');
 const u=new URL(url),h=opts.headers;
 assert.equal(u.origin,'https://kiajcgawgsmfcinhdfne.supabase.co');
 assert(h.apikey.startsWith('sb_publishable_'));assert.notEqual(h.Authorization,'Bearer '+h.apikey);
 if(u.pathname==='/auth/v1/token'){
  const b=JSON.parse(opts.body);
  if(u.searchParams.get('grant_type')==='password')return json(b.password==='demo'?sessions(b.email==='test@example.test'?user:other):{error_code:'invalid_credentials'},b.password==='demo'?200:400);
  refreshes++;return json(sessions(b.refresh_token.slice(8)));
 }
 if(u.pathname==='/auth/v1/logout')return json(null,204);
 assert.equal(u.pathname,'/rest/v1/answer_records');
 const uid=h.Authorization?.slice('Bearer access-'.length);assert([user,other].includes(uid));
 if(opts.method==='POST'){
  assert.equal(opts.headers.Prefer,'resolution=ignore-duplicates,return=minimal');
  for(const r of JSON.parse(opts.body)){
   assert.equal(r.user_id,uid);assert(r.id);assert('duration_seconds' in r);
   assert(/^(Lektion 8|V|L(?:[1-9]|10))$/.test(r.lesson));
   if(r.question_id.startsWith('dl3-'))assert(r.selected_answer.startsWith('DL3:'));
   else assert.equal(r.lesson,'Lektion 8');
   if(r.is_correct===null)assert.equal(r.correct_answer,'自评题（不计正确率）');
   if(!db.has(r.id))db.set(r.id,r);
  }
  if(loseResponse){loseResponse=false;throw Error('connection lost after successful insert');}
  return json(null,204);
 }
 assert.equal(u.searchParams.get('user_id'),'eq.'+uid);
 assert.equal(u.searchParams.get('lesson'),'in.("Lektion 8","V","L1","L2","L3","L4","L5","L6","L7","L8","L9","L10")');
 const cursor=u.searchParams.get('id')?.slice(3)||'';
 return json([...db.values()].filter(r=>r.user_id===uid&&r.id>cursor).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,500).map(r=>({...r,answered_at:r.answered_at.replace('Z','+00:00')})));
}
function app(store=new Map()){
 const els={},element=()=>({style:{},dataset:{},value:'',hidden:false,children:[],innerHTML:'',textContent:'',classList:{toggle(){},add(){},remove(){}},
 setAttribute(){},removeAttribute(k){this[k]=false},addEventListener(){},querySelectorAll(){return[]},querySelector(){return null},
 insertAdjacentHTML(_,html){this.innerHTML+=html},showModal(){this.open=true},close(){this.open=false},append(...x){this.children.push(...x)},
 appendChild(x){this.children.push(x)},replaceChildren(){this.children=[];this.innerHTML='';},remove(){},lastElementChild:{},click(){this.onclick?.()},scrollIntoView(){}});
 const el=id=>els[id]??=element();
 const storage={get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const ctx=vm.createContext({navigator:{onLine:true},document:{hidden:false,getElementById:el,querySelectorAll(){return[]},createElement:element,body:element()},
 window:{scrollTo(){},addEventListener(k,f){this[k]=f}},localStorage:storage,crypto:{randomUUID},fetch:fakeFetch,URL,URLSearchParams,AbortSignal,Blob,Date,
 setTimeout(){return 1},clearTimeout(){},setInterval(){},location:{reload(){}}});
 for(const file of ['course.js','legacy.js','legacy-diagram.js','app.js','sync.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
 return {run:expr=>vm.runInContext(expr,ctx),store,el};
}
const login=async(a,email='test@example.test',merge=true,password='demo')=>{a.el('loginEmail').value=email;a.el('loginPassword').value=password;a.el('mergeGuest').checked=merge;await a.run("$('syncLoginForm').onsubmit({preventDefault(){}})")};
const sync=a=>a.run("$('syncNow').onclick()");
const submitDirect=(a,id,choice)=>{const str=JSON.stringify(choice);return a.run("window.deutschSync.onSubmit(qById("+JSON.stringify(id)+"),"+str+")")};
(async()=>{
 const store=new Map([['deutsch-lektion8-app-v3',JSON.stringify({answers:{q1:0}})]]);
 let a=app(store);
 assert.equal(a.run('NEW.length'),473);assert.equal(a.run('OLD.length'),333);assert.equal(a.run('QUESTIONS.length'),806);
 assert.equal(a.run('new Set(QUESTIONS.map(q=>q.id)).size'),806);assert.equal(a.run('state.answers.q1'),0);
 assert.equal(a.run('counts(NEW).done'),0);assert(a.el('sectionGrid').innerHTML.includes('历史题库'));
 // Validate grading and round-trip for every new question type.
 const audited=JSON.parse(a.run(`JSON.stringify(NEW.map(q=>{
   const answer=isChoice(q)?q.correctOptionId:q.type==='diagram_place'?q.correctZoneId:q.type==='clock_set'?q.acceptedMinuteOfDay:q.type==='sentence_order'?q.acceptedOrders[0]:q.type==='short_fill'?q.acceptedAnswers[0]:'参考译文测试';
   return {id:q.id,valid:validAnswer(q,answer),graded:grade(q,answer),roundtrip:JSON.stringify(decodeAnswer({question_id:q.id,lesson:lessonFor(q),selected_answer:encodeAnswer(q,answer)}))===JSON.stringify(answer),privateFields:('sourceIds'in q)||('errorIds'in q)};
 }))`));
 assert(audited.every(r=>r.valid&&r.roundtrip&&!r.privateFields&&(r.graded===true||r.graded===null)));
 assert.equal(audited.filter(r=>r.graded===null).length,12);
 // Old options, index, answer/translation unchanged byte-for-byte logically.
 assert.equal(a.run('OLD.every(q=>validAnswer(q,q.answer)&&grade(q,q.answer)===true)'),true);
 // No reveal of CN content in button HTML.
 assert(!a.run("maskMarkup('译文验证',false)").includes('译文验证'));assert(a.run("maskMarkup('译文验证',true)").includes('译文验证'));
 a.run("startQuiz([qById('dl3-L01-G1-01-001'),qById('dl3-L01-G1-01-002')],'测试')");
 assert(a.el('questionCn').innerHTML.includes('点击查看')); assert(!a.el('questionCn').innerHTML.includes('窗户'));
 a.run("revealed=true;renderQuiz()");assert(a.el('questionCn').innerHTML.includes('窗户'));
 a.run("changeDraft(currentQ(),currentQ().correctOptionId);$('submitAnswer').onclick()");
 assert(a.el('feedback').innerHTML.includes('回答正确'));assert(a.el('questionCn').innerHTML.includes('窗户'));
 a.run("$('nextQuestion').onclick()");assert(!a.el('questionCn').innerHTML.includes('朋友们'));assert.equal(a.run('currentQ().id'),'dl3-L01-G1-01-002');
 assert(!a.el('diagramHost').innerHTML.includes('spatial'));
 // Test durable sync, including legacy and self-review; no real user/database touched.
 assert(submitDirect(a,'q2',2));assert(submitDirect(a,'dl3-L03-G3-01-003','Ich fahre morgen nach Köln.'));
 assert.equal(db.size,0);await login(a);await sync(a);assert.equal(db.size,4);
 assert.equal([...db.values()].filter(r=>r.is_correct===null).length,1);
 assert.equal(a.run('state.answers.q1'),0);assert.equal(a.run("state.answers['dl3-L03-G3-01-003']"),'Ich fahre morgen nach Köln.');
 assert.equal(a.el('loginPassword').value,'');assert(!store.has('deutsch-lektion8-app-v3'));
 assert.equal([...store.keys()].filter(k=>k.includes(':pending:')).length,0);
 network=false;assert(submitDirect(a,'q1',1));await sync(a);assert.equal(db.size,4);
 a=app(store);assert.equal(a.run('state.answers.q1'),1);
 network=true;loseResponse=true;await sync(a);assert.equal(db.size,5);assert.equal([...store.keys()].filter(k=>k.includes(':pending:')).length,1);
 await sync(a);assert.equal(db.size,5);assert.equal([...store.keys()].filter(k=>k.includes(':pending:')).length,0);
 const b=app();await login(b);await sync(b);assert.equal(b.run('state.answers.q1'),1);assert.equal(b.run("state.answers['dl3-L03-G3-01-003']"),'Ich fahre morgen nach Köln.');
 assert.equal(b.el('historyTotal').textContent,'5');assert.equal(b.el('historyRate').textContent,'75%');
 await b.run("$('syncLogout').onclick()");assert.equal(b.run('state.answers.q1'),undefined);await login(b,'other@example.test',false);await sync(b);assert.equal(b.el('historyTotal').textContent,'0');
 const saved=JSON.parse(store.get('deutsch-sync-v1:session'));saved.expires=0;store.set('deutsch-sync-v1:session',JSON.stringify(saved));await sync(a);assert.equal(refreshes,1);assert.equal(db.size,5);
 // Review output is generated only on submission and has per-option explanation.
 assert.equal(a.run("qById('dl3-L09-G1-02-004').visual.zones.length"),4);
 assert(a.run("spatialSvg(qById('dl3-L09-G1-02-004'),null,false,true)").includes('spatial-actor'));
 assert(!a.run("spatialSvg(qById('dl3-L09-G1-02-004'),null,false,true)").includes('zone ok'));
 assert(a.run("spatialSvg(qById('dl3-L09-G1-02-004'),'z1',true,false)").includes('zone ok'));
 assert(a.run("clockSvg(6,45)").includes('rotate(202.5 50 50)'));
 // Backup legacy import and modern state, duplicate prevention.
 const c=app();const backup=a.run('JSON.stringify(makeBackup())');const imported=c.run('JSON.stringify(mergeBackup(JSON.parse('+JSON.stringify(backup)+')))');assert.equal(JSON.parse(imported).added,4);
 assert.equal(JSON.parse(c.run('JSON.stringify(mergeBackup(JSON.parse('+JSON.stringify(backup)+')))')).added,0);
 const wrong=app();await login(wrong,'test@example.test',true,'wrong');assert(!wrong.store.has('deutsch-sync-v1:session'));
 console.log('PASS: 806 IDs preserved; all 473 grading/encoding paths; translation hide/reveal/next; 333 legacy answer indexes; private fields absent; diagram and clock rendering; offline queue, dedup, account isolation, cross-device restore, null self-review, backups, login refresh.');
})().catch(e=>{console.error(e);process.exit(1)});
