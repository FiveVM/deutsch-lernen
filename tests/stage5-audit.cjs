const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const data=f=>JSON.parse(read(f).slice(read(f).indexOf('=')+1).trim().replace(/;$/,''));
const {questions:q,pending,units}=data('course.js'),l=data('legacy.js').questions,w=JSON.parse(read('words.json'));
const types=new Set(q.map(x=>x.type));
assert.equal(types.size,9);assert.equal(q.length,473);assert.equal(l.length,333);assert.equal(w.length,1396);
assert.equal(new Set(q.map(x=>x.knowledgeId)).size,143);
assert.equal(pending.length,4);
for(const u of units)assert.equal(q.filter(x=>x.unit===u.id).length,u.questionCount);
assert.equal(new Set([...q,...l].map(x=>x.id)).size,806);
for(const x of q){
 if(x.options){assert.equal(x.options.length,4);assert.equal(x.options.filter(o=>o.correct).length,1);
 assert.equal(x.options.find(o=>o.correct).id,x.correctOptionId);assert(x.options.every(o=>o.explanation?.trim()&&o.text?.trim()));
 assert.equal(new Set(x.options.map(o=>o.text)).size,4);}
 if(x.visual?.zones){assert(x.visual.zones.some(z=>z.id===x.correctZoneId));assert(x.visual.zones.every(z=>z.postSubmitExplanation));}
 if(x.type==='listening_choice'){assert(x.audio.text&&x.audio.cn&&x.audio.showTranscript==='after_submit')}
 if(x.type==='sentence_order')assert(x.cn&&x.acceptedOrders.every(a=>a.length===x.tiles.length));
}
for(const x of l){assert(x.opts[x.answer]);assert(x.opts.every(o=>o.text&&o.why));}
for(const id of ['q66','q70','q71','q72','q74','q76']){
 const x=l.find(x=>x.id===id);assert(x.previousStem&&x.stem!==x.previousStem);
 const result=x.stem.replace('___',x.opts[x.answer].text);
 assert(!/\b(dem dem|der der|mir mir|mich mich)\b/.test(result));
}
assert(q.find(x=>x.id==='dl3-L06-G3-02-003')?.audio?.cn?.includes('保罗')||q.find(x=>x.audio?.text.startsWith('Paul steht'))?.audio.cn.includes('保罗'));
assert(q.find(x=>x.audio?.text.startsWith('Ich möchte eine Suppe'))?.audio.cn.includes('汤'));
const row=x=>w.find(c=>c.display===x);
assert(!row('das Internet').plural?.length);assert(row('zuhören').cases.includes('Dat'));
assert.equal(new Set(w.map(x=>x.id)).size,1396);
assert.equal(new Set(w.map(x=>[x.display,x.pos,x.zh].join('|'))).size,1396);
assert.equal(w.filter(x=>x.sourceLayer==='textbook').length,1326);
for(const x of w){
 assert(x.display.trim()&&x.zh.trim()&&x.units.length&&x.categories.length);
 if(x.pos==='noun'){assert(x.article&&x.pluralStatus);assert(x.categories.includes('noun'));for(const g of x.gender||[])assert(x.categories.includes('noun_'+g));}
 if(x.pos==='verb')for(const k of ['praesens3','praeteritum3','partizip2','perfektAux'])assert(x.verbForms[k],x.display);
}
const sw=read('sw.js'),checks=JSON.parse(sw.match(/const checks=(\{[\s\S]*?\});/)[1]);
for(const [url,sha] of Object.entries(checks)){
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,url.split('?')[0]))).digest('hex'),sha,url);
}
console.log('PASS: stage 5 source and release integrity, 11 unit groups, 143 points, 4 pending, 806 prompts, 1396 cards, '+Object.keys(checks).length+' asset hashes');
