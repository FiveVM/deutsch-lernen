import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compoundAnnotations as a} from '../compound-data.js';
import {nounLabel,presentTable} from '../word-grammar.js';
const cards=JSON.parse(readFileSync(new URL('../words.json',import.meta.url),'utf8'));
const card=s=>cards.find(c=>c.display===s);
const get=s=>a[card(s)?.id];
test('every annotation has a real stable card ID, exact spelled parts, and valid component labels',()=>{
 const ids=new Map(cards.map(c=>[c.id,c]));assert.equal(cards.length,1293);assert.equal(Object.keys(a).length,259);
 for(const [id,item] of Object.entries(a)){
  const c=ids.get(id);assert(c,id);
  assert(item.parts.length>=2,id);
  const spelling=item.parts.map(p=>p.surface).join('');
  assert.equal(item.surface,spelling);
  assert((c.lemma||c.display).toLowerCase().includes(spelling.toLowerCase()),id);
  for(const p of item.parts){
   if(p.connector){assert(['s','es','-'].includes(p.surface));continue;}
   assert(p.word.display&&p.word.zh&&p.word.posZh,id);
   if(p.word.pos==='noun'){
    assert(p.word.article&&p.word.pluralStatus,id);
    assert(!nounLabel(p.word,null,true).text.includes('复数未录入'),p.word.display);
   }
  }
  if(item.kind==='particle'){assert.equal(c.pos,'verb');assert(presentTable(c,cards),c.display);}
  if(item.genderNote){assert.equal(c.article,item.parts.at(-1).word.article);}
 }
});
test('Zentralheizung, -s- links, nested compounds and plural stems',()=>{
 const central=get('die Zentralheizung');assert.deepEqual(central.parts.map(p=>p.word.display),['zentral','die Heizung']);
 assert.equal(nounLabel(central.parts[1].word,null,true).text,'die Heizung, –en');
 assert(central.parts[0].word.zh.includes('集中'));
 const work=get('das Arbeitszimmer');assert.deepEqual(work.parts.map(p=>p.surface),['Arbeit','s','Zimmer']);assert(work.parts[1].connector);
 assert.deepEqual(get('das Einfamilienhaus').parts.map(p=>p.surface),['Ein','Familien','Haus']);
 assert.deepEqual(get('das Wörterbuch').parts.map(p=>p.surface),['Wörter','Buch']);assert.equal(get('das Wörterbuch').parts[0].word.display,'das Wort');
 assert(get('der Nachtisch').note.includes('Nachttisch'));
});
test('no fabricated annotations for ordinary derivations, unrelated words, custom IDs or opaque words',()=>{
 for(const word of ['die Tafel','fahren','sein','der Freitag','der Haushalt','der Fernseher','die Entschuldigung','langweilig'])assert.equal(get(word),undefined,word);
 assert.equal(a['user-vocab-unreviewed'],undefined);
 assert(get('vorlesen').kind==='particle');
 assert(get('das Studentenwohnheim').parts.length===3);
});
