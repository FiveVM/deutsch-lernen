// Presentation only. Keep card IDs, recorded text, filters and audio keys unchanged.
const genders={noun_m:'der',noun_f:'die',noun_n:'das'};
const persons=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
const nounPrefix=/^(?:(?:\(?(?:der|die|das)\)?)(?:\s*\/\s*\(?(?:der|die|das)\)?)*\s+)/i;
const cleanNoun=s=>String(s??'').trim().replace(nounPrefix,'');
export function singleGender(categories){
 return Array.isArray(categories)&&categories.length===1?genders[categories[0]]||null:null;
}
function nounParts(card,categories){
 const noun=cleanNoun(card.lemma||card.display)||cleanNoun(card.display);
 const recorded=String(card.article||card.display.match(nounPrefix)?.[0]||'').trim().replace(/[()]/g,'');
 const only=singleGender(categories),available=recorded.split('/').map(s=>s.trim());
 // In a one-gender round, use that gender even for nouns with multiple valid articles.
 const chosen=only&&available.includes(only)?only:recorded;
 return {noun,chosen,recorded,only:!!only&&available.includes(only)};
}
const vowels={a:'ä',o:'ö',u:'ü',A:'Ä',O:'Ö',U:'Ü'};
export function pluralNotation(noun,plural){
 if(plural===noun)return {short:'–',expanded:false};
 if(plural.startsWith(noun))return {short:'–'+plural.slice(noun.length),expanded:false};
 // German textbook notation: ¨–er / ¨–e / ¨– for umlaut + plural suffix.
 for(let i=noun.length-1;i>=0;i--){
  const replacement=vowels[noun[i]];
  if(!replacement)continue;
  const transformed=noun.slice(0,i)+replacement+noun.slice(i+1);
  if(plural.startsWith(transformed))return {short:'¨–'+plural.slice(transformed.length),expanded:true};
 }
 return {short:plural,expanded:false}; // Stem-replacing or otherwise irregular plural: write it out.
}
export function nounLabel(card,categories,revealed){
 const {noun,chosen,recorded,only}=nounParts(card,categories);
 if(!revealed)return {text:(only?chosen+' ':'')+noun,notes:[]};
 const singular=(chosen?chosen+' ':'')+noun;
 const plural=Array.isArray(card.plural)?card.plural.filter(p=>typeof p==='string'&&p.trim()).map(p=>p.trim()):[];
 let suffix,notes=[];
 if(card.pluralStatus==='plural_only_in_textbook'){suffix='（本课仅列复数）';}
 else if(card.pluralStatus==='usually_singular'&&!plural.length){suffix='（通常用单数）';}
 else if(card.pluralStatus==='adjectival_declension'){
  suffix=plural.length?', '+plural.join(' / '):'（按形容词变格）';if(plural.length)notes.push('按形容词变格');
 }else if(plural.length){
  const abbreviated=plural.map(p=>pluralNotation(noun,p));
  suffix=', '+abbreviated.map(p=>p.short).join(' / ');
  if(abbreviated.some(p=>p.expanded))notes.push('完整复数：'+plural.join(' / '));
  if(card.pluralStatus==='plural_or_singular')notes.push('单数和复数形式相同');
 }else suffix='（复数未录入）';
 if(only&&recorded!==chosen)notes.push('也可用 '+recorded.split('/').filter(a=>a!==chosen).join(' / '));
 return {text:singular+suffix,notes};
}
export function studyFaces(card,session,direction){
 const reveal=session.revealed,de=direction==='de-zh';
 const german=card.pos==='noun'?nounLabel(card,session.filters?.categories,reveal):{text:card.display,notes:[]};
 return {front:de?german.text:card.zh,back:reveal?(de?card.zh:german.text):null,notes:reveal?german.notes:[]};
}
const modalForms={
 können:['kann','kannst','kann','können','könnt','können'],
 müssen:['muss','musst','muss','müssen','müsst','müssen'],
 dürfen:['darf','darfst','darf','dürfen','dürft','dürfen'],
 wollen:['will','willst','will','wollen','wollt','wollen'],
 sollen:['soll','sollst','soll','sollen','sollt','sollen'],
 mögen:['mag','magst','mag','mögen','mögt','mögen']
};
const exactForms={
 sein:{forms:['bin','bist','ist','sind','seid','sind'],note:'sein 的六组形式需单独记忆。',indices:[0,1,2,3,4,5]},
 haben:{forms:['habe','hast','hat','haben','habt','haben'],note:'du、er/sie/es 的词干缩短。',indices:[1,2]},
 wissen:{forms:['weiß','weißt','weiß','wissen','wisst','wissen'],note:'wissen 的单数词干为 weiß；ich 和 er/sie/es 同形。',indices:[0,1,2]},
 tun:{forms:['tue','tust','tut','tun','tut','tun'],note:'tun 的不定式以 -n 结尾。',indices:[]}
};
// Map of the stem changes attested in the textbook corpus, not guesses based on
// past tense. Separable prefixes are independently appended to finite verbs.
const changedStems={
 nehmen:['nimm','e → i（nehm → nimm）'],sprechen:['sprich','e → i'],lesen:['lies','e → ie'],
 fahren:['fähr','a → ä'],laufen:['läuf','au → äu'],fangen:['fäng','a → ä'],
 schlafen:['schläf','a → ä'],sehen:['sieh','e → ie'],behalten:['behält','a → ä'],
 essen:['iss','e → i'],laden:['läd','a → ä'],empfehlen:['empfiehl','e → ie'],
 helfen:['hilf','e → i'],gefallen:['gefäll','a → ä'],geben:['gib','e → i'],
 raten:['rät','a → ä'],waschen:['wäsch','a → ä']
};
const full=(s)=>[0,s.length];
function changedSpan(stem,changed){
 let start=0,end=0;
 while(start<stem.length&&start<changed.length&&stem[start]===changed[start])start++;
 while(end<stem.length-start&&end<changed.length-start&&stem[stem.length-1-end]===changed[changed.length-1-end])end++;
 return [start,changed.length-end];
}
const sibilant=s=>/[sßxz]$/i.test(s);
function regular(base,third){
 const stem=base.endsWith('en')?base.slice(0,-2):base.endsWith('n')?base.slice(0,-1):'';
 if(!stem)return null;
 const inserted=third===stem+'et'||/[td]$/.test(stem);
 const el=base.endsWith('eln'),s=sibilant(stem);
 const first=el?stem.slice(0,-2)+'le':stem+'e';
 const forms=[first,stem+(inserted?'est':s?'t':'st'),stem+(inserted?'et':'t'),base,stem+(inserted?'et':'t'),base];
 let highlights={},notes=[];
 if(el){highlights[0]=full(first);notes.push('-eln：ich 形式常省去词干中的 e。');}
 if(inserted){for(const i of [1,2,4])highlights[i]=[stem.length,stem.length+1];notes.push('词干后加 e，再加人称词尾。');}
 if(s&&!inserted){highlights[1]=[stem.length,stem.length+1];notes.push('词干末尾为 s、ß、x 或 z：du 只加 -t。');}
 return {stem,forms,highlights,notes};
}
export function presentTable(c,catalog=[]){
 if(c.pos!=='verb')return null;
 const reference=c.verbForms?c:catalog.find(x=>x.pos==='verb'&&x.display===c.display&&x.verbForms);
 if(!reference)return null;
 const v=reference.verbForms;
 if(v.konjunktivII3&&reference.display==='möchte / möchten'){
  const forms=['möchte','möchtest','möchte','möchten','möchtet','möchten'];
  return {title:'常用表达 · möchte / möchten',note:'表达现在的愿望；词形属于 mögen 的第二虚拟式，不是直陈式现在时。',rows:forms.map((text,i)=>({person:persons[i],text,highlight:i<3?full(text):null}))};
 }
 const basis=v.conjugationBasis||reference.display;
 const prefix=reference.separablePrefix||'';
 if(prefix&&!basis.startsWith(prefix))return null;
 const base=prefix?basis.slice(prefix.length):basis;
 const third=String(v.praesens3||'').trim();
 const thirdCore=prefix?third.endsWith(' '+prefix)?third.slice(0,-prefix.length-1):'':third;
 if(!thirdCore)return null;
 let result=regular(base,thirdCore);
 if(!result)return null;
 let {stem,forms,highlights,notes}=result;
 if(exactForms[base]){
  const ex=exactForms[base];forms=[...ex.forms];highlights=Object.fromEntries(ex.indices.map(i=>[i,full(forms[i])]));notes=[ex.note];
 }else if(modalForms[base]){
  const regularForms=forms;forms=[...modalForms[base]];highlights={};
  for(const i of [0,1,2])if(forms[i]!==regularForms[i])highlights[i]=full(forms[i]);
  notes=['情态动词：ich 和 er/sie/es 同形，单数需注意特殊变位。'];
 }else if(changedStems[base]){
  const [special,change]=changedStems[base];
  forms[1]=special+(sibilant(special)?'t':'st');forms[2]=special.endsWith('t')?special:special+'t';
  highlights={1:changedSpan(stem,special),2:changedSpan(stem,special)};
  notes=['du、er/sie/es：词干 '+change+'；其他人称不变音。'];
  if(/[td]$/.test(stem)){highlights[4]=[stem.length,stem.length+1];notes.push('ihr 保留 -et。');}
 }else if(forms[2]!==thirdCore){
  return null; // Never display a speculative six-person paradigm.
 }
 // A mismatching textbook third-person form flags a missing exception.
 if(forms[2]!==thirdCore)return null;
 if(prefix)notes.push('可分前缀 '+prefix+' 放在句末。');
 return {title:'现在时变位 · Präsens',note:notes.join(' '),rows:forms.map((f,i)=>({person:persons[i],text:f+(prefix?' '+prefix:''),highlight:highlights[i]??null}))};
}
