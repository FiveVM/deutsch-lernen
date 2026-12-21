// Cache one verified release at a time, never mix JS/JSON assets from different deployments.
const prefix='deutsch-lernen:lektion8:';
const version=prefix+'v9-speech';
const checks={
 "index.html": "794fe8ffcb06785123c74cd410ad59d50dbbfa4561cf5b872888d9954bbc67bb",
 "speech.js?v=9": "943381a63e6395bf1acac800c1c3f7cc2446b7fe3d8eedb683d20cf2ab2e9544",
 "sync.js?v=9": "be2a3fce00a382e4d87030edb390a4f4f505b257b829f4269c7b98a677afcbd7",
 "course.js?v=9": "48c2815ca36ec4a63dd216a6ca4c972a9496ef289b19b7967c10e635c5f69179",
 "legacy.js?v=9": "bd06a673dcbf3fff7db87997332f9318084b7c239783a45409fcc8e598dbb23b",
 "legacy-diagram.js?v=9": "813f819bbd1cf9cefd90c166e918554d895e610bcbc75d126ee7b4afae5317d5",
 "app.js?v=9": "ba12b56b64ce40646e1b17255e8544b68a401b827087fe0af4e0b08dbb0e7b07",
 "app.css?v=9": "19bc24497301a314fc8d67ac48340f69b822632ef6b2789cf1e2b8c1e2906e62",
 "words.json?v=9": "6e7736261a51b596a8c3bfb82c29ec7d2a153d32efc2af663e71a66ec2a7c692",
 "words.css?v=9": "eb4320380ce6daa9d95c278d66846c3ce191987b360fcc879f6cd3c866e474ee",
 "words.js?v=9": "c1eeda5ddb08a3cb6de783d5ea200a8ebb388f667e6eb44d3fbc257851d0e6cc",
 "vocab-engine.js?v=9": "fa9da1759cffdbea2036351ef3cb9721c030230ae8d7a8b31b699bedc948e6c9",
 "word-store.js?v=9": "47c81b2743b4520d162647f1e81fedd4c149ea8f58b7437109dd1608c05ea26d",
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
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);u.hash='';
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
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
 if(/^[?]v=[5678]$/.test(u.search)||/\/(vocab-engine|word-store)\.js$/.test(u.pathname)&&!u.search){
  event.respondWith((async()=>{
   const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).reverse();
   for(const k of keys){const c=await caches.open(k);const old=await c.match(req)||await c.match(u.origin+u.pathname);if(old)return old;}
   return fetch(req);
  })());
 }
});
