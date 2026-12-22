import * as E from './vocab-engine.js?v=15';
import * as Store from './word-store.js?v=15';
import {studyFaces,nounLabel,presentTable} from './word-grammar.js?v=15';
import {compoundAnnotations} from './compound-data.js?v=15';

const $=id=>document.getElementById(id);
const root=$('wordsPage'),view=$('vView'),dialog=$('vDialog'),account=window.wordAccount;
const escapeHtml=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const h=escapeHtml;
// Keep compact plural endings such as –en or ¨–er together on narrow screens.
const germanLabel=value=>h(value).replace(/(?:¨)?–[a-zäöüß]*/giu,x=>'<span class="v-plural-token">'+x+'</span>');
const types={noun:'名词',noun_m:'阳性名词',noun_f:'阴性名词',noun_n:'中性名词',verb:'动词',verb_phrase:'动词短语',noun_phrase:'名词短语',sentence:'句式',preposition:'介词',adjective:'形容词',adverb:'副词',fixed_phrase:'固定短语',separable_verb:'可分动词',modal_verb:'情态动词',noun_plural:'复数名词',pronoun:'代词',determiner:'冠词和限定词',numeral:'数词',particle:'小品词',interjection:'感叹词',conjunction:'连词',proper_name:'专名'};
const grades={again:'不认识',hard:'模糊',good:'认识',easy:'熟练'};
const familiar={new:'未学',unfamiliar:'待巩固',learning:'学习中',familiar:'熟悉',mastered:'已掌握'};
const modes={daily:'今日学习',free:'自由乱序',new:'只学新词',review:'到期复习',weak:'薄弱词'};
const dirs={'de-zh':'德 → 中','zh-de':'中 → 德',mixed:'混合'};
const sources={textbook:'课本词表',textbook_names:'课本专名',textbook_context:'课本补充',custom:'自添词汇',external:'课外词汇',class_notes:'课堂笔记'};
const icons={
 sound:'M11 5 6 9H3v6h3l5 4z M15 8a6 6 0 0 1 0 8 M18 5a10 10 0 0 1 0 14',
 book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14',
 star:'m12 2 3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4L7 14.4 2 9.4l7-1Z',
 next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',plus:'M12 5v14M5 12h14',
 close:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5L20 6',
 records:'M3 11a9 9 0 1 1 2.4 7M3 5v6h6m3-4v5l3 2',
 cloud:'M7 18a5 5 0 1 1 0-10 6.5 6.5 0 0 1 12 2 4 4 0 0 1-1 8H7z',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
 stack:'m12 2 10 5-10 5L2 7zm-10 10 10 5 10-5M2 17l10 5 10-5',
 sliders:'M3 7h3m4 0h11M3 17h10m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m7 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 eye:'M2 12Q12-3 22 12 12 27 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 cards:'M5 8h16v13H5zm-3 9V4h15M9 13h8M9 17h4',
};
const ic=(name,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const btn=(act,label,cls='',attrs='')=>'<button type="button" data-do="'+h(act)+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
const picked=(a,b)=>'aria-pressed="'+(a===b)+'"';
const unit=u=>u.startsWith('V')?'预备篇 '+u.slice(1):'Lektion '+u.slice(1);
const date=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const unitsText=c=>c.units.map(unit).join(' / ')||sources[c.sourceLayer];
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const defaults=()=>({units:[],categories:[],layers:['textbook'],starOnly:false,mode:'daily',direction:'de-zh',size:20,auto:false});
let owner,settings,rows=[],idx=Store.buildIndex([]),base,byId=new Map(),all=[],ready=false,visible=!root.hidden;
let screen='home',session=null,more=false,expanded=false,historyCount=40,busy=false,serial=0,timer,activeSync=null,syncText='',toastTimer,fetching;
let requested=false;
const syncButton=$('vSync');
document.querySelector('.topbar').append(syncButton);
root.style.setProperty('--v-land',getComputedStyle(document.querySelector('header')).backgroundImage);
const bus=window.BroadcastChannel?new BroadcastChannel('de-word-update'):null;
const isCurrent=uid=>owner===uid&&account.scope()===uid;
const settingsKey=()=> 'de-words:settings:'+owner;
function announce(text){
 if(dialog.open){let msg=$('vModalMsg');if(!msg){msg=document.createElement('p');msg.id='vModalMsg';msg.setAttribute('role','status');dialog.querySelector('.v-dialog-head').after(msg);}msg.textContent=text;return;}
 $('vTip').textContent=text;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('vTip').textContent='',4200);
}
function status(text){
 syncText=text;
 const guest=owner==='guest';
 syncButton.innerHTML=ic(guest?'user':'cloud',17)+'<span>'+h(text)+'</span>';
 syncButton.title=guest?'本机学习，登录后可同步':'学习账户与同步';
 $('vAccount').textContent='背单词 · '+(guest?'本机学习':text);
}
function scheduleSync(delay=550){
 clearTimeout(timer);if(owner!=='guest')timer=setTimeout(()=>sync(),delay);
}
function applyRows(list){
 rows=list;idx=Store.buildIndex(rows);
 all=[...(base||[]),...idx.extras];byId=new Map(all.map(c=>[c.id,c]));
}
async function refreshLocal(uid){
 const revision=serial,list=await Store.readRows(uid);
 if(!isCurrent(uid)||revision!==serial)return;
 const changed=list.length!==rows.length||list.some(r=>!rowKeys.has(r.event_id))||rows.some(r=>r.pending);
 applyRows(list);rowKeys=new Set(list.map(x=>x.event_id));
 if(visible&&!busy&&ready){
  if(screen==='study'){
   const restored=Store.replayRound(idx,idx.starts.find(r=>r.event_id===session.id));
   if(!restored){screen='home';session=null;render();}
   else if(E.currentEntry(restored)?.key!==E.currentEntry(session)?.key){stop();session=restored;render();}
   else {const was=session.revealed;const different=JSON.stringify(restored.results)!==JSON.stringify(session.results);session=was?E.reveal(restored):restored;if(different)render();}
  }else if(changed&&(screen==='home'||screen==='history'))render();
 }
}
let rowKeys=new Set();
async function sync(full=false){
 const uid=owner;if(uid==='guest'||!isCurrent(uid)||!ready)return;
 if(!navigator.onLine){status('离线 · 已存本机');return;}
 if(activeSync===uid){requested=true;return;}
 activeSync=uid;status('同步中…');
 try{
  await Store.reconcile(uid,account.request,full);
  if(!isCurrent(uid))return;
  await refreshLocal(uid);
  if(!isCurrent(uid))return;
  const n=rows.filter(x=>x.pending).length;
  status(n?n+' 条待同步':'已同步');
  if(n)requested=true;
 }catch(err){
  if(isCurrent(uid))status([400,401,403].includes(err.status)?'同步失败 · 检查账户':'已存本机 · 待同步');
 }finally{
  if(activeSync===uid){activeSync=null;if(requested){requested=false;scheduleSync();}}
 }
}
async function loadWords(){
 if(base)return;
 if(!fetching)fetching=fetch('./words.json?v=15').then(async r=>{
   if(!r.ok)throw Error('missing');const data=await r.json();
   if(!Array.isArray(data)||!data.length)throw Error('invalid');
   base=data;
 }).finally(()=>{fetching=null});
 return fetching;
}
async function init(uid,migrate=false){
 serial++;const turn=serial;owner=uid;stop();ready=false;busy=false;session=null;screen='home';rows=[];rowKeys.clear();applyRows([]);
 if(dialog.open)dialog.close();view.innerHTML='<p class="v-sub">正在打开词库…</p>';
 settings={...defaults(),...read(settingsKey(),{})};
 status(uid==='guest'?'登录并同步':'准备同步');
 try{
  await window.DLGermanSpeech?.loadLocalClips(uid);
  if(turn!==serial||!isCurrent(uid))return;
  if(migrate)await Store.takeGuest(uid);
  const list=await Store.readRows(uid);
  if(turn!==serial||!isCurrent(uid))return;
  applyRows(list);rowKeys=new Set(rows.map(x=>x.event_id));
  if(visible){await loadWords();if(turn!==serial)return;applyRows(rows);}
  ready=true;if(visible)render();
  if(uid!=='guest')scheduleSync(0);
 }catch{
  if(turn===serial){view.innerHTML='<p>词库或本机存储暂不可用，请检查浏览器的存储权限并联网重试。</p>'+btn('reload','重试','v-primary');status('暂不可用');}
 }
}
async function navigate(on){
 stop();visible=on;
 if(!on){if(dialog.open)dialog.close();return;}
 if(owner!==account.scope())return;
 screen='home';session=null;
 if(!ready||!base){await init(owner);return;}
 render();scheduleSync(50);
}
async function saveRow(row){
 const uid=owner,turn=serial;
 if(!isCurrent(uid))throw Error('account changed');
 await Store.saveLocal(uid,row);
 if(!isCurrent(uid)||turn!==serial)throw Error('scope');
 const latest=await Store.readRows(uid);
 if(!isCurrent(uid)||turn!==serial)throw Error('scope');
 applyRows(latest);rowKeys=new Set(latest.map(x=>x.event_id));
 if(uid!=='guest'){status(navigator.onLine?'等待同步':'离线 · 已存本机');scheduleSync();}
 bus?.postMessage(uid);
}
function stop(){window.DLGermanSpeech?.stop('words');}
function say(c,slow=false,example=false){
 const speech=window.DLGermanSpeech;
 if(!speech||!c){announce('德语音频组件不可用，请刷新应用。');return;}
 const text=example?c.example?.de:c.display;
 if(!text){announce('这张词卡没有例句。');return;}
 speech.speak(text,{owner:'words',slow,scope:owner,cardId:example?'':c.id,custom:!example&&c.id.startsWith('user-vocab-'),
  onStatus:(kind,detail)=>{if(kind==='error')announce(detail);}
 });
}
const filteredSource=()=>all.filter(c=>!idx.archived.has(c.id)&&(!settings.starOnly||idx.stars.has(c.id)));
function filters(){return {units:settings.units.length?settings.units:null,categories:settings.categories.length?settings.categories:null,layers:settings.layers};}
function getPlan(reset=false){
 const f=filters(),cycle=getCycle(f,reset);
 const plan=E.planSession(filteredSource(),idx.logs,{filters:f,cycleSeen:cycle.seen,size:settings.size,mode:settings.mode,direction:settings.direction});
 return {plan,cycle};
}
function getCycle(f,reset){return settings.mode==='free'&&!reset?Store.cycleFor(idx,f,settings.starOnly):{id:null,seen:[]};}
function pending(){
 const s=Store.replayRound(idx,idx.starts.at(-1));return s&&E.currentEntry(s)?s:null;
}
const sectionHead=(title,button='')=>'<div class="v-line"><h3>'+h(title)+'</h3>'+button+'</div>';
const articles={noun_m:'der',noun_f:'die',noun_n:'das'};
function chip(field,value,label){
 const values=settings[field],on=value?values.includes(value):!values.length;
 return btn('set:'+field+':'+value,(articles[value]?'<i class="v-art '+value+'">'+articles[value]+'</i>':'')+h(label),'v-chip',picked(on,true));
}
const multi=(field,map)=>Object.entries(map).map(([value,label])=>chip(field,value,label)).join('');
const segment=(field,map)=>'<div class="v-seg">'+Object.entries(map).map(([value,label])=>btn('option:'+field+':'+value,h(label),'',picked(String(settings[field]),value))).join('')+'</div>';
function home(){
 const {plan}=getPlan(),st=E.stats(all.filter(c=>!idx.archived.has(c.id)),idx.logs,{layers:'all'}),remain=pending();
 const counts=[['今日已学',st.todayCards],['累计已学',st.seen],['待复习',st.due],['已掌握',st.mastered]];
 const chosen=Object.entries(types).filter(([k],i)=>more||i<12||settings.categories.includes(k));
 const modeText={daily:'先复习到期词，再随机补充新词',free:'选中范围内随机抽取，背完一遍再重复',new:'只抽取还没有自评过的词',review:'按到期先后安排复习',weak:'复习刚开始学或上次没记牢的词'};
 const empty=plan.emptyReason==='cycle_exhausted'?'本轮词库已背完':!plan.poolSize?'当前范围没有词卡':settings.mode==='review'?'暂无到期词':settings.mode==='weak'?'暂无薄弱词':'暂无新词';
 const startNew=!!remain;
 view.innerHTML=`
 <div class="v-hero">
  <div class="v-hero-title"><h1>背单词</h1><span>大学德语 Ⅰ</span></div>
  <div class="v-numbers">${counts.map(([title,n])=>'<div><b>'+n+'</b><span>'+title+'</span></div>').join('')}</div>
 </div>
 <div class="v-tools">${btn('browse',ic('book')+'我的词库','v-tool')}${btn('history',ic('records')+'学习记录','v-tool')}${btn('add',ic('plus')+'添加词汇','v-tool')}${speechSettings('v-tool')}</div>
 ${remain?`<div class="v-continue"><div><strong>${h(modes[remain.mode])} · 上次学到第 ${remain.index+1} 张</strong><div class="v-sub">已自评 ${E.sessionSummary(remain).uniqueRated} / ${remain.initialIds.length} 个词</div></div>${btn('resume','继续学习 '+ic('next'),'v-primary')}</div>`:''}
 <div class="v-layout">
  <div class="v-panel v-range">
   <div class="v-line"><h2>${ic('stack',21)}学习范围</h2>${btn('reset',ic('reset',15)+'重置','v-link')}</div>
   ${sectionHead('单元','<small>可多选</small>')}
   <div class="v-chips v-units">${chip('units','','全部单元')}${btn('pre',('预备篇'+(settings.units.some(x=>x.startsWith('V'))?' · '+settings.units.filter(x=>x.startsWith('V')).length:''))+' '+ic('down',14),'v-chip', 'aria-expanded="'+expanded+'" '+picked(settings.units.some(u=>u.startsWith('V')),true))}${multi('units',Object.fromEntries(E.UNITS.slice(6).map(x=>[x,x])))}</div>
   ${expanded?`<div class="v-chips v-pre">${btn('vall','预备篇全部','v-chip',picked(settings.units.filter(x=>x.startsWith('V')).length,6))}${multi('units',Object.fromEntries(E.UNITS.slice(0,6).map(x=>[x,x])))}</div>`:''}
   ${sectionHead('词性与表达','<small>可多选</small>')}
   <div class="v-chips v-tags">${chip('categories','','全部类型')}${multi('categories',Object.fromEntries(chosen))}${btn('more',(more?'收起':'更多')+ic('down',14),'v-link '+(more?'v-up':''),'aria-expanded="'+more+'"')}</div>
   <div class="v-source">${btn('sources','<strong>词汇来源</strong><span>'+h(settings.layers.map(k=>sources[k]).join('、')||'未选择')+'</span>'+ic('right'),'v-source-btn')}
   ${btn('stars',ic('star',17)+'仅背收藏词 <small>'+idx.stars.size+'</small>','v-link v-star-toggle',picked(settings.starOnly,true))}</div>
  </div>
  <div class="v-panel v-config">
   <div class="v-line"><h2>${ic('sliders',21)}本轮设置</h2></div>
   <label for="vMode">学习模式</label>
   <select id="vMode">${Object.entries(modes).map(([v,l])=>'<option value="'+v+'" '+(settings.mode===v?'selected':'')+'>'+l+'</option>').join('')}</select>
   <div class="v-sub">${modeText[settings.mode]}</div>
   ${sectionHead('背诵方向')}${segment('direction',dirs)}
   ${sectionHead('每轮词数')}${segment('size',{10:10,20:20,30:30,50:50})}
   <div class="v-plan"><div class="v-line">${btn('configure',ic('sliders',14)+h(modes[settings.mode])+' · '+h(dirs[settings.direction]),'v-mobile-label')}<span>选中 <b>${plan.poolSize}</b> 词</span><span>${plan.initialIds.length?'本轮 <b>'+plan.initialIds.length+'</b> 词':empty}</span></div>
   ${btn(plan.emptyReason==='cycle_exhausted'?'restart':'start',(plan.emptyReason==='cycle_exhausted'?'重新乱序':startNew?'开始新一轮':'开始学习')+' '+ic('next',20),'v-primary',plan.emptyReason&&plan.emptyReason!=='cycle_exhausted'?'disabled':'')}</div>
  </div>
 </div>`;
 $('vMode').onchange=ev=>{settings.mode=ev.target.value;remember();};
}
function remember(){write(settingsKey(),settings);render();}
function setScreen(next){stop();screen=next;render();window.scrollTo(0,0);}
function subNav(title,extra=''){return '<div class="v-subnav">'+btn('home',ic('back')+'背单词','v-link')+'<h2>'+h(title)+'</h2><div>'+extra+'</div></div>';}
const starButton=c=>btn('star:'+c.id,ic('star',21),'v-star v-icon',picked(idx.stars.has(c.id),true)+' aria-label="'+(idx.stars.has(c.id)?'取消收藏':'收藏')+'"');
const speechSettings=(cls='v-link')=>'<button type="button" class="'+cls+'" data-speech-settings>'+ic('sliders',16)+'发音设置</button>';
const soundButton=(c,slow=false)=>btn((slow?'slow:':'say:')+c.id,slow?'慢速':ic('sound',21),slow?'v-link':'v-icon v-speaker','aria-label="'+(slow?'慢速朗读':'德语发音')+'"');
const textRow=(label,value)=>value?'<div class="v-info"><span>'+h(label)+'</span><div>'+h(value)+'</div></div>':'';
const caseLabel={Akk:'Akk. 第四格',Dat:'Dat. 第三格',Dir:'方向补足语',Sit:'情境补足语',Adj:'形容词补足语'};
function presentMarkup(c){
 if(c.pos!=='verb')return '';
 const table=presentTable(c,base||[]);
 if(!table)return '<div class="v-conjugation"><div class="v-conj-head">现在时变位 · Präsens</div><p class="v-sub">暂未录入可核对的变位，避免显示不准确的词形。</p></div>';
 const formHtml=({text,highlight})=>highlight?h(text.slice(0,highlight[0]))+'<mark class="v-conj-mark">'+h(text.slice(highlight[0],highlight[1]))+'</mark>'+h(text.slice(highlight[1])):h(text);
 return '<div class="v-conjugation"><div class="v-conj-head">'+h(table.title)+'</div><table class="v-conj-table" aria-label="'+h(table.title)+'"><tbody>'+table.rows.map(r=>'<tr><th scope="row">'+h(r.person)+'</th><td lang="de">'+formHtml(r)+'</td></tr>').join('')+'</tbody></table>'+(table.note?'<p class="v-conj-note">'+h(table.note)+'</p>':'')+'</div>';
}
function perfectMarkup(c){
 const v=c.pos==='verb'&&c.verbForms;
 if(!v?.partizip2||!v?.perfektAux||v.konjunktivII3&&c.display==='möchte / möchten')return '';
 const aux=String(v.perfektAux).replace(/\s*\/\s*/g,' / ');
 const modal=['können','müssen','dürfen','wollen','sollen','mögen'].includes(c.display);
 return '<div class="v-conjugation"><div class="v-conj-head">现在完成时 · Perfekt</div><div class="v-perfect"><span>助动词 <b lang="de">'+h(aux)+'</b></span><span>Partizip II <b lang="de">'+h(v.partizip2)+'</b></span></div>'+(modal?'<p class="v-conj-note">情态动词单独使用时为此分词；和其他动词的不定式连用时通常使用双不定式。</p>':aux.includes('/')?'<p class="v-conj-note">助动词须根据实际用法选择。</p>':'')+'</div>';
}
function presentNotes(c){
 const note=String(c.grammarNotes||'');
 // The present table and Perfekt summary are separate; no Präteritum paradigm.
 return note.replace(/常用变位：[^。]*。/g,'').trim();
}
function compoundMarkup(c){
 const a=compoundAnnotations[c.id];
 if(!a)return '';
 const title=a.kind==='particle'?'可分动词构词':c.pos==='noun'||c.pos==='noun_phrase'?'复合词拆解':'构词拆解';
 const labels=a.parts.map(p=>p.connector?(p.surface==='-'?'-':'-'+p.surface+'-'):p.surface);
 const parts=a.parts.map(p=>{
  if(p.connector)return '<li class="v-comp-link"><span lang="de">'+h(p.surface==='-'?'-':'-'+p.surface+'-')+'</span><span>'+ (p.surface==='-'?'连字符':'连接成分（Fugenelement）')+'</span></li>';
  const w=p.word,n=w.pos==='noun'?nounLabel(w,null,true):{text:w.display,notes:[]};
  const form=(w.lemma||w.display).replace(/-$/,'');
  const altered=p.surface.toLowerCase()!==form.toLowerCase();
  return '<li class="v-comp-part"><div class="v-comp-lex"><strong lang="de">'+germanLabel(n.text)+'</strong><small>'+h(w.posZh)+'</small>'+n.notes.map(x=>'<small>'+h(x)+'</small>').join('')+(altered?'<small>词中形式：<span lang="de">'+h(p.surface)+'</span></small>':'')+'</div><span>'+h(w.zh)+'</span></li>';
 }).join('');
 return '<section class="v-compound" aria-label="'+h(title)+'"><div class="v-comp-title">'+h(title)+'</div><p class="v-comp-split" lang="de">'+labels.map(x=>'<span>'+h(x)+'</span>').join('<span class="v-comp-plus" aria-hidden="true">+</span>')+'</p><ul class="v-comp-list">'+parts+'</ul>'+(a.genderNote?'<p class="v-comp-note">'+h(a.genderNote)+'</p>':'')+(a.note?'<p class="v-comp-note">'+h(a.note)+'</p>':'')+(a.kind==='particle'?'<p class="v-comp-note">小品词与动词分开记忆；整体含义以本词释义为准。</p>':'')+'</section>';
}
function details(c){
 const g=c.government||{};
 const plus=(g.nominalComplements||[]).map(x=>(caseLabel[x.case]||x.case)+(x.optional?'（可选）':''));
 const prep=(g.prepositionalComplements||[]).map(x=>x.preposition+' + '+(caseLabel[x.case]||x.case)+(x.optional?'（可选）':''));
 const refl=(g.reflexiveComplements||[]).map(x=>x.pronoun+' '+(caseLabel[x.case]||x.case));
 const notes=[...plus,...prep,...refl,...(g.otherComplements||[]).map(v=>caseLabel[v]||v)];
 // Noun article and plural are now in the revealed heading; no duplicate rows.
 const lines=compoundMarkup(c)+presentMarkup(c)+perfectMarkup(c)+textRow('支配格',g.prepositionCases?.map(v=>caseLabel[v]||v).join(' / '))+textRow('搭配',notes.join(' · '))+textRow('用法',presentNotes(c));
 return !lines&&!c.example?.de?'':'<div class="v-details">'+lines+(c.example?.de?'<div class="v-example"><div lang="de">'+h(c.example.de)+'</div>'+btn('example:'+c.id,ic('sound',16)+'朗读例句','v-link','aria-label="朗读德语例句"')+'<details><summary>查看例句翻译</summary>'+h(c.example.zh)+'</details></div>':'')+'</div>';
}
const nounNotes=notes=>notes.length?'<div class="v-noun-notes">'+notes.map(n=>'<span>'+h(n)+'</span>').join(' · ')+'</div>':'';
function study(){
 const item=E.currentEntry(session);
 if(!item){screen='summary';summary();return;}
 const c=byId.get(item.cardId),revealed=session.revealed;
 const de=item.direction==='de-zh',sum=E.sessionSummary(session);
 if(!c){view.innerHTML=subNav('背单词')+'本词卡暂不可用。'+btn('skip','跳过','v-link');return;}
 const {front,back,notes}=studyFaces(c,session,item.direction);
 const controls=(de||revealed)?'<div class="v-sound">'+soundButton(c)+soundButton(c,true)+speechSettings()+'</div>':'';
 view.innerHTML=`<div class="v-study">
  ${subNav(modes[session.mode],btn('auto',ic('sound',17)+'自动朗读','v-link v-auto',picked(settings.auto,true)))}
  <div class="v-line v-meter"><span>${sum.uniqueRated} / ${sum.planned} 词</span><span>${item.attempt===2?'再记一次 · ':''}${dirs[item.direction]}</span></div>
  <progress value="${sum.attempts+sum.skipped}" max="${session.queue.length}"></progress>
  <div class="v-panel v-face">
   <div class="v-line"><span class="v-sub">${h(unitsText(c))} · ${h(c.posZh)}</span>${starButton(c)}</div>
   <div class="v-prompt ${revealed?'v-open':''}">
    <div class="v-word ${front.length>22?'v-long':''}" lang="${de?'de':'zh-CN'}">${de&&revealed&&c.pos==='noun'?germanLabel(front):h(front)}</div>
    ${de&&revealed?nounNotes(notes):''}
    ${de?controls:''}
    ${revealed?`<div class="v-meaning ${!de?'v-de':''}" lang="${de?'zh-CN':'de'}">${!de&&c.pos==='noun'?germanLabel(back):h(back)}</div>${!de?nounNotes(notes)+controls:''}`:''}
   </div>
   ${revealed?details(c):btn('reveal',ic('eye',21)+(de?'查看释义':'查看德语'),'v-reveal')}
  </div>
  ${revealed?'<div class="v-grades">'+E.RATINGS.map((key,i)=>{
    const predicted=E.schedule(idx.progress[c.id],{cardId:c.id,id:item.key,at:Math.max(Date.now(),idx.progress[c.id]?.lastAt||0),rating:key});
    const distance=Math.max(0,predicted.dueAt-Date.now());
    const when=distance>=86400000-1000?Math.round(distance/E.DAY)+' 天':distance>=3600000?Math.round(distance/3600000)+' 小时':Math.max(1,Math.round(distance/60000))+' 分钟';
    return btn('grade:'+key,'<b>'+grades[key]+'</b><small>'+when+'</small>','v-grade v-'+key);
  }).join('')+'</div>':''}
  <div class="v-line v-foot">${btn('home','稍后继续','v-link')}${btn('skip','跳过 '+ic('next',16),'v-link')}</div></div>`;
}
function summary(){
 const s=E.sessionSummary(session);
 const last=new Map(session.results.filter(x=>x.rating).map(x=>[x.cardId,x.rating]));
 view.innerHTML='<div class="v-study">'+subNav('本轮回顾')+
 '<div class="v-panel v-summary"><h1>本轮结束</h1><p>已自评 '+s.uniqueRated+' 词 · 重练 '+s.retries+' 次 · 跳过 '+s.skipped+' 次</p><div class="v-grades">'+
 E.RATINGS.map(x=>'<div class="v-grade v-'+x+'"><b>'+s.finalRatings[x]+'</b><small>'+grades[x]+'</small></div>').join('')+
 '</div><div class="v-end">'+btn('home','调整范围','v-tool')+btn('again','再来一轮 '+ic('next'),'v-primary')+'</div></div><div class="v-panel v-list">'+session.initialIds.map(id=>byId.has(id)?listing(byId.get(id),grades[last.get(id)]||'已跳过'):'').join('')+'</div></div>';
}
let browseFilter='selected',search='',shown=40;
function listing(c,label,subtext=''){
 return '<div class="v-item">'+btn('detail:'+c.id,'<span><strong lang="de">'+h(c.display)+'</strong><small>'+h(subtext||unitsText(c)+' · '+c.posZh)+'</small></span><span class="v-meta">'+h(label)+'</span>','v-entry')+starButton(c)+'</div>';
}
function browse(){
 const options={selected:'当前范围',all:'全部词汇',stars:'我的收藏',extra:'我的添加',archived:'已停用'};
 view.innerHTML='<div class="v-study">'+subNav('我的词库',btn('add',ic('plus')+'添加','v-link'))+
 '<div class="v-panel"><div class="v-find"><label>'+ic('search')+'<input id="vSearch" type="search" aria-label="搜索词汇" value="'+h(search)+'" placeholder="搜索德语或中文"></label><select aria-label="词库范围" id="vListFilter">'+Object.entries(options).map(([x,l])=>'<option value="'+x+'" '+(browseFilter===x?'selected':'')+'>'+l+'</option>').join('')+'</select></div><div id="vResults"></div></div></div>';
 $('vSearch').oninput=event=>{search=event.target.value;shown=40;results();};
 $('vListFilter').onchange=event=>{browseFilter=event.target.value;shown=40;results();};
 results();
}
function results(){
 const cs=browseFilter==='selected'?filteredSource():all.filter(c=>browseFilter==='archived'?idx.archived.has(c.id):!idx.archived.has(c.id)&&(browseFilter==='stars'?idx.stars.has(c.id):browseFilter==='extra'?c.id.startsWith('user-vocab-'):true));
 const matches=E.filterCards(cs,{...(browseFilter==='selected'?filters():{layers:'all'}),query:search});
 $('vResults').innerHTML='<p class="v-sub">共 '+matches.length+' 词 · 点击词条查看释义和学习记录</p>'+matches.slice(0,shown).map(c=>listing(c,familiar[E.familiarity(E.progressFor(idx.progress,c.id))])).join('')+(matches.length>shown?btn('load','显示更多','v-tool'):'');
}
function historyView(){
 const list=idx.logs.slice().reverse().filter(x=>byId.has(x.cardId));
 view.innerHTML='<div class="v-study">'+subNav('学习记录')+'<div class="v-panel"><div class="v-line"><h3>背词自评</h3><small>'+list.length+' 次</small></div>'+
 (list.length?list.slice(0,historyCount).map(x=>listing(byId.get(x.cardId),grades[x.rating],date(x.at)+' · '+dirs[x.direction]+(x.attempt===2?' · 重练':''))).join(''):'<p class="v-sub">还没有背词记录。翻卡后选择熟悉程度，这里会保留每次自评。</p>')+
 (list.length>historyCount?btn('moreHistory','显示更多','v-tool'):'')+'</div></div>';
}
function modal(title,body){
 dialog.innerHTML='<div class="v-line v-dialog-head"><h2 id="vTitle">'+h(title)+'</h2>'+btn('close',ic('close',20),'v-icon','aria-label="关闭"')+'</div>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function detail(id){
 const c=byId.get(id);if(!c)return;
 const past=E.cardHistory(idx.logs,id).reverse(),p=idx.progress[id];
 const display=c.pos==='noun'?nounLabel(c,null,true):{text:c.display,notes:[]};
 const speech=window.DLGermanSpeech,custom=id.startsWith('user-vocab-')&&!speech?.hasAudio(c.display);
 const localAudio=custom?'<div class="v-audio-local"><strong>本机音频</strong><p class="v-sub">'+(speech?.localHas(owner,id,c.display)?'已添加音频。':'尚未收录该词的内置音频。')+' 可添加不超过 3 MB 的 MP3、M4A 或 WAV。仅存本机，不同步。</p><input id="vLocalAudio" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" aria-label="添加本机词汇音频">'+(speech?.localHas(owner,id,c.display)?'<button id="vRemoveAudio" type="button" class="v-link">删除本机音频</button>':'')+'</div>':'';
 modal('词卡详情','<div class="v-line"><span class="v-sub">'+h(unitsText(c))+' · '+h(c.posZh)+(c.units.length?' · '+h(sources[c.sourceLayer]):'')+'</span>'+starButton(c)+'</div>'+
 '<div class="v-center"><strong lang="de">'+germanLabel(display.text)+'</strong>'+nounNotes(display.notes)+'<div class="v-sound">'+soundButton(c)+soundButton(c,true)+speechSettings()+'</div><p>'+h(c.zh)+'</p></div>'+localAudio+details(c)+
 (p?'<h3>下次复习 · '+(E.isDue(p)?'已到期':date(p.dueAt))+'</h3>':'')+
 '<details class="v-past"><summary>历次自评（'+past.length+'）</summary>'+past.map(x=>'<div class="v-line v-sub">'+date(x.at)+' · '+dirs[x.direction]+'<b>'+grades[x.rating]+'</b></div>').join('')+'</details>'+
 (id.startsWith('user-vocab-')?btn('archive:'+id,idx.archived.has(id)?'恢复此词':'停用此词，保留历史记录','v-link'):''));
 dialog.dataset.card=id;
 if(custom){
  const scope=owner, input=$('vLocalAudio'),remove=$('vRemoveAudio');
  if(input)input.onchange=async()=>{
   const file=input.files?.[0];if(!file)return;
   input.disabled=true;
   try{
    await speech.setLocalClip(scope,id,c.display,file);
    if(owner===scope&&dialog.open&&dialog.dataset.card===id){detail(id);announce('本机音频已保存。');}
   }catch(e){if(owner===scope&&dialog.open)announce(e.message||'保存音频失败');}
   finally{input.disabled=false;}
  };
  if(remove)remove.onclick=async()=>{try{await speech.removeLocalClip(scope,id);if(owner===scope&&dialog.open&&dialog.dataset.card===id){detail(id);announce('本机音频已删除。');}}catch(e){if(owner===scope&&dialog.open)announce(e.message||'删除失败');}};
 }
}
function sourcePicker(){
 const counts=Object.fromEntries(Object.keys(sources).map(s=>[s,all.filter(c=>c.sourceLayer===s&&!idx.archived.has(c.id)).length]));
 modal('词汇来源','<form id="vSources">'+Object.entries(sources).map(([s,name])=>'<label class="v-tick"><input type="checkbox" name="layer" value="'+s+'" '+(settings.layers.includes(s)?'checked':'')+'>'+name+'<small>'+counts[s]+' 词</small></label>').join('')+
 '<p class="v-sub">课外词汇和课堂笔记可在「添加词汇」中自行录入。选择后才纳入学习范围。</p><p role="alert" id="vSrcError"></p><button class="v-primary">确定</button></form>');
 $('vSources').onsubmit=ev=>{ev.preventDefault();const a=new FormData(ev.target).getAll('layer');if(!a.length){$('vSrcError').textContent='请至少选择一个来源。';return;}settings.layers=a;dialog.close();remember();};
}
function addWord(){
 const opts=map=>Object.entries(map).map(([x,l])=>'<option value="'+x+'">'+h(l)+'</option>').join('');
 modal('添加词汇',`<form id="vAdd">
  <label>德语<input required name="de" lang="de" maxlength="280" placeholder="名词请带上冠词" autocomplete="off"></label>
  <label>中文释义<input required name="zh" maxlength="500" autocomplete="off"></label>
  <div class="v-pair"><label>词性<select name="pos">${opts(Object.fromEntries(Object.entries(types).filter(([x])=>!x.startsWith('noun_')||x==='noun_phrase').filter(([x])=>!['separable_verb','modal_verb'].includes(x))))}</select></label>
  <label>所属单元<select name="unit"><option value="">不限单元</option>${opts(Object.fromEntries(E.UNITS.map(x=>[x,unit(x)])))}</select></label></div>
  <label id="vPl">名词复数（选填）<input name="plural" maxlength="150" placeholder="例如 Bücher"></label>
  <label>来源<select name="source">${opts({custom:sources.custom,external:sources.external,class_notes:sources.class_notes})}</select></label>
  <label class="v-tick"><input type="checkbox" name="include">同时启用这个词汇来源</label>
  <p id="vAddError" role="alert"></p><button type="submit" class="v-primary">保存到我的词库</button>
 </form>`);
 const form=$('vAdd');
 if(settings.units.length===1)form.elements.unit.value=settings.units[0];
 form.elements.pos.onchange=()=>{$('vPl').hidden=form.elements.pos.value!=='noun';};
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const data=Object.fromEntries(new FormData(form)),de=data.de.trim(),art=de.match(/^(der|die|das)\s/i)?.[1].toLowerCase();
  if(data.pos==='noun'&&!art){$('vAddError').textContent='请在名词前填写 der、die 或 das。';return;}
  const uuid=crypto.randomUUID(),isN=data.pos==='noun';
  const input={de,zh:data.zh,pos:data.pos,posZh:types[data.pos],units:data.unit?[data.unit]:[],sourceLayer:data.source,article:isN?art:null,gender:isN?[{der:'m',die:'f',das:'n'}[art]]:[],plural:isN&&data.plural.trim()?[data.plural.trim()]:[]};
  const result=E.addCustomCards(all,[input],{idFactory:()=>uuid});
  if(!result.accepted.length){$('vAddError').textContent=result.invalid[0]?.reason||'这个词和释义已收录，请检查我的词库。';return;}
  busy=true;
  try{
   const c=result.accepted[0];delete c.senses;
   await saveRow(Store.make('custom',c,uuid));
   if(data.include&&!settings.layers.includes(data.source)){settings.layers.push(data.source);write(settingsKey(),settings);}
   dialog.close();browseFilter='extra';search='';render();announce(settings.layers.includes(data.source)?'已添加到我的词库':'已保存，可在词汇来源中启用。');
  }catch{$('vAddError')&&($('vAddError').textContent='保存失败，请检查设备存储空间。');}
  finally{busy=false;}
 };
}
function render(){
 if(!visible||!ready)return;
 root.classList.toggle('v-dashboard',screen==='home');
 if(screen==='study')study();else if(screen==='summary')summary();else if(screen==='browse')browse();else if(screen==='history')historyView();else home();
}
function autoRead(){
 const q=session&&E.currentEntry(session);if(!settings.auto||!q||!byId.get(q.cardId))return;
 if((q.direction==='de-zh'&&!session.revealed)||(q.direction==='zh-de'&&session.revealed))say(byId.get(q.cardId));
}
async function begin(reset=false){
 const unfinished=pending();
 if(unfinished&&!confirm('开始新一轮后，上轮已自评的词仍保留记录，未完成的队列将结束。继续吗？'))return;
 const {plan,cycle}=getPlan(reset);
 if(!plan.queue.length){setScreen('home');announce(plan.emptyReason==='cycle_exhausted'?'所选范围已背完，可重新乱序。':'该范围暂时没有可学词，试试自由乱序。');return;}
 const row=Store.startRow(plan,cycle.id||plan.id,settings.starOnly);
 await saveRow(row);session=Store.replayRound(idx,row);setScreen('study');autoRead();
}
async function dispatch(act,target){
 const [cmd,arg,value]=act.split(':');
 switch(cmd){
  case 'reload':await init(owner);return;
  case 'close':dialog.close();return;
  case 'home':session=null;setScreen('home');return;
  case 'option':settings[arg]=arg==='size'?Number(value):value;remember();return;
  case 'set':{
   let a=settings[arg];settings[arg]=!value?[]:a.includes(value)?a.filter(k=>k!==value):[...a,value];remember();return;
  }
  case 'pre':expanded=!expanded;render();return;
  case 'vall':{
   const exclude=settings.units.filter(x=>!x.startsWith('V'));
   settings.units=settings.units.length-exclude.length===6?exclude:[...exclude,...E.UNITS.slice(0,6)];remember();return;
  }
  case 'more':more=!more;render();return;
  case 'stars':settings.starOnly=!settings.starOnly;remember();return;
  case 'configure':view.querySelector('.v-config').scrollIntoView({block:'center'});return;
  case 'reset':settings={...defaults(),auto:settings.auto};more=expanded=false;remember();return;
  case 'sources':sourcePicker();return;
  case 'browse':browseFilter='selected';search='';shown=40;setScreen('browse');return;
  case 'history':historyCount=40;setScreen('history');return;
  case 'moreHistory':historyCount+=40;historyView();return;
  case 'load':shown+=40;results();return;
  case 'detail':detail(arg);return;
  case 'add':addWord();return;
  case 'archive':
   await saveRow(Store.make('archive',{cardId:arg,on:!idx.archived.has(arg)}));dialog.close();render();return;
  case 'star':{
   const on=!idx.stars.has(arg);await saveRow(Store.make('star',{cardId:arg,on}));
   target.setAttribute('aria-pressed',String(on));target.setAttribute('aria-label',on?'取消收藏':'收藏');
   if(screen==='browse')results();else if(screen!=='study')render();return;
  }
  case 'say':case 'slow':say(byId.get(arg),cmd==='slow');return;
  case 'example':say(byId.get(arg),false,true);return;
  case 'auto':settings.auto=!settings.auto;remember();if(settings.auto){const q=E.currentEntry(session);if(q&&(q.direction==='de-zh'||session.revealed))say(byId.get(q.cardId));}else stop();return;
  case 'resume':{
   session=pending();
   if(session){
    const saved=idx.starts.at(-1).payload;
    settings={...settings,mode:session.mode,direction:session.direction,size:session.size,
     units:session.filters.units||[],categories:session.filters.categories||[],layers:session.filters.layers,starOnly:!!saved.starOnly};
    write(settingsKey(),settings);setScreen('study');autoRead();
   }else render();return;
  }
  case 'start':case 'again':case 'restart':await begin(cmd==='restart');return;
  case 'reveal':session=E.reveal(session);render();autoRead();requestAnimationFrame(()=>{const word=view.querySelector('.v-prompt');if(word&&word.getBoundingClientRect().top<0)word.scrollIntoView({block:'start'});});return;
  case 'grade':case 'skip':{
   const q=E.currentEntry(session);if(!q||cmd==='grade'&&!session.revealed)return;
   const now=Date.now(),s=session;
   const event=cmd==='grade'?E.rateSession(s,[],arg,now).event:{cardId:q.cardId,sessionId:s.id,attempt:q.attempt,direction:q.direction};
   await saveRow(Store.make(cmd==='grade'?'rating':'skip',event,q.key,now));
   if(screen!=='study'||session!==s)return;
   session=Store.replayRound(idx,idx.starts.find(r=>r.event_id===s.id));
   stop();window.scrollTo(0,0);render();autoRead();return;
  }
 }
}
syncButton.onclick=()=>{$('syncDialog').showModal();};
dialog.addEventListener('close',()=>{stop();dialog.replaceChildren();});
root.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-do]');if(!b||busy||b.disabled)return;
 busy=true;
 try{await dispatch(b.dataset.do,b);}
 catch(err){
  if(err.name==='ConstraintError'){await refreshLocal(owner);session=pending();setScreen(session?'study':'home');announce('其他页面已记录本次自评，已刷新进度。');}
  else announce('本次操作没有完成，请检查本机存储或刷新重试。');
 }finally{busy=false;if(ready)refreshLocal(owner).catch(()=>{});}
});
document.addEventListener('keydown',ev=>{
 if(!visible||screen!=='study'||dialog.open||$('syncDialog').open||$('speechDialog')?.open||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;
 const key=ev.key;
 if(ev.target?.tagName==='BUTTON'&&(key===' '||key==='Enter'))return;
 const action=key===' '&&!session.revealed?'reveal':session.revealed&&/^[1-4]$/.test(key)?'grade:'+E.RATINGS[Number(key)-1]:null;
 if(action){ev.preventDefault();view.querySelector('[data-do="'+action+'"]')?.click();}
});
bus?.addEventListener('message',ev=>{if(ev.data===owner)refreshLocal(owner).catch(()=>{});});
window.addEventListener('online',()=>{if(owner!=='guest')sync(true);});
window.addEventListener('offline',()=>{if(owner!=='guest')status('离线 · 已存本机');});
window.addEventListener('focus',()=>{if(visible||rows.some(r=>r.pending))scheduleSync(75);});
window.addEventListener('pagehide',stop);
setInterval(()=>{if(document.hidden)return;if(!visible){if(rows.some(r=>r.pending))scheduleSync(100);return;}if(screen==='home'&&!dialog.open&&document.activeElement===document.body)render();if(owner!=='guest')sync();},60000);
window.vocab={navigate,account:init,sync};

init(account.scope());
