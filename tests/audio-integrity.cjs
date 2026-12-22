// Run against the completed production asset tree, not the browser test fixture.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const ctx={window:{}};vm.runInNewContext(read('course.js').toString(),ctx);vm.runInNewContext(read('audio-index.js').toString(),ctx);
const words=JSON.parse(read('words.json')),q=ctx.window.DL_COURSE.questions,idx=ctx.window.DL_AUDIO_INDEX,report=JSON.parse(read('audio-report.json'));
assert.equal(idx.voice,'de_DE-thorsten-high');assert.equal(idx.locale,'de-DE');
const entries=idx.entries,files=new Map();
const expected=[...words.map(x=>x.display),...words.map(x=>x.example?.de).filter(Boolean),...q.map(x=>x.audio?.text).filter(Boolean),'die','der','das','die Katze','Guten Tag! Ich lerne Deutsch.','Ich möchte einen Kaffee, bitte.','Wir gehen in die Bibliothek.'];
for(const t of expected)assert.ok(entries[t.normalize('NFC').trim()],t);
for(const [key,v] of Object.entries(entries)){assert.ok(/^[a-f0-9]{64}$/.test(v[0]),key);assert.ok(v[1]>500&&v[2]>.12&&v[2]<60,key);files.set(v[0],v[1]);}
let bytes=0;
for(const [hash,size] of files){const b=read('audio/'+hash+'.mp3');assert.equal(sha(b),hash);assert.equal(b.length,size);bytes+=size;}
assert.equal(files.size,report.unique_mp3);assert.equal(bytes,report.total_bytes);
assert.equal(sha(read('audio-index.js')),report.index_sha256);
assert.equal(sha(read('words.json')),report.source_words_sha256);
assert.equal(sha(read('course.js')),report.source_course_sha256);
assert.equal(report.cards,words.length);assert.equal(report.example_cards,60);assert.equal(report.listening_questions,17);
assert.equal(Object.keys(entries).length,new Set(expected.map(t=>t.normalize("NFC").trim())).size);
assert.ok(files.size>1250,'No accidental reuse of one placeholder音频 across words');
assert.notEqual(entries.die[0],entries.der[0]);assert.notEqual(entries.die[0],entries.das[0]);
console.log('PASS actual production German clips, all text mappings, '+files.size+' files, '+bytes+' bytes, SHA-256 verified.');
