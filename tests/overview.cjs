// Run from the project root with node tests/overview.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const elements=new Map();
const el=id=>{
 if(!elements.has(id))elements.set(id,{hidden:false,addEventListener(){},focus(){},replaceChildren(){},querySelector(){return {};}});
 return elements.get(id);
};
const saved=new Map();
const context=vm.createContext({
 window:{addEventListener(){}}, document:{querySelectorAll:()=>[]},
 $:el,esc:String,getSection:id=>id,sectionLabel:String,unitNames:{L10:'Lektion 10'},
 localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},
 state:{answers:{}}, showPage:name=>context.page=name, startQuiz:list=>context.started=list
});
for(const file of ['course.js','legacy.js','overview.js'])vm.runInContext(read(file),context);
const {DL_COURSE,DL_LEGACY,DLOverview}=context.window;
const all=[...DL_COURSE.questions.map(q=>({...q,sectionId:q.unit+'-'+q.section})),
 ...DL_LEGACY.questions.map(q=>({...q,sectionId:q.sec,legacy:true}))];
for(const q of all){
 const [group]=DLOverview.decks([q]);
 assert.ok(group,q.id);
 assert.equal(group.items.length,1);
 const item=group.items[0];
 assert.equal(item.title,q.point);
 assert.ok(item.lines.length&&item.lines.every(x=>x.trim()&&!/例句|易错提醒/.test(x)),q.id);
}
const unique=new Set(all.map(q=>q.sectionId+'|'+(q.legacy?q.point:q.knowledgeId)));
assert.equal(DLOverview.decks(all).flatMap(d=>d.items).length,unique.size);
const list=all.filter(q=>q.unit==='L10');
DLOverview.open(list,'Lektion 10','unit');
assert.equal(context.page,'overview');
assert.equal(context.started,undefined);
assert.match(el('overviewContent').innerHTML,/antworten/);
assert.match(el('overviewContent').innerHTML,/wart/);
el('overviewStart').onclick();
assert.equal(context.started,list);
el('overviewToggle').checked=false;
el('overviewToggle').onchange();
assert.equal(saved.get('deutsch-lernen:overview:enabled'),'off');
DLOverview.open(all,'test','section');
assert.equal(context.started,all);
assert.deepEqual(context.state.answers,{});
console.log('PASS',all.length,'questions,',unique.size,'overview topics, practice handoff and settings');
