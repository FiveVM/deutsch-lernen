import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nounLabel,studyFaces,presentTable} from '../word-grammar.js';
const cards=JSON.parse(readFileSync(new URL('../words.json',import.meta.url),'utf8'));
const get=s=>cards.find(c=>c.display===s);
const label=(s,category,r)=>nounLabel(get(s),category,r).text;
test('only an exclusive gender filter shows the article before reveal',()=>{
 for(const [word,gender,front] of [['die Tafel','noun_f','Tafel'],['der Lehrer','noun_m','Lehrer'],['das Buch','noun_n','Buch']]){
  assert.equal(label(word,[gender],false),word);
  for(const cats of [null,[],['noun'],['noun_f','noun_m'],[gender,'verb']])assert.equal(label(word,cats,false),front);
 }
 assert.equal(label('das/die Cola',['noun_f'],false),'die Cola');
 assert.equal(label('das/die Cola',['noun_n'],false),'das Cola');
});
test('noun plural shown together with the revealed noun; no false claims for special cases',()=>{
 assert.equal(label('die Tafel',null,true),'die Tafel, –n');
 assert.equal(label('die Tafel',['noun_f'],true),'die Tafel, –n');
 assert.equal(label('der Lehrer',null,true),'der Lehrer, –');
 assert.equal(label('das Buch',null,true),'das Buch, ¨–er');
 assert.deepEqual(nounLabel(get('das Buch'),null,true).notes,['完整复数：Bücher']);
 assert.equal(label('die Firma',null,true),'die Firma, Firmen');
 assert.equal(label('die Eltern',null,true),'die Eltern（本课仅列复数）');
 assert.equal(label('das Deutsch',null,true),'das Deutsch（通常用单数）');
 assert.equal(label('das/die Cola',['noun_f'],true),'die Cola, – / –s');
 assert.deepEqual(nounLabel(get('das/die Cola'),['noun_f'],true).notes,['也可用 das']);
 const custom={display:'die Talerie',lemma:'die Talerie',pos:'noun',article:'die'};
 assert.equal(nounLabel(custom,null,false).text,'Talerie');
 assert.equal(nounLabel(custom,null,true).text,'die Talerie（复数未录入）');
});
test('all 706 nouns: display from recorded lemma, no article leak on mixed/all filters',()=>{
 const nouns=cards.filter(c=>c.pos==='noun');assert.equal(nouns.length,706);
 for(const c of nouns){
  assert.equal(nounLabel(c,null,false).text,c.lemma,c.id);
  assert.ok(nounLabel(c,null,true).text.startsWith(c.display),c.id);
  for(const g of c.gender||[])assert.ok(nounLabel(c,['noun_'+g],false).text.startsWith({f:'die',m:'der',n:'das'}[g]+' '),c.id);
 }
});
test('reveal state and direction determine both visible faces',()=>{
 const c=get('die Tafel');
 const session={filters:{categories:null},revealed:false};
 assert.deepEqual(studyFaces(c,session,'de-zh'),{front:'Tafel',back:null,notes:[]});
 assert.deepEqual(studyFaces(c,session,'zh-de'),{front:'黑板',back:null,notes:[]});
 session.revealed=true;
 assert.equal(studyFaces(c,session,'de-zh').front,'die Tafel, –n');
 assert.equal(studyFaces(c,session,'zh-de').back,'die Tafel, –n');
});
const check=(word,forms)=>assert.deepEqual(presentTable(get(word),cards).rows.map(r=>r.text),forms.split('|'),word);
test('present forms: regular, sibilants, epenthesis, stem change, modal and separable exceptions',()=>{
 check('lernen','lerne|lernst|lernt|lernen|lernt|lernen');
 check('fahren','fahre|fährst|fährt|fahren|fahrt|fahren');
 check('lesen','lese|liest|liest|lesen|lest|lesen');
 check('nehmen','nehme|nimmst|nimmt|nehmen|nehmt|nehmen');
 check('raten','rate|rätst|rät|raten|ratet|raten');
 check('behalten','behalte|behältst|behält|behalten|behaltet|behalten');
 check('essen','esse|isst|isst|essen|esst|essen');
 check('sein','bin|bist|ist|sind|seid|sind');
 check('haben','habe|hast|hat|haben|habt|haben');
 check('wissen','weiß|weißt|weiß|wissen|wisst|wissen');
 check('arbeiten','arbeite|arbeitest|arbeitet|arbeiten|arbeitet|arbeiten');
 check('heißen','heiße|heißt|heißt|heißen|heißt|heißen');
 check('handeln','handle|handelst|handelt|handeln|handelt|handeln');
 check('können','kann|kannst|kann|können|könnt|können');
 check('einladen','lade ein|lädst ein|lädt ein|laden ein|ladet ein|laden ein');
 check('vorlesen','lese vor|liest vor|liest vor|lesen vor|lest vor|lesen vor');
 check('möchte / möchten','möchte|möchtest|möchte|möchten|möchtet|möchten');
 assert.match(presentTable(get('möchte / möchten'),cards).note,/不是直陈式现在时/);
 const t=presentTable(get('fahren'),cards);
 assert.deepEqual(t.rows.map(r=>r.highlight?r.text.slice(...r.highlight):null),[null,'ä','ä',null,null,null]);
 assert.ok(presentTable(get('lernen'),cards).rows.every(r=>!r.highlight));
});
test('all 193 textbook verbs have a six-person table matching the captured third person; no guess for an unknown custom verb',()=>{
 const verbs=cards.filter(c=>c.pos==='verb');assert.equal(verbs.length,193);
 for(const c of verbs){
  const t=presentTable(c,cards);assert.ok(t,c.id);
  assert.equal(t.rows.length,6,c.display);assert.ok(t.rows.every(r=>r.text),c.display);
  assert.equal(t.rows[2].text,c.display==='möchte / möchten'?c.verbForms.konjunktivII3:c.verbForms.praesens3,c.display);
  for(const r of t.rows)if(r.highlight){assert.ok(r.highlight[0]<r.highlight[1]&&r.highlight[1]<=r.text.length,c.display);}
 }
 assert.equal(presentTable({display:'neuformeln',pos:'verb'},cards),null);
 check('fahren','fahre|fährst|fährt|fahren|fahrt|fahren');
 assert.ok(presentTable({display:'fahren',pos:'verb'},cards));
});
