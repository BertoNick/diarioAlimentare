/* Apre subito dalla copia locale e controlla in sottofondo se online c'è una versione nuova: in quel caso avvisa la pagina. */
const C='diario-app-v2',F=['./','manifest.webmanifest','figtree.woff2','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('diario-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const k=e.request.mode==='navigate'?new URL('./',self.registration.scope).href:u.origin+u.pathname;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(k);
    if(hit&&e.request.mode==='navigate')return hit;
    const net=fetch(k,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(k,r.clone()).then(()=>r);return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
self.addEventListener('message',e=>{if(e.data!=='controlla')return;const w=e.source;
  e.waitUntil((async()=>{const c=await caches.open(C),h=await c.match('./'),r=await fetch('./',{cache:'no-cache'});
    if(!r.ok||!h||await h.text()===await r.clone().text())return;
    await Promise.all(F.slice(1).map(async f=>{const x=await fetch(f,{cache:'no-cache'});if(x.ok)await c.put(f,x)}));await c.put('./',r);w.postMessage('nuova')})().catch(()=>{}))});
