// Cache one verified release at a time, never mix JS/JSON assets from different deployments.
const prefix='deutsch-lernen:lektion8:';
const version=prefix+'v0.22-grammar';
const checks={
 "index.html": "45e71e7ba14aab42533c0783fa6d923cc93033721bb6dd269399d252e7e3979a",
 "audio-index.js?v=16": "200c8eb07d38b40ed360f5c98f98951af2f802459c65a47eef5cb29e9a3cb0ad",
 "speech.js?v=16": "1a30f9042de9b51e16160c7bcb92b6d8d9dbc745d3853dfa52837a9504314ed9",
 "release.js?v=22": "64e3aba6e06030843cac969a3b6c4762eb8fa925f4dbaf13ae38027050bfbe3e",
 "sync.js?v=16": "5ee6a7b9194a4da06d97b19f785252755b2e66e87a9340a6fe9cfc0c66c26ffc",
 "course.js?v=16": "f4e18e752b3ba80e31275bb4c6c422aa0224e3cf400f57195b2035460a854872",
 "legacy.js?v=16": "bd06a673dcbf3fff7db87997332f9318084b7c239783a45409fcc8e598dbb23b",
 "legacy-diagram.js?v=16": "813f819bbd1cf9cefd90c166e918554d895e610bcbc75d126ee7b4afae5317d5",
 "app.js?v=22": "1094a68eec65fcc954f641e204375dd566ae64ac7112a4fd399c493515c5aa31",
 "app.css?v=22": "456c83191b3a0c2afb0847bcc2bbfb9464249edaf76c0a6971d6ea0abf4a0054",
 "words.json?v=16": "5b5835607a18c8ec47ae16c351ab462ef915a062cf74d0c7f102d565a49c9ecc",
 "words.css?v=16": "41d18d724f35f1e15aca8b1aa144c168a67fdf3c586b0a5cadd3115b01748265",
 "words.js?v=16": "d855c1e221364f378529a5321aa740e3a4e381248acb4ef67493506a1ea556b1",
 "vocab-engine.js?v=16": "1d0e7212fb2a59ffdfb279cd4c34245d8e79b7ebda84bfd9d6ac87cbb3d06850",
 "word-store.js?v=16": "0cd18fda236e5223fed4fcaaec1b6bd1e208921d03a146bcf9e6ff5c96946f02",
 "word-grammar.js?v=16": "ae07298cfb17be13e205e7b31927d50cf35bc91450dfc6bda8bdb4e6706da2ef",
 "manifest.webmanifest?v=5": "8cfe4ced29786cc1a18408c0914bcd45a52993556f35ca9b1b7d8753d1d5d224",
 "icon-192.png?v=5": "61d62c345d9bdbcecab5b77ad99072728b04d0c58c1729c3aabfc4955e7d4502",
 "icon-512.png?v=5": "de012de67da00422f7a038eb510ae8192c2c3c8e053426de20098144263efa9d",
 "icon-maskable.png?v=5": "2dae4cdbeeedb93a796687e66106ada979de7c581c0d9100fb7bc88e42356835",
 "favicon-48.png?v=5": "e2144ffc52a2624024c0298ed20a9cc9d9989e2b83f3808ce6776e564e918f42",
 "icon.svg": "a66614a0adc7474e15f00f4b85ba1270ef5b8189471b178f0b7101f65f407350",
 "compound-data.js?v=16": "cfec7db57a57a7b02a589144e30933e8678e77be91d838425857d873fc986db5",
 "start-v0.22.html": "45e71e7ba14aab42533c0783fa6d923cc93033721bb6dd269399d252e7e3979a",
 "overview.js?v=22": "e2508da0ff2fdb77baffbfad52b40beb299e846d7587496b1656d32209285aa8",
 "favorites.js?v=16": "fbc8f812afd81f78cad14b7aa4a29dad90f385329ac5f4add0880fa60d556c94"
};
const absolute=path=>new URL(path,self.registration.scope).href;
const assets=new Map(Object.entries(checks).map(([p,h])=>[absolute(p),h]));
const page=absolute('index.html');
const release=22;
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
 const match=/^bytes=(\d*)-(\d*)$/.exec(range);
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
 const audio=/^audio\/([a-f0-9]{64})\.mp3$/.exec(path);
 if(audio){event.respondWith(audioResponse(req,u.href,audio[1]));return;}
 const root=u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(page).pathname;
 // Recognize current and older rescue paths, but never intercept a newer
 // rescue path: it must remain reachable through a previously installed worker.
 const rescue=/^start-v(?:0\.)?([1-9]\d*)\.html$/.exec(u.pathname.slice(new URL(self.registration.scope).pathname.length));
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
  if(assets.has(icon)&&/\.(png|webmanifest)$/.test(u.pathname))resolved=icon;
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
 if(/^[?]v=(?:[56789]|10|11|12|13|14|15|16|17|18|19|20|21)$/.test(u.search)||/\/(vocab-engine|word-store)\.js$/.test(u.pathname)&&!u.search){
  event.respondWith((async()=>{
   const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).reverse();
   for(const k of keys){const c=await caches.open(k);const old=await c.match(req)||await c.match(u.origin+u.pathname);if(old)return old;}
   return fetch(req);
  })());
 }
});
