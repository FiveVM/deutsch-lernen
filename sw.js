// Cache one verified release at a time, never mix JS/JSON assets from different deployments.
const prefix='deutsch-lernen:lektion8:';
const version=prefix+'v10-neural-audio';
const checks={
 "index.html": "368adf659447cb34b9d644f717efe1cc6155e338d2f52f7a41dcc104892a5960",
 "audio-index.js?v=10": "90e7769932e90806d7d813cf38002d512f069a071e7b028a2aea6236dbbdd089",
 "speech.js?v=10": "071a118c6cae3b3ea7aac79b2bc3ee616beca5bd0f34c5dce1c1c95eead8bba5",
 "sync.js?v=10": "be2a3fce00a382e4d87030edb390a4f4f505b257b829f4269c7b98a677afcbd7",
 "course.js?v=10": "48c2815ca36ec4a63dd216a6ca4c972a9496ef289b19b7967c10e635c5f69179",
 "legacy.js?v=10": "bd06a673dcbf3fff7db87997332f9318084b7c239783a45409fcc8e598dbb23b",
 "legacy-diagram.js?v=10": "813f819bbd1cf9cefd90c166e918554d895e610bcbc75d126ee7b4afae5317d5",
 "app.js?v=10": "ba12b56b64ce40646e1b17255e8544b68a401b827087fe0af4e0b08dbb0e7b07",
 "app.css?v=10": "14a005f940f5f3badab9ffac67662e48812b757977c16260bea7d1e5e1a9b8e7",
 "words.json?v=10": "6e7736261a51b596a8c3bfb82c29ec7d2a153d32efc2af663e71a66ec2a7c692",
 "words.css?v=10": "7583d3c6118cacf424538a4f8b3325847daeebf63600c244a6e41652d5e827e8",
 "words.js?v=10": "83fa5df398158537e32ecd171cbb75e87ec8650704ad3b45015c6ecca4802025",
 "vocab-engine.js?v=10": "fa9da1759cffdbea2036351ef3cb9721c030230ae8d7a8b31b699bedc948e6c9",
 "word-store.js?v=10": "fd0bdab54d168893d6d5556c153c97844ba2e0073019b3427d57e65832d92102",
 "manifest.webmanifest?v=5": "8cfe4ced29786cc1a18408c0914bcd45a52993556f35ca9b1b7d8753d1d5d224",
 "icon-192.png?v=5": "61d62c345d9bdbcecab5b77ad99072728b04d0c58c1729c3aabfc4955e7d4502",
 "icon-512.png?v=5": "de012de67da00422f7a038eb510ae8192c2c3c8e053426de20098144263efa9d",
 "icon-maskable.png?v=5": "2dae4cdbeeedb93a796687e66106ada979de7c581c0d9100fb7bc88e42356835",
 "favicon-48.png?v=5": "e2144ffc52a2624024c0298ed20a9cc9d9989e2b83f3808ce6776e564e918f42",
 "icon.svg": "a66614a0adc7474e15f00f4b85ba1270ef5b8189471b178f0b7101f65f407350"
};
const absolute=path=>new URL(path,self.registration.scope).href;
const assets=new Map(Object.entries(checks).map(([p,h])=>[absolute(p),h]));
const page=absolute('index.html');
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
 const key=req.mode==='navigate'&&root?page:u.href;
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
 if(/^[?]v=[56789]$/.test(u.search)||/\/(vocab-engine|word-store)\.js$/.test(u.pathname)&&!u.search){
  event.respondWith((async()=>{
   const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).reverse();
   for(const k of keys){const c=await caches.open(k);const old=await c.match(req)||await c.match(u.origin+u.pathname);if(old)return old;}
   return fetch(req);
  })());
 }
});
