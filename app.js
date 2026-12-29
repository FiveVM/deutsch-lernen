'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LEGACY_STORAGE_KEY='deutsch-lektion8-app-v3';
let STORAGE_KEY=LEGACY_STORAGE_KEY;
const unitNames={V:'Vorkurs',L1:'Lektion 1',L2:'Lektion 2',L3:'Lektion 3',L4:'Lektion 4',L5:'Lektion 5',L6:'Lektion 6',L7:'Lektion 7',L8:'Lektion 8',L9:'Lektion 9',L10:'Lektion 10',archive:'历史题库'};
const sectionTitles={
 V:{'1–2':'问候与自我介绍','3':'姓名与来源','4':'数字与听力','5–6':'年龄与基本表达'},
 L1:{G1:'人称代词',G2:'动词变位',G3:'命令式',G4:'冠词与名词复数',W1:'拼写与大小写'},
 L2:{G1:'不规则动词',G2:'物主词与主语提问',G3:'第四格与宾语提问',G4:'动词配价',W1:'交际表达'},
 L3:{G1:'动词变位',G2:'零冠词',G3:'方向与来源',G4:'地点与持续时长',W1:'时间表达',W2:'星期与时段',W3:'月份与日期'},
 L4:{G1:'句型与语序',G2:'句子成分与补足语',G3:'句型与数量提问',W1:'词类与用法'},
 L5:{G1:'情态动词与句框',G2:'第四格与 für',G3:'指示代词',G4:'否定与回答',W1:'购物与数字',W2:'价格与数量'},
 L6:{G1:'情态动词',G2:'第四格人称代词',G3:'可分动词与句框',W1:'复合名词',W3:'用餐交际'},
 L7:{G1:'第三格人称代词',G2:'第三格动词',G3:'第三格冠词和词尾',G4:'mit 介词',G5:'双宾语语序',W1:'祝愿与交际'},
 L8:{G1:'自由说明语',G2:'支配第三格的介词',G3:'支配第四格的介词',G4:'句子成分与语序',W1:'不定式名词化',W3:'弱变化阳性名词'},
 L9:{G1:'双向介词与位置方向动词',G2:'情态动词综合',G3:'不定代词',T2:'课文与双向翻译',T3:'房屋规定与课文',W1:'居住与评价','W1–2/T':'居住、评价与固定搭配'},
 L10:{G1:'完成时构成、语序与用法',G2:'haben / sein 助动词',G3:'规则第二分词',G4:'可分动词第二分词',G5:'不可分动词与 -ieren',G6:'强变化与混合变化第二分词','Ü4':'课堂易错题'}
};
const defaultState=()=>({answers:{},answerTimes:{},retrying:{},currentSection:'vocab',currentIds:[],currentIndex:0,selected:null,lessonOpen:true,unitOpen:{}});
let state=defaultState();
try{const v=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(v?.answers)state={...state,...v};}catch{}
const knownUnits=window.DL_COURSE.units;
const NEW=window.DL_COURSE.questions.map(q=>({...q,sec:q.section,stem:q.prompt,sectionId:'u-'+q.unit+'-'+q.section,legacy:false}));
const OLD=window.DL_LEGACY.questions.map(q=>({...q,unit:'archive',legacy:true,type:'single_choice',sectionId:window.DL_LEGACY.sections.find(s=>s.name===q.sec)?.id||'archive-other',grading:'legacy_index'}));
const QUESTIONS=[...NEW,...OLD],qmap=new Map(QUESTIONS.map(q=>[q.id,q]));
const qById=id=>qmap.get(id);
const SECTIONS=[];
for(const q of NEW){if(!SECTIONS.some(s=>s.id===q.sectionId))SECTIONS.push({id:q.sectionId,unit:q.unit,code:q.section,name:sectionTitles[q.unit]?.[q.section]||({'T/课堂':'课文与课堂搭配','T/课文':'课文综合','T':'课文语境','W1–2':'词法与交际','W1–2/T':'词法与课文','W2–3':'实用表达','W3/T':'词法与课文','G1/课文':'语法与课文','课堂补充':'课堂补充'}[q.section]||q.section),legacy:false});}
for(const s of window.DL_LEGACY.sections)SECTIONS.push({...s,unit:'archive',legacy:true,code:''});
if(OLD.some(q=>q.sectionId==='archive-other'))SECTIONS.push({id:'archive-other',unit:'archive',name:'其他旧题',legacy:true});
const getSection=id=>SECTIONS.find(s=>s.id===id);
const secQuestions=id=>QUESTIONS.filter(q=>q.sectionId===id).sort((a,b)=>(a.difficulty||2)-(b.difficulty||2));
const unitQuestions=u=>QUESTIONS.filter(q=>q.unit===u);
const unitLabel=q=>unitNames[q.unit]||q.unit;
const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}catch{return false;}};
const isChoice=q=>q.legacy||Array.isArray(q.options);
const validAnswer=(q,a)=>{
 if(!q||a===undefined||a===null)return false;
 if(q.legacy)return Number.isInteger(a)&&!!q.opts[a];
 if(isChoice(q))return q.options.some(o=>o.id===a);
 if(q.type==='diagram_place')return q.visual.zones.some(z=>z.id===a);
 if(q.type==='clock_set')return Number.isInteger(a)&&a>=0&&a<1440&&(q.visual.period==='PM'?a>=720:a<720)&&a%q.visual.stepMinutes===0;
 if(q.type==='sentence_order')return Array.isArray(a)&&a.length===q.tiles.length&&new Set(a).size===a.length&&a.every(id=>q.tiles.some(t=>t.id===id));
 if(q.type==='short_fill')return typeof a==='string'&&a.trim().length>0&&a.length<=240;
 if(q.type==='translation_self_review')return typeof a==='string'&&a.trim().length>0&&a.length<=3000;
 return false;
};
function norm(s,q){let v=String(s).normalize('NFC');const n=q.normalization||{};if(n.trim)v=v.trim();if(n.collapseWhitespace)v=v.replace(/\s+/g,' ');if(n.ignoreTerminalPunctuation)v=v.replace(/[.!?。！？]+$/,'').trim();if(n.caseSensitive===false)v=v.toLowerCase();return v;}
function grade(q,a){
 if(!validAnswer(q,a))return null;
 if(q.legacy)return a===q.answer;
 if(isChoice(q))return a===q.correctOptionId;
 if(q.type==='diagram_place')return a===q.correctZoneId;
 if(q.type==='clock_set')return a===q.acceptedMinuteOfDay;
 if(q.type==='sentence_order')return q.acceptedOrders.some(x=>x.length===a.length&&x.every((v,i)=>v===a[i]));
 if(q.type==='short_fill')return q.acceptedAnswers.some(x=>norm(x,q)===norm(a,q));
 return null;
}
const hasAnswer=q=>validAnswer(q,state.answers[q.id]);
const timeText=a=>String(Math.floor(a/60)).padStart(2,'0')+':'+String(a%60).padStart(2,'0');
function answerLabel(q,a){
 if(!validAnswer(q,a))return '未作答';
 if(q.legacy)return q.opts[a].text;
 if(isChoice(q))return q.options.find(o=>o.id===a).text;
 if(q.type==='diagram_place')return '位置 '+q.visual.zones.find(z=>z.id===a).label;
 if(q.type==='clock_set')return timeText(a);
 if(q.type==='sentence_order')return a.map(id=>q.tiles.find(t=>t.id===id).text).join(' ');
 return a;
}
const SELF_MARK='自评题（不计正确率）';
function solutionLabel(q){
 if(q.legacy)return q.opts[q.answer].text;
 if(isChoice(q))return answerLabel(q,q.correctOptionId);
 if(q.type==='diagram_place')return answerLabel(q,q.correctZoneId);
 if(q.type==='clock_set')return timeText(q.acceptedMinuteOfDay);
 if(q.type==='sentence_order')return q.acceptedOrders.map(a=>answerLabel(q,a)).join(' / ');
 if(q.type==='short_fill')return q.acceptedAnswers.join(' / ');
 return SELF_MARK;
}
const lessonFor=q=>q.legacy?'Lektion 8':q.unit;
const LESSON_FILTER='in.("Lektion 8","V","L1","L2","L3","L4","L5","L6","L7","L8","L9","L10")';
const encodeAnswer=(q,a)=>q.legacy?answerLabel(q,a):'DL3:'+JSON.stringify(a);
function decodeAnswer(row){
 const q=qById(row.question_id);if(!q||row.lesson!==lessonFor(q))return undefined;
 let a;if(q.legacy)a=q.opts.findIndex(o=>o.text===row.selected_answer);else if(typeof row.selected_answer==='string'&&row.selected_answer.startsWith('DL3:')){try{a=JSON.parse(row.selected_answer.slice(4));}catch{}}
 return validAnswer(q,a)?a:undefined;
}
function counts(list,answered=hasAnswer){const done=list.filter(answered),graded=done.filter(q=>grade(q,state.answers[q.id])!==null),correct=graded.filter(q=>grade(q,state.answers[q.id])===true).length;return {done:done.length,correct,self:done.length-graded.length,graded:graded.length,total:list.length,rate:graded.length?Math.round(correct/graded.length*100)+'%':'—'};}
function renderStats(){const c=counts(NEW);$('statAnswered').textContent=c.done;$('statCorrect').textContent=c.correct;$('statRate').textContent=c.rate;$('overall').textContent='学习进度 '+c.done+' / '+c.total;}
let activeList=[],activeTitle='',draft=null,lastRenderedId=null,revealed=false,summaryMode=false,unwatchAudio=null,recordScope='all',wrongScope='all',recordSubset=null;
let reviewTab='wrong',favoriteScope='all',quizOrigin=null,replayPending=null;
function stopAudio(){window.DLGermanSpeech?.stop('quiz');unwatchAudio?.();unwatchAudio=null;}
function showPage(name){
 if(name!=='overview')window.DLOverview?.clear();
 if(name!=='quiz'){resetQuestion();state.retrying={};quizOrigin=null;replayPending=null;}
 if(name!=='words'&&location.hash==='#words')history.replaceState(null,'',location.pathname+location.search);
 document.body.classList.toggle('word-view',name==='words');
 ['home','section','quiz','wrong','records','words','overview'].forEach(x=>$(x+'Page').hidden=x!==name);
 document.querySelectorAll('.navtabs .tab').forEach(t=>{const active=t.dataset.page===(name==='quiz'&&quizOrigin?quizOrigin:['section','quiz','overview'].includes(name)?'home':name);t.classList.toggle('active',active);if(active)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');});
 window.vocab?.navigate(name==='words');
 window.scrollTo({top:0,behavior:'auto'});
}
const sectionIcons={"V":{"1–2":"dialogue","3":"people","4":"headphones","5–6":"dialogue"},"L1":{"G1":"people","G2":"verb","G3":"imperative","G4":"article","W1–2":"letters"},"L2":{"G1":"verb","G2":"people","G3":"question","G4":"link","W1–2":"dialogue"},"L3":{"G1":"verb","G2":"article","G3":"direction","G4":"location","W1":"clock","W2":"calendar","W3":"calendar"},"L4":{"G1":"syntax","G1/课文":"network","G2":"layers","G3":"question","W1–2":"letters"},"L5":{"G1":"modal","G2":"akk","G3":"people","G4":"negation","W1":"number","W2–3":"shopping"},"L6":{"G1":"modal","G2":"people","G3":"split","W1":"blocks","W3/T":"dialogue"},"L7":{"G1":"people","G2":"link","G3":"article","G4":"dat","G5":"syntax","W1–2/T":"dialogue","课堂补充":"indefinite"},"L8":{"G1":"location","G2":"dat","G3":"akk","G4":"syntax","T":"text","T/课堂":"link","T/课文":"clock","W1":"nominal","W3":"declension"},"L9":{"G1":"dual","G2":"modal","G3":"indefinite","T2":"translation","T3":"text","W1–2/T":"link","课堂补充":"clipboard"},"L10":{"G1":"history","G2":"shuffle","G3":"puzzle","G4":"split","G5":"blocks","G6":"verb","Ü4":"target"},"archive":{"vocab":"link","akk":"akk","dat":"dat","wechsel":"dual","verbs":"direction","bookpractice":"text","classnotes":"clipboard"}};
const sectionIcon=s=>sectionIcons[s.unit]?.[s.legacy?s.id:s.code]||"layers";
function sectionLabel(s){return (s.legacy?'旧版 · ':s.code+' · ')+s.name;}
function beginPractice(list,title,scope){
 if(window.DLOverview)return window.DLOverview.open(list,title,scope);
 startQuiz(list,title);
}
// Exam shortcuts refer to existing records only. A star is independent of favorites.
const finals=(()=>{
 const setting='deutsch-lernen:final-stars', toggle=$('finalToggle'),panel=$('finalPanel');
 if(location.hash==='#final')panel.open=true;
 const star='<span class="final-star" role="img" aria-label="期末重点">★</span>';
 const byPoint=pattern=>NEW.filter(q=>pattern.test(q.knowledgeId));
 const byType=t=>NEW.filter(q=>q.type===t);
 const byId=s=>s.split(' ').map(k=>qById('dl3-'+k)).filter(Boolean);
 const ask=byId('L02-G2-02-001 L02-G2-02-002 L02-G3-03-001 L02-G3-03-002 L03-G4-01-003 L03-G4-02-001 L04-G3-02-001 L05-G2-01-002 L07-G4-01-001');
 const words=byId('V-P-01-001 V-P-02-001 V-P-04-001 L02-W1-01-001 L02-W1-01-002 L03-W1-01-001 L03-W2-01-002 L05-W2-01-002 L06-W3-01-001 L06-W3-01-002 L07-W1-01-001 L9-V15-018 L9-V15-019 L9-V15-020 L9-V15-021');
 const translations=byType('translation_self_review');
 const topics=[
  ['情态动词','L6、L9 · 含义、变位与用法（含 dürfen）',byPoint(/^K-L0(6-G1-|9-G2-)/)],
  ['情态动词填空','L9 · 课堂练习',byPoint(/^K-L09-C26-M$/)],
  ['第三格动词','L7、L9 · 固定支配第三格',byPoint(/^K-L07-G2-/).concat(byId('L9-V15-013 L9-V15-014 L9-V15-015'))],
  ['双宾语与语序','L7、L9 · 人三物四',byPoint(/^K-L07-G5-/).concat(byId('L9-V15-016'))],
  ['疑问词与划线提问','L2–L7 · 问人、事物、时间和地点',ask],
  ['冠词、物主词与词尾','L1、L2、L5、L7 · 一、四、三格',byPoint(/^K-L0(1-G4-01|2-G2-01|2-G3-0[12]|5-G3-01|5-G4-01|7-G3-0[12])$/)],
  ['动词变位','L1–L3 · 规则词尾、换音和变音',byPoint(/^K-L0(1-G2-|2-G1-0[12]|3-G1-)/)],
  ['语序与可分动词','L4、L6、L8 · 句框与动词位置',byPoint(/^K-L0(4-G1-0[12]|6-G3-|8-G4-)/)],
  ['固定搭配与配价','L8、L9 · 动词与介词等',byPoint(/^K-L08-T-01$/).concat(byId('L9-V15-017 L9-V15-018'))],
  ['阳性弱变化、复数第三格','L7、L8 · 名词词尾 -n / -en',byPoint(/^K-L0(7-G3-03|8-W3-01)$/)],
  ['第三格介词','L7、L8 · 时间、地点和方向等',byPoint(/^K-L0(7-G4-|8-G2-)/)],
  ['第四格介词','L5、L8 · 用法与搭配',byPoint(/^K-L0(5-G2-|8-G3-)/)],
  ['双向介词','L9 · 位置与方向',byPoint(/^K-L09-G1-/)]
 ];
 const types=[
  ['选择 · 常用词与表达','15 题 · 30 分',words],
  ['填空','32.5 分 · 疑问词、冠词和介词另见重点知识',byType('short_fill')],
  ['划线提问','15 分 · 现有练习为选择问句',ask],
  ['连词成句','10 分 · 排列词块',byType('sentence_order')],
  ['汉译德','考试 2 题 · 原创练习',translations.filter(q=>q.prompt.startsWith('中译德'))],
  ['德译汉','考试 3 题 · 原创练习',translations.filter(q=>q.prompt.startsWith('德译中'))],
  ['听力','考试为两词一组判断 · 现有练习为听后选择',byType('listening_choice')]
 ];
 const points=new Set(topics.flatMap(t=>t[2].map(q=>q.knowledgeId)));
 let tab=0, focusIndex=0, y=0;
 try{toggle.checked=localStorage.getItem(setting)!=='off'}catch{}
 const groups=()=>tab?types:topics;
 function draw(){
  panel.hidden=!toggle.checked;
  if(panel.hidden)return;
  panel.querySelectorAll('[data-final-tab]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));
  $('finalItems').innerHTML=groups().map(([name,sub,items],i)=>{
   const done=items.filter(hasAnswer).length;
   return '<button type="button" class="final-link" data-final="'+i+'"><span><strong>'+esc(name)+'</strong><small>'+esc(sub)+'</small></span><span class="final-score">'+(done===items.length?'重做':done+'/'+items.length)+' ›</span></button>';
  }).join('');
  $('finalPast').hidden=$('finalSupplement').hidden=!!tab;
  $('finalNote').textContent=tab?'分值按期末笔记标注，右侧为题库练习进度。':'背诵不计入答题进度。';
 }
 function launch(i){
  const [name,,items]=groups()[i];
  const todo=items.filter(q=>!hasAnswer(q)),list=todo.length?todo:items;
  focusIndex=i;y=window.scrollY;
  const title='★ 期末 · '+name;
  if(window.DLOverview)window.DLOverview.open(list,title,'exam',{retry:!todo.length});
  else startQuiz(list,title,{origin:'home',retry:!todo.length});
 }
 function back(){
  renderHome();showPage('home');
  panel.querySelector('[data-final="'+focusIndex+'"]')?.focus({preventScroll:true});
  window.scrollTo(0,y);
 }
 panel.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-final-tab')){tab=Number(btn.dataset.finalTab);draw()}
  else if(btn.hasAttribute('data-final'))launch(Number(btn.dataset.final));
  else if(btn.id==='finalPast')window.DLOverview?.open([], '', 'past');
  else if(btn.id==='finalSupplement')window.DLOverview?.open([], '', 'extra');
 };
 function refresh(){
  const here=!$('sectionPage').hidden;
  renderHome();
  if(here)openSection(state.currentSection);
 }
 toggle.onchange=()=>{
  try{localStorage.setItem(setting,toggle.checked?'on':'off');$('prefStatus').textContent=''}
  catch{$('prefStatus').textContent='此浏览器无法保存设置，本次打开期间有效。'}
  refresh();
 };
 return {draw,back,mark:list=>toggle.checked&&list.some(q=>points.has(q.knowledgeId))?star:'',extra:()=>toggle.checked?star:''};
})();

function renderHome(){
 finals.draw();
 renderStats();$('lessonBody').hidden=state.lessonOpen===false;$('lessonArrow').textContent=state.lessonOpen===false?'展开⌄':'收起⌃';$('lessonToggle').setAttribute('aria-expanded',String(state.lessonOpen!==false));
 const root=$('sectionGrid');state.unitOpen||={};
 root.innerHTML=[...knownUnits,{id:'archive',title:'原版保留 · 不计入学习进度'}].map((u,i)=>{
   const list=unitQuestions(u.id),c=counts(list),sections=SECTIONS.filter(s=>s.unit===u.id);
   const open=state.unitOpen[u.id]??(i===0);
   const cards=sections.map(s=>{const l=secQuestions(s.id),x=counts(l),points=new Set(l.map(q=>q.point)).size;return '<button class="section-card" data-icon="'+sectionIcon(s)+'" data-section="'+esc(s.id)+'"><div class="section-name">'+finals.mark(l)+esc(sectionLabel(s))+'</div><div class="section-cn">'+esc(s.legacy?s.cn||'历史练习':l[0]?.point||'')+'</div><div class="mini-progress"><span style="width:'+Math.round(x.done/Math.max(x.total,1)*100)+'%"></span></div><div class="section-meta"><span>'+l.length+' 道题 · '+points+' 个知识点</span><span>'+x.done+'/'+x.total+' 已答</span></div></button>';}).join('');
   return '<details class="course-unit" data-unit="'+u.id+'" '+(open?'open':'')+'><summary><span><strong>'+esc(unitNames[u.id])+'</strong><small>'+esc(u.title)+'</small></span><span class="unit-count">'+c.done+'/'+c.total+'<span class="unit-chevron">⌄</span></span></summary><div class="unit-content"><div class="unit-actions"><button type="button" class="btn" data-read-unit="'+u.id+'">语法背诵</button>'+(u.id==='L10'?'<button class="btn" data-extra-overview>'+finals.extra()+'固定搭配与过去时</button>':'')+'<button class="btn" data-unit-start="'+u.id+'">开始练习</button></div><div class="section-grid">'+cards+'</div></div></details>';
 }).join('');
 root.querySelectorAll('[data-unit]').forEach(d=>d.addEventListener('toggle',()=>{state.unitOpen[d.dataset.unit]=d.open;save();}));
 root.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>openSection(b.dataset.section));
 root.querySelectorAll('[data-read-unit]').forEach(b=>b.onclick=()=>window.DLOverview?.open(unitQuestions(b.dataset.readUnit),'','read'));
 root.querySelectorAll('[data-extra-overview]').forEach(b=>b.onclick=()=>window.DLOverview?.open([], '', 'extra'));
 root.querySelectorAll('[data-unit-start]').forEach(b=>b.onclick=()=>{const list=unitQuestions(b.dataset.unitStart).sort((a,b)=>(a.difficulty||2)-(b.difficulty||2));if(list.length){state.currentSection=list[0].sectionId;beginPractice(list,unitNames[b.dataset.unitStart]+' · 练习','unit');}});
}
function openSection(id){
 const s=getSection(id);if(!s){renderHome();showPage('home');return;}
 state.currentSection=id;save();const list=secQuestions(id),c=counts(list);
 $('sectionCn').textContent=unitNames[s.unit];$('sectionTitle').textContent=sectionLabel(s);
 $('sectionDesc').hidden=!s.legacy;$('sectionDesc').textContent=s.legacy?'保留旧题和旧答题记录；不计入学习进度。':'';
 $('sectionTotal').textContent=c.total;$('sectionDone').textContent=c.done;$('sectionAccuracy').textContent=c.rate;
 const groups=new Map();
 for(const q of list){const k=q.knowledgeId||q.point;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);}
 const g=[...groups.values()];
 $('topicList').innerHTML=g.map((l,i)=>{const n=counts(l);return '<div class="topic"><button class="topic-toggle" data-topic="'+i+'"><strong>'+finals.mark(l)+esc(l[0].point)+'</strong><span class="tiny">'+n.done+'/'+n.total+'　⌄</span></button><div class="topic-content" hidden><div class="topic-actions"><button class="btn primary" data-start-topic="'+i+'">开始练习</button><button class="btn" data-review-topic="'+i+'">练习记录</button></div></div></div>';}).join('');
 $('topicList').querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{const body=b.nextElementSibling;body.hidden=!body.hidden;b.setAttribute('aria-expanded',String(!body.hidden));});
 $('topicList').querySelectorAll('[data-start-topic]').forEach(b=>b.onclick=()=>beginPractice(g[+b.dataset.startTopic],g[+b.dataset.startTopic][0].point,'topic'));
 $('topicList').querySelectorAll('[data-review-topic]').forEach(b=>b.onclick=()=>renderRecords(g[+b.dataset.reviewTopic].map(q=>q.id)));
 showPage('section');
}
function resetQuestion(){
 stopAudio();window.deutschSync?.onRetry();if(lastRenderedId&&state.retrying?.[lastRenderedId])delete state.retrying[lastRenderedId];
 lastRenderedId=null;draft=null;revealed=false;summaryMode=false;state.selected=null;
}
function startQuiz(list,title,{retry=false,origin=null}={}){
 if(!list.length)return;
 resetQuestion();state.retrying={};activeList=list.map(q=>q.id);activeTitle=title;state.currentIndex=0;
 // Freeze membership at start. Skips and sync must not expose a previous attempt.
 replayPending=retry?new Set(activeList):null;
 quizOrigin=origin;
 $('backSection').textContent=origin==='home'?'← 返回期末优先':origin==='wrong'?'← 返回复习中心':origin==='records'?'← 返回答题记录':'← 返回知识点';
 showPage('quiz');renderQuiz();
}
function currentQ(){return qById(activeList[state.currentIndex]);}
function isSubmitted(q){return !!q&&!replayPending?.has(q.id)&&hasAnswer(q)&&!state.retrying?.[q.id];}
function jump(i){if(i<0||i>=activeList.length)return;resetQuestion();state.currentIndex=i;renderQuiz();$('questionStem').scrollIntoView({block:'nearest'});}
function changeDraft(q,value){draft=value;state.selected=value;$('submitAnswer').disabled=isSubmitted(q)||!validAnswer(q,value);}
function maskMarkup(text,open=false){if(!text)return '';return open?'<div class="translation-revealed">'+esc(text)+'</div>':'<button type="button" class="translation-mask" data-reveal="1" aria-expanded="false">中文翻译 <span>点击查看</span></button>';}
function fillTranslation(host,text,open=false,onReveal=()=>{}){host.hidden=!text;host.innerHTML=maskMarkup(text,open);const b=host.querySelector('[data-reveal]');if(b)b.onclick=()=>{onReveal();host.innerHTML=maskMarkup(text,true);};}
function visualPath(points,cls='path-arrow',end=true,marker='arrowHead'){return points?.length?'<polyline class="'+cls+'" points="'+points.map(x=>x.join(',')).join(' ')+'" fill="none" '+(end?'marker-end="url(#'+marker+')"':'')+'/>':'';}
function spatialSvg(q,a,submitted=false,interactive=false){
 const v=q.visual;const marker='arrow-'+q.id+'-'+(interactive?'quiz':'review');const place=v.kind==='spatial_place';const chosen=place&&v.zones.find(z=>z.id===a);const actual=place?(chosen?.center||v.startPosition):v.actorPosition;
 const rects=v.referenceObjects.map(r=>'<rect class="spatial-ref" x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" rx="1.2"/>').join('');
 const zones=place?v.zones.map(z=>'<g data-zone="'+z.id+'" class="zone '+(submitted?(z.id===q.correctZoneId?'ok':z.id===a?'bad':''):(z.id===a?'selected':''))+'"><circle cx="'+z.center[0]+'" cy="'+z.center[1]+'" r="'+z.hitRadius+'"/><text x="'+z.center[0]+'" y="'+(z.center[1]-7)+'">'+esc(z.label)+'</text></g>').join(''):'';
 const pts=place?(submitted?v.postSubmitPath:null):v.path?.points;
 const endDot=!place&&pts?.length>1?'<circle class="endpoint" cx="'+pts.at(-1)[0]+'" cy="'+pts.at(-1)[1]+'" r="3" />':'';
 return '<svg class="spatial-svg '+(interactive?'interactive':'')+'" viewBox="0 0 100 100" role="img" aria-label="'+esc(place?'灰球与四个目标位置，使用下方 A 至 D 键选择':v.altText||'空间路径图')+'"><defs><marker id="'+marker+'" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L5 2.5 0 5z" fill="#a66e55"/></marker></defs>'+rects+visualPath(pts,'path-arrow',true,marker)+zones+endDot+'<circle class="spatial-actor" cx="'+actual[0]+'" cy="'+actual[1]+'" r="'+(v.actor?.radius||3)+'" data-actor="1"/></svg>';
}
function zonePosition(z){return z.label+' · '+(z.center[1]<35?'上侧':z.center[1]>65?'下侧':z.center[0]<40?'左侧':z.center[0]>60?'右侧':'中央');}
function renderSpatial(q,a,submitted,host,interactive){
 const v=q.visual,place=v.kind==='spatial_place';
 host.innerHTML='<div class="diagram spatial"><div class="diagram-head"><span>'+esc(place?'Knödelchen · 目标位置':'空间图例')+'</span><span class="diagram-mode">'+esc(v.referenceNoun||'')+'</span></div><div class="tiny">'+esc(v.orientation||(v.perspective==='top_down'?'俯视图':'侧视图'))+'</div>'+spatialSvg(q,a,submitted,interactive&&place&&!submitted)+(place?'<div class="zone-buttons">'+v.zones.map(z=>'<button type="button" class="btn zone-btn '+(z.id===a?'selected':'')+'" data-zone-choice="'+z.id+'" '+(submitted||!interactive?'disabled':'')+'>'+esc(zonePosition(z))+'</button>').join('')+'</div><p class="tiny">点击标记、点击下方按钮，或拖动灰色汤圆到目标点。</p>':'')+'</div>';
 if(place&&interactive&&!submitted){
   const svg=host.querySelector('svg');const actor=svg.querySelector('[data-actor]');let dragging=false;
   const choose=z=>{changeDraft(q,z.id);renderSpatial(q,z.id,false,host,true);};
   host.querySelectorAll('[data-zone-choice]').forEach(b=>b.onclick=()=>choose(v.zones.find(z=>z.id===b.dataset.zoneChoice)));
   const coords=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):p;};
   const hit=p=>v.zones.find(z=>Math.hypot(p.x-z.center[0],p.y-z.center[1])<=z.hitRadius);
   svg.onpointerdown=e=>{if(e.button!==0)return;const p=coords(e);if(e.target===actor||Math.hypot(p.x-Number(actor.getAttribute('cx')),p.y-Number(actor.getAttribute('cy')))<6){dragging=true;svg.setPointerCapture(e.pointerId);e.preventDefault();}else{const z=hit(p);if(z)choose(z);}};
   svg.onpointermove=e=>{if(!dragging)return;const p=coords(e);actor.setAttribute('cx',Math.max(0,Math.min(100,p.x)));actor.setAttribute('cy',Math.max(0,Math.min(100,p.y)));};
   svg.onpointerup=e=>{if(!dragging)return;dragging=false;const z=hit(coords(e));if(z)choose(z);else renderSpatial(q,draft,false,host,true);};
   svg.onpointercancel=()=>{dragging=false;renderSpatial(q,draft,false,host,true);};
 }
}
function clockSvg(h,m,interactive=false){
 const hh=h%12*30+m/2,mm=m*6;
 const nums=Array.from({length:12},(_,i)=>{const n=i+1,t=n*Math.PI/6;return '<text x="'+(50+36*Math.sin(t))+'" y="'+(50-36*Math.cos(t)+2.2)+'">'+n+'</text>';}).join('');
 const ticks=Array.from({length:60},(_,i)=>{const t=i*Math.PI/30,r=i%5===0?44:46;return '<line x1="'+(50+r*Math.sin(t))+'" y1="'+(50-r*Math.cos(t))+'" x2="'+(50+48*Math.sin(t))+'" y2="'+(50-48*Math.cos(t))+'" class="clock-tick '+(i%5===0?'major':'')+'"/>';}).join('');
 return '<svg class="clock-svg '+(interactive?'interactive':'')+'" viewBox="0 0 100 100" role="img" aria-label="'+(interactive?'可调节时针和分针的钟表':'模拟钟表')+'"><circle class="clock-face" cx="50" cy="50" r="49"/>'+ticks+nums+'<g class="hour-hand" data-hand="hour" transform="rotate('+hh+' 50 50)"><line class="clock-hit" x1="50" y1="50" x2="50" y2="24"/><line x1="50" y1="50" x2="50" y2="24" class="clock-hour"/></g><g class="minute-hand" data-hand="minute" transform="rotate('+mm+' 50 50)"><line class="clock-hit" x1="50" y1="50" x2="50" y2="10"/><line x1="50" y1="50" x2="50" y2="10" class="clock-minute"/></g><circle cx="50" cy="50" r="2" fill="#344d5b"/></svg>';
}
function renderClock(q,a,submitted,host,interactive){
 const v=q.visual,set=q.type==='clock_set';const act=set&&interactive&&!submitted;
 const period=v.period==='PM'?12:0;const init=set?(period+(v.initialHour%12))*60+v.initialMinute:v.hour*60+v.minute;
 const val=validAnswer(q,a)&&set?a:init;let h=Math.floor(val/60),m=val%60;
 host.innerHTML='<div class="diagram clock-card"><div class="diagram-head"><span>钟表练习</span>'+(set?'<span class="diagram-mode">'+(period?'下午':'上午')+'</span>':'')+'</div>'+clockSvg(h,m,act)+(set?'<div class="clock-controls"><label>时 <select data-clock-hour '+(!act?'disabled':'')+'>'+Array.from({length:12},(_,i)=>'<option value="'+i+'" '+(i===h%12?'selected':'')+'>'+(i||12)+'</option>').join('')+'</select></label><label>分 <select data-clock-minute '+(!act?'disabled':'')+'>'+Array.from({length:60/v.stepMinutes},(_,i)=>'<option value="'+i*v.stepMinutes+'" '+(i*v.stepMinutes===m?'selected':'')+'>'+String(i*v.stepMinutes).padStart(2,'0')+'</option>').join('')+'</select></label><output data-clock-output>'+timeText(val)+'</output></div>'+(act?'<p class="tiny">拖动时针或分针，也可直接选择下方的时与分。</p>':''):'')+'</div>';
 if(!act)return;
 const svg=host.querySelector('svg'),hs=host.querySelector('[data-clock-hour]'),ms=host.querySelector('[data-clock-minute]'),out=host.querySelector('[data-clock-output]');
 function update(nh,nm){h=nh;m=nm;hs.value=String(h%12);ms.value=String(m);out.textContent=timeText(h*60+m);svg.querySelector('.hour-hand').setAttribute('transform','rotate('+(h%12*30+m/2)+' 50 50)');svg.querySelector('.minute-hand').setAttribute('transform','rotate('+m*6+' 50 50)');changeDraft(q,h*60+m);}
 hs.onchange=()=>update(period+Number(hs.value),m);ms.onchange=()=>update(h,Number(ms.value));
 let hand=null;
 function move(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const pos=p.matrixTransform(svg.getScreenCTM().inverse());const angle=(Math.atan2(pos.x-50,50-pos.y)*180/Math.PI+360)%360;if(hand==='hour')update(period+Math.round(angle/30)%12,m);else if(hand==='minute')update(h,Math.round(angle/6/v.stepMinutes)*v.stepMinutes%60);}
 svg.onpointerdown=e=>{if(e.button!==0)return;const target=e.target.closest('[data-hand]');if(!target)return;hand=target.dataset.hand;svg.setPointerCapture(e.pointerId);e.preventDefault();move(e);};
 svg.onpointermove=e=>{if(hand)move(e);};svg.onpointerup=e=>{if(hand)move(e);hand=null;};svg.onpointercancel=()=>hand=null;
 // Initial position is not counted as an answer until user interacts; select controls are keyboard accessible.
}
function renderVisual(q,a,submitted,host,interactive=true){
 host.replaceChildren();if(q.legacy){if(submitted&&q.diagram){host.innerHTML=drawDiagram(q.diagram);bindDiagramControls(host);}return;}
 if(!q.visual)return;
 if(q.visual.kind.startsWith('clock')||q.visual.kind==='analog_clock')renderClock(q,a,submitted,host,interactive);
 else renderSpatial(q,a,submitted,host,interactive);
}
function bindDiagramControls(root){root.querySelectorAll('.diagram [data-diagram-mode]').forEach(b=>b.onclick=()=>{const box=b.closest('.diagram');const d={prep:box.dataset.prep,title:box.dataset.title,subject:box.dataset.subject,relation:box.dataset.relation,mode:b.dataset.diagramMode};box.outerHTML=drawDiagram(d);bindDiagramControls(root);});}
function renderAudio(q,host,submitted){
 stopAudio();
 const box=document.createElement('div');box.className='audio-box';
 box.innerHTML='<div><strong>Hören · 听力</strong><div class="tiny audio-status" role="status"></div><button type="button" class="speech-link" data-speech-settings>发音设置</button></div><button type="button" class="btn primary play-audio">▶ 播放德语</button>';
 const btn=box.querySelector('.play-audio'),status=box.querySelector('.audio-status'),speech=window.DLGermanSpeech;
 const update=state=>{if(!box.isConnected)return;btn.textContent=speech?.isPlaying('quiz')?'■ 停止':'▶ 播放德语';status.textContent=state?.available?'可以重复播放；提交后显示原稿。':state?.message||'德语语音组件不可用，请刷新应用。';};
 btn.onclick=()=>{if(speech?.isPlaying('quiz')){speech.stop('quiz');return;}
  speech?.speak(q.audio.text,{owner:'quiz',onStatus:(kind,detail)=>{
   if(!box.isConnected)return;
   btn.textContent=kind==='loading'||kind==='playing'?'■ 停止':'▶ 播放德语';
   status.textContent=kind==='error'?detail:kind==='loading'?'准备播放…':kind==='playing'?'正在播放德语…':'可以重复播放；提交后显示原稿。';
  }});
 };
 host.appendChild(box);unwatchAudio?.();unwatchAudio=speech?.listen(update)||null;update(speech?.refresh());
}
function choiceButtons(q,a,submitted,host){
 const opts=q.legacy?q.opts.map((o,i)=>({id:i,text:o.text,explanation:o.why,correct:i===q.answer})):q.options;
 host.insertAdjacentHTML('beforeend',opts.map((o,i)=>'<button type="button" class="option '+(a===o.id?'chosen ':'')+(submitted?(o.correct?'correct':a===o.id?'incorrect':''):'')+'" data-option="'+i+'" '+(submitted?'disabled':'')+' aria-pressed="'+String(a===o.id)+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(o.text)+'</span>'+(submitted&&o.correct?'<span class="checkmark">✓</span>':'')+'</button>').join(''));
 host.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{const id=opts[+b.dataset.option].id;changeDraft(q,id);host.querySelectorAll('[data-option]').forEach(x=>{const sel=opts[+x.dataset.option].id===id;x.classList.toggle('chosen',sel);x.setAttribute('aria-pressed',String(sel));});});
}
function renderInput(q,a,submitted,host){
 host.replaceChildren();
 if(q.type==='listening_choice')renderAudio(q,host,submitted);
 if(isChoice(q)){choiceButtons(q,a,submitted,host);return;}
 if(q.type==='diagram_place'||q.type==='clock_set')return;
 if(q.type==='sentence_order'){
  const chosen=Array.isArray(a)?a:[];
  host.innerHTML='<div class="order-box"><p class="tiny">依次点击词块排列句子，再点击已选词块可撤回。</p><div class="tiles chosen-tiles">'+(chosen.length?chosen.map(id=>'<button class="btn tile selected" type="button" data-remove-tile="'+id+'" '+(submitted?'disabled':'')+'>'+esc(q.tiles.find(t=>t.id===id).text)+'</button>').join(''):'<span class="muted">在这里组成句子</span>')+'</div><div class="tiles">'+q.tiles.map(t=>'<button class="btn tile" type="button" data-tile="'+t.id+'" '+(submitted||chosen.includes(t.id)?'disabled':'')+'>'+esc(t.text)+'</button>').join('')+'</div>'+(!submitted?'<button type="button" class="btn" data-reset-order>清空排列</button>':'')+'</div>';
  host.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{const next=[...chosen,Number(b.dataset.tile)];changeDraft(q,next);renderInput(q,next,false,host);});
  host.querySelectorAll('[data-remove-tile]').forEach(b=>b.onclick=()=>{const next=chosen.filter(x=>x!==Number(b.dataset.removeTile));changeDraft(q,next);renderInput(q,next,false,host);});
  const reset=host.querySelector('[data-reset-order]');if(reset)reset.onclick=()=>{changeDraft(q,[]);renderInput(q,[],false,host);};
 }else{
  const trans=q.type==='translation_self_review';
  host.innerHTML='<label class="answer-label">'+(trans?'输入你的翻译（提交后自评，不自动判断对错）':'填写答案')+(trans?'<textarea rows="4" maxlength="3000" autocomplete="off" data-answer-input '+(submitted?'readonly':'')+'></textarea>':'<input type="text" maxlength="240" autocomplete="off" spellcheck="false" data-answer-input '+(submitted?'readonly':'')+'>')+'</label><div class="german-keyboard" '+(submitted?'hidden':'')+'>'+['ä','ö','ü','Ä','Ö','Ü','ß'].map(c=>'<button class="btn" type="button" data-char="'+c+'">'+c+'</button>').join('')+'</div>';
  const input=host.querySelector('[data-answer-input]');input.value=typeof a==='string'?a:'';
  input.oninput=()=>changeDraft(q,input.value);
  host.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{const pos=input.selectionStart??input.value.length;const end=input.selectionEnd??pos;input.setRangeText(b.dataset.char,pos,end,'end');input.focus();changeDraft(q,input.value);});
 }
}
function syntaxMarkup(q){if(q.difficulty!==3||!q.postAnswerSyntax?.length)return '';return '<div class="syntax-review"><div class="tiny">句子成分</div><div class="syntax-block">'+q.postAnswerSyntax.map(([word,kind])=>'<span class="syntax-tag role-'+esc(kind.replace(/[^A-Za-z0-9_]/g,''))+'">'+esc(word)+'<small>'+esc(kind)+'</small></span>').join('')+'</div></div>';}
function feedbackMarkup(q,a){
 const g=grade(q,a);let out='<div class="verdict '+(g===true?'good':g===false?'bad':'neutral')+'">'+(g===true?'✓ 回答正确':g===false?'✕ 本题答错':'已提交 · 自评练习')+'</div>';
 out+='<div class="your-answer"><strong>你的答案：</strong>'+esc(answerLabel(q,a))+'</div>';
 if(isChoice(q)){const opts=q.legacy?q.opts.map((o,i)=>({text:o.text,explanation:o.why,correct:i===q.answer})):q.options;out+='<div class="correct-line"><b>正确答案：</b>'+esc(solutionLabel(q))+'</div>'+opts.map((o,i)=>'<div class="why '+(o.correct?'good':'')+'"><div class="why-head">'+String.fromCharCode(65+i)+'. '+esc(o.text)+(o.correct?' · 正确':' · 不选')+'</div>'+esc(o.explanation)+'</div>').join('');}
 else if(q.type==='diagram_place'){out+='<div class="correct-line"><b>正确位置：</b>'+esc(solutionLabel(q))+'</div>'+q.visual.zones.map(z=>'<div class="why '+(z.id===q.correctZoneId?'good':'')+'"><div class="why-head">'+esc(z.label)+(z.id===q.correctZoneId?' · 正确':' · 不选')+'</div>'+esc(z.postSubmitExplanation)+'</div>').join('')+'<p>'+esc(q.feedback)+'</p>';}
 else if(q.type==='translation_self_review'){out+='<div class="correct-line"><b>参考译文</b><div data-reference-mask></div></div><ul class="review-checklist">'+q.reviewChecklist.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p class="tiny">合理多解以意思和语法为准，本题不纳入正确率。</p>';}
 else{out+='<div class="correct-line"><b>参考答案：</b>'+esc(solutionLabel(q))+'</div><p>'+esc(q.feedback)+'</p>';}
 if(q.type==='listening_choice')out+='<div class="transcript"><b>听力原稿</b><p lang="de">'+esc(q.audio.text)+'</p><div data-transcript-cn></div></div>';
 return out+syntaxMarkup(q);
}
function bindFeedback(host,q){
 const ref=host.querySelector('[data-reference-mask]');if(ref){if(q.prompt.startsWith('德译中'))fillTranslation(ref,q.referenceAnswers.join('\n'),false);else ref.textContent=q.referenceAnswers.join('\n');}
 const cn=host.querySelector('[data-transcript-cn]');if(cn)fillTranslation(cn,q.audio.cn,false);
}
function navMarkup(){
 $('questionNav').innerHTML=activeList.map((id,i)=>{const q=qById(id),done=isSubmitted(q),g=done?grade(q,state.answers[id]):null;return '<button type="button" class="'+(i===state.currentIndex&&!summaryMode?'current ':'')+(done?g===true?'correct':g===false?'wrong':'self-reviewed':'')+'" data-qjump="'+i+'">'+(i+1)+'</button>';}).join('');
 $('questionNav').querySelectorAll('[data-qjump]').forEach(b=>b.onclick=()=>jump(+b.dataset.qjump));
}
function renderQuiz(){
 const q=currentQ();if(!q){renderHome();showPage('home');return;}
 if(lastRenderedId!==q.id){resetQuestion();lastRenderedId=q.id;}
 summaryMode=false;window.deutschSync?.onQuestion(q);
 const favorite=$('favoriteQuestion');
 favorite.hidden=!window.DLFavorites;
 favorite.dataset.favorite=q.id;
 window.DLFavorites?.paint(favorite);
 const submitted=isSubmitted(q),a=submitted?state.answers[q.id]:draft;
 $('quizSection').textContent=activeTitle;$('quizSub').textContent=unitLabel(q)+' · '+q.point;$('quizCount').textContent=(state.currentIndex+1)+' / '+activeList.length;$('quizProgress').style.width=((state.currentIndex+1)/activeList.length*100)+'%';
 $('questionTopic').textContent=q.legacy?'历史题库':({1:'基础',2:'应用',3:'综合'}[q.difficulty]||'练习')+' · '+({single_choice:'选择题',listening_choice:'听力',diagram_choice:'图例选择',diagram_place:'空间互动',clock_choice:'读钟',clock_set:'拨钟',short_fill:'填空',sentence_order:'语序',translation_self_review:'翻译'}[q.type])+(q.practice?' · 复练':'');
 $('questionStem').textContent=q.stem;fillTranslation($('questionCn'),q.cn,revealed,()=>revealed=true);
 renderVisual(q,a,submitted,$('diagramHost'));renderInput(q,a,submitted,$('optionList'));
 const fb=$('feedback');fb.className='feedback'+(submitted?' show':'');fb.innerHTML=submitted?feedbackMarkup(q,a):'';if(submitted)bindFeedback(fb,q);
 $('prevQuestion').disabled=state.currentIndex===0;$('submitAnswer').disabled=submitted||!validAnswer(q,a);$('submitAnswer').textContent=submitted?'已提交':'提交答案';$('retryQuestion').disabled=!submitted;$('nextQuestion').disabled=false;
 $('nextQuestion').textContent=state.currentIndex===activeList.length-1?(submitted?'完成本组':'结束本组'):(submitted?'下一题 →':'跳过，下一题 →');
 navMarkup();
}
$('submitAnswer').onclick=()=>{const q=currentQ();if(summaryMode||!q||isSubmitted(q)||!validAnswer(q,draft))return;const a=Array.isArray(draft)?[...draft]:draft;const prior=state.answers[q.id];if(window.deutschSync){if(!window.deutschSync.onSubmit(q,a))return;}else{state.answers[q.id]=a;if(!save()){if(prior===undefined)delete state.answers[q.id];else state.answers[q.id]=prior;alert('本机无法保存记录，请检查浏览器存储。');return;}}state.answers[q.id]=a;replayPending?.delete(q.id);delete state.retrying?.[q.id];save();stopAudio();renderQuiz();renderStats();};
$('retryQuestion').onclick=()=>{const q=currentQ();if(!q||!isSubmitted(q))return;state.retrying||={};state.retrying[q.id]=true;replayPending?.add(q.id);draft=null;state.selected=null;revealed=false;stopAudio();window.deutschSync?.onRetry();renderQuiz();};
$('prevQuestion').onclick=()=>jump(state.currentIndex-1);
$('nextQuestion').onclick=()=>{if(summaryMode)return;if(state.currentIndex<activeList.length-1)jump(state.currentIndex+1);else showSummary();};
function showSummary(){
 $('favoriteQuestion').hidden=true;
 resetQuestion();summaryMode=true;const list=activeList.map(qById).filter(Boolean),c=counts(list,isSubmitted);
 $('quizSection').textContent=activeTitle;$('quizSub').textContent='练习结果';$('questionTopic').textContent='本组练习';$('questionStem').textContent='完成 '+c.done+' / '+c.total+' 道题';
 $('questionCn').hidden=false;$('questionCn').textContent='答对 '+c.correct+' 道 · 正确率 '+c.rate+(c.self?' · 自评 '+c.self+' 道':'');
 $('diagramHost').replaceChildren();$('feedback').className='feedback';$('feedback').replaceChildren();
 $('optionList').innerHTML='<div class="summary"><div class="actions"><button class="btn" id="summaryReview">查看本组记录</button><button class="btn primary" id="summaryRetake">重新作答本组</button></div></div>';
 $('summaryReview').disabled=!c.done;
 $('summaryReview').onclick=()=>renderRecords(list.filter(isSubmitted).map(q=>q.id));
 $('summaryRetake').onclick=()=>startQuiz(list,activeTitle,{retry:true,origin:quizOrigin});
 for(const id of ['prevQuestion','submitAnswer','retryQuestion','nextQuestion'])$(id).disabled=true;
 navMarkup();renderStats();
}
function reviewItem(q){
 const answered=hasAnswer(q),a=answered?state.answers[q.id]:null,g=grade(q,a),id=esc(q.id);
 const status=!answered?'未作答':g===true?'答对':g===false?'答错':'自评';
 const tools=window.DLFavorites?'<div class="review-tools"><button type="button" class="favorite-btn" data-favorite="'+id+'">收藏</button></div>':'';
 const detail=answered?'<div data-review-visual></div><div data-review-feedback></div>':'';
 const view=answered?'<button class="btn" data-review-q="'+id+'">回到这道题</button>':'';
 return '<details class="review-item" data-review-item="'+id+'" data-answer="'+esc(JSON.stringify(a))+'">'+
  '<summary><div class="tiny">'+esc(unitLabel(q)+' · '+q.point)+'</div><span>'+esc(q.stem)+'</span> <span class="review-result '+(g===true?'good':g===false?'bad':'neutral')+'">'+status+'</span></summary>'+
  '<div class="review-body">'+tools+'<div data-review-translation></div>'+detail+'<div class="actions">'+view+
  '<button class="btn primary" data-redo-q="'+id+'">'+(answered?'重新作答':'开始答题')+'</button></div></div></details>';
}
function bindReviewButtons(host){
 host.querySelectorAll('[data-favorite]').forEach(b=>window.DLFavorites?.paint(b));
 host.querySelectorAll('[data-review-item]').forEach(d=>{
  const q=qById(d.dataset.reviewItem);const hydrate=()=>{if(!d.open||d.dataset.ready)return;d.dataset.ready='1';fillTranslation(d.querySelector('[data-review-translation]'),q.cn);if(!hasAnswer(q)||!d.querySelector('[data-review-feedback]'))return;renderVisual(q,state.answers[q.id],true,d.querySelector('[data-review-visual]'),false);const fb=d.querySelector('[data-review-feedback]');fb.innerHTML=feedbackMarkup(q,state.answers[q.id]);bindFeedback(fb,q);};
  if(!d.dataset.bound){d.dataset.bound='1';d.addEventListener('toggle',hydrate);}hydrate();
 });
 host.querySelectorAll('[data-review-q],[data-redo-q]').forEach(b=>b.onclick=()=>{const q=qById(b.dataset.reviewQ||b.dataset.redoQ);if(!q)return;state.currentSection=q.sectionId;startQuiz([q],q.point,{retry:!!b.dataset.redoQ,origin:host===$('wrongList')?'wrong':'records'});});
}
const scopeOptions=['all','new',...Object.keys(unitNames).filter(x=>x!=='archive'),'archive'];
function filterScope(q,scope){return scope==='all'||(scope==='new'?!q.legacy:q.unit===scope);}
function renderFilter(host,scope,onChange,subset=null){host.innerHTML='<label class="review-filter">筛选 <select>'+scopeOptions.map(s=>'<option value="'+s+'" '+(scope===s?'selected':'')+'>'+esc(s==='all'?'全部记录':s==='new'?'全部新版题目':unitNames[s])+'</option>').join('')+'</select></label>'+(subset?'<button class="btn" data-clear-filter>查看全部记录</button>':'');host.querySelector('select').onchange=e=>onChange(e.target.value);const clear=host.querySelector('[data-clear-filter]');if(clear)clear.onclick=()=>{recordSubset=null;recordScope='all';renderRecords();};}
function reviewQuestions(tab,scope){
 const pool=tab==='saved'? (window.DLFavorites?.ids()||[]).map(qById).filter(Boolean)
  : QUESTIONS.filter(q=>hasAnswer(q)&&grade(q,state.answers[q.id])===false);
 return pool.filter(q=>filterScope(q,scope));
}
function renderWrong(){
 const saved=reviewTab==='saved',scope=saved?favoriteScope:wrongScope;
 const list=reviewQuestions(reviewTab,scope),retry=$('reviewRetry'),filter=$('wrongFilter');
 $('wrongTab').setAttribute('aria-pressed',String(!saved));
 $('savedTab').setAttribute('aria-pressed',String(saved));
 if(!filter.children.length)filter.innerHTML=scopeOptions.map(s=>'<option value="'+s+'">'+esc(s==='all'?'全部单元':s==='new'?'全部新版题目':unitNames[s])+'</option>').join('');
 filter.value=scope;
 $('reviewCount').textContent=list.length+' 题';
 retry.disabled=!list.length;
 retry.textContent=saved?'收藏题目重做':'错题重做';
 retry.onclick=()=>{
  if(!list.length)return;
  state.currentSection=list[0].sectionId;
  startQuiz(list,retry.textContent,{retry:true,origin:'wrong'});
 };
 const empty=scope!=='all'?'当前筛选下暂无'+(saved?'收藏题目。':'错题。'):saved?'还没有收藏题目。答题时点 ☆ 即可收藏。':'暂无错题。';
 renderReviewList($('wrongList'),list,empty);
}
$('wrongTab').onclick=()=>{reviewTab='wrong';renderWrong();};
$('savedTab').onclick=()=>{reviewTab='saved';renderWrong();};
$('wrongFilter').onchange=e=>{
 if(reviewTab==='saved')favoriteScope=e.target.value;else wrongScope=e.target.value;
 renderWrong();
};
window.addEventListener('de-favorites-changed',()=>{
 if(reviewTab==='saved'&&!$('wrongPage').hidden)renderWrong();
});
function renderRecords(subset){if(Array.isArray(subset)){recordSubset=new Set(subset);recordScope='all';}renderFilter($('recordFilter'),recordScope,v=>{recordScope=v;renderRecords();},recordSubset);const l=QUESTIONS.filter(q=>hasAnswer(q)&&filterScope(q,recordScope)&&(!recordSubset||recordSubset.has(q.id)));renderReviewList($('recordList'),l,'尚无答题记录。');if($('recordsPage').hidden)showPage('records');}
function renderReviewList(host,list,empty){
 const items=host.querySelectorAll('[data-review-item]');
 if(list.length&&items.length===list.length&&list.every((q,i)=>items[i].dataset.reviewItem===q.id&&items[i].dataset.answer===JSON.stringify(hasAnswer(q)?state.answers[q.id]:null)))return;
 const old=new Map([...items].map(d=>[d.dataset.reviewItem,d]));const open=new Set([...old.values()].filter(d=>d.open).map(d=>d.dataset.reviewItem));host.innerHTML=list.length?list.map(reviewItem).join(''):'<div class="empty">'+esc(empty)+'</div>';host.querySelectorAll('[data-review-item]').forEach(d=>{const previous=old.get(d.dataset.reviewItem);if(previous&&previous.dataset.answer===d.dataset.answer){d.replaceWith(previous);}else if(open.has(d.dataset.reviewItem))d.open=true;});bindReviewButtons(host);}
$('lessonToggle').onclick=()=>{state.lessonOpen=state.lessonOpen===false;save();renderHome();};
$('backHome').onclick=()=>{renderHome();showPage('home');};
$('backSection').onclick=()=>{
 if(quizOrigin==='home'){finals.back();return;}
 if(quizOrigin==='wrong'){renderWrong();showPage('wrong');return;}
 if(quizOrigin==='records'){renderRecords();return;}
 const q=currentQ();openSection(q?.sectionId||state.currentSection);
};
$('startSection').onclick=()=>{const s=getSection(state.currentSection);if(s)beginPractice(secQuestions(s.id),sectionLabel(s),'section');};
$('openSectionRecord').onclick=()=>renderRecords(secQuestions(state.currentSection).map(q=>q.id));
document.querySelectorAll('.tab[data-page]').forEach(b=>b.onclick=()=>{const name=b.dataset.page;if(name==='words'){if(location.hash!=='#words')history.pushState(null,'','#words');showPage('words');}else if(name==='home'){renderHome();showPage('home');}else if(name==='wrong'){renderWrong();showPage('wrong');}else{recordScope='all';recordSubset=null;renderRecords();}});
function makeBackup(){return {format:'deutsch-lernen:course:2',savedAt:new Date().toISOString(),items:QUESTIONS.filter(hasAnswer).map(q=>({id:q.id,stem:q.stem,choice:state.answers[q.id],answer:answerLabel(q,state.answers[q.id]),correct:grade(q,state.answers[q.id])}))};}
function mergeBackup(data){
 if(!['deutsch-lernen:course:2','deutsch-lernen:lektion8:1'].includes(data?.format)||!Array.isArray(data.items)||data.items.length>QUESTIONS.length)throw Error('请选择本网站导出的有效进度文件。');
 const seen=new Set(),incoming={};for(const item of data.items){const q=qById(item?.id),a=item?.choice;if(!q||seen.has(q.id)||!validAnswer(q,a)||(q.stem!==item.stem&&q.previousStem!==item.stem)||answerLabel(q,a)!==item.answer)throw Error('题目版本或内容不匹配，未修改记录。');seen.add(q.id);if(!hasAnswer(q))incoming[q.id]=a;}
 const next={...state,answers:{...state.answers,...incoming}};try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch{throw Error('本机存储不可用，未导入。');}state=next;window.deutschSync?.onImport(incoming);return {added:Object.keys(incoming).length,kept:seen.size-Object.keys(incoming).length};
}
$('exportAnswers').onclick=()=>{const data=makeBackup();if(!data.items.length){$('transferStatus').textContent='还没有已提交的答案。';return;}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Deutsch-Lernen-progress-'+data.savedAt.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);$('transferStatus').textContent='已请求下载 '+data.items.length+' 道题的进度。';};
$('importAnswers').onclick=()=>$('answerFile').click();
$('answerFile').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>4*1024*1024)throw Error('进度文件过大。');const r=mergeBackup(JSON.parse(await file.text()));renderStats();renderRecords();$('transferStatus').textContent='已补入 '+r.added+' 题，保留 '+r.kept+' 题。';}catch(err){$('transferStatus').textContent=err.message||'无法读取进度。';}};
renderHome();showPage(location.hash==='#words'?'words':'home');
window.addEventListener('hashchange',()=>{if(location.hash==='#words')showPage('words');else if(!$('wordsPage').hidden){renderHome();showPage('home');}});
