/* Apre subito dalla copia locale e aggiorna in sottofondo: la versione nuova compare all'apertura successiva. */
const C='diario-app-v1',F=['./','manifest.webmanifest','figtree.woff2','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('diario-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const k=e.request.mode==='navigate'?new URL('./',self.registration.scope).href:u.origin+u.pathname;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(k);
    const net=fetch(k,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(k,r.clone()).then(()=>r);return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
