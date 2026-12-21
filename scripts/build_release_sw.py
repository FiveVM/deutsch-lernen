from pathlib import Path
import hashlib,json
a=Path(__file__).resolve().parents[1]
import argparse
parser=argparse.ArgumentParser();parser.add_argument("--index-sha");args=parser.parse_args()
(a/"start-v12.html").write_bytes((a/"index.html").read_bytes())
release={
 'index.html':'index.html',
 'start-v12.html':'start-v12.html',
 **{f:f+'?v=12' for f in ['audio-index.js','speech.js','release.js','sync.js','course.js','legacy.js','legacy-diagram.js','app.js','app.css','words.json','words.css','words.js','vocab-engine.js','word-store.js','word-grammar.js']},
 **{f:f+'?v=5' for f in ['manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','favicon-48.png']},
 'icon.svg':'icon.svg'
}
digests={url:(args.index_sha if f=='audio-index.js' and args.index_sha else hashlib.sha256((a/f).read_bytes()).hexdigest()) for f,url in release.items()}
s="""// Cache one verified release at a time, never mix JS/JSON assets from different deployments.
const prefix='deutsch-lernen:lektion8:';
const version=prefix+'v12-word-grammar';
const checks=CHECKS;
const absolute=path=>new URL(path,self.registration.scope).href;
const assets=new Map(Object.entries(checks).map(([p,h])=>[absolute(p),h]));
const page=absolute('index.html');
const release=12;
self.addEventListener('message',event=>{
 if(event.data?.type==='DL_GET_RELEASE')event.ports[0]?.postMessage({release});
});
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version);
  try{
   await Promise.all([...assets].map(async ([url,expected])=>{
    const response=await fetch(new Request(url,{cache:'reload'}));
    if(!response.ok||response.redirected)throw Error('Incomplete release');
    const bytes=await response.clone().arrayBuffer();
    const got=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(got!==expected)throw Error('Release verification failed: '+url);
    await cache.put(url,response);
   }));
   await self.skipWaiting();
  }catch(e){await caches.delete(version);throw e;}
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  // Keep the previous complete cache while an already-open tab still uses its earlier code.
  const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version);
  await Promise.all(keys.slice(0,-1).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
// MP3 cache has a different namespace: do not evict downloaded audio when the
// study UI updates. Every file is content-addressed; no stale audio can be mixed.
const audioCache='deutsch-lernen:audio:sha256-v1';
async function audioResponse(req,url,digest){
 const cache=await caches.open(audioCache).catch(()=>null);
 let response=cache?await cache.match(url):null;
 if(!response){
  try{
   const net=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
   if(!net.ok||net.status!==200||net.redirected)return new Response('Audio unavailable',{status:503});
   const data=await net.arrayBuffer();
   const actual=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(actual!==digest)return new Response('Audio verification failed',{status:502});
   response=new Response(data,{headers:{'Content-Type':'audio/mpeg','Content-Length':String(data.byteLength),'Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable'}});
   if(cache)await cache.put(url,response.clone()).catch(()=>{});
  }catch{return new Response('Audio not cached; reconnect to download.',{status:503});}
 }
 const range=req.headers.get('range');
 if(!range)return response;
 // Safari/Chrome may request a byte range. Serve it from the complete validated
 // cached file, including while offline.
 const bytes=await response.arrayBuffer(),size=bytes.byteLength;
 const match=/^bytes=(\\d*)-(\\d*)$/.exec(range);
 const bad=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
 if(!match||(!match[1]&&!match[2]))return bad();
 let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 let end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||start>end)return bad();
 const slice=bytes.slice(start,end+1);
 return new Response(slice,{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(slice.byteLength),'Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable'}});
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);u.hash='';
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 const path=u.href.slice(self.registration.scope.length);
 const audio=/^audio\\/([a-f0-9]{64})\\.mp3$/.exec(path);
 if(audio){event.respondWith(audioResponse(req,u.href,audio[1]));return;}
 const root=u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(page).pathname;
 // Recognize current and older rescue paths, but never intercept a newer
 // rescue path: it must remain reachable through a previously installed worker.
 const rescue=/^start-v([1-9]\\d*)\\.html$/.exec(u.pathname.slice(new URL(self.registration.scope).pathname.length));
 const entry=rescue&&Number(rescue[1])<=release;
 const key=req.mode==='navigate'&&(root||entry)?page:u.href;
 // Check the network on navigation; never mix a newer HTML with old verified scripts.
 // On slow/offline connections continue using the complete cached release.
 if(req.mode==='navigate'&&(root||entry)){
  const check=(async()=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);
   try{
    const response=await fetch(page,{cache:'reload',signal:controller.signal});
    if(!response.ok||response.redirected)return null;
    const bytes=await response.clone().arrayBuffer();
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==assets.get(page))return null;
    const cache=await caches.open(version);await cache.put(page,response.clone()).catch(()=>{});return response;
   }catch{return null;}finally{clearTimeout(timer);}
  })();
  event.waitUntil(check.then(result=>{if(!result&&self.navigator.onLine!==false)return self.registration.update().catch(()=>{});}));
  event.respondWith(check.then(async result=>result||await(await caches.open(version)).match(page)||new Response('请联网打开德语学习并重新检查更新。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})));
  return;
 }
 let resolved=key;
 if(!assets.has(resolved)&&!u.search){
  const icon=absolute(u.pathname.split('/').at(-1)+'?v=5');
  if(assets.has(icon)&&/\\.(png|webmanifest)$/.test(u.pathname))resolved=icon;
 }
 if(assets.has(resolved)){
  event.respondWith((async()=>{
   const cache=await caches.open(version);
   const saved=await cache.match(resolved);
   // A cache miss is exceptional, e.g. browser storage eviction. Do not substitute a mismatched release.
   if(saved)return saved;
   const response=await fetch(resolved,{cache:'reload'});
   if(!response.ok)return response;
   const bytes=await response.clone().arrayBuffer();
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==assets.get(resolved))return new Response('Release changed; reload while online.',{status:503});
   await cache.put(resolved,response.clone());return response;
  })());return;
 }
 // Only old release-pinned files may use the previous cache; never intercept API calls.
 if(/^[?]v=(?:[56789]|10|11)$/.test(u.search)||/\\/(vocab-engine|word-store)\\.js$/.test(u.pathname)&&!u.search){
  event.respondWith((async()=>{
   const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).reverse();
   for(const k of keys){const c=await caches.open(k);const old=await c.match(req)||await c.match(u.origin+u.pathname);if(old)return old;}
   return fetch(req);
  })());
 }
});
""".replace('CHECKS',json.dumps(digests,indent=1))
(a/'sw.js').write_text(s)
