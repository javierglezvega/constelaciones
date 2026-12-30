// Guarda la app para usarla sin conexión. Con red, siempre intenta la versión más nueva.
const CAJA='constelaciones-v19';
const BASE=['./','estrellas.csv','constelaciones.json','fichas.json','fronteras.json','manifest.webmanifest','icono-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('constelaciones-')&&x!==CAJA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(e.request.method!=='GET'||(u.origin!==location.origin&&!letra))return;
 e.respondWith((async()=>{
  const c=await caches.open(CAJA),g=await c.match(e.request,{ignoreSearch:!letra});
  const red=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
  if(!g)return red;
  red.catch(()=>{});
  if(letra)return g;
  return Promise.race([red.catch(()=>g),new Promise(r=>setTimeout(()=>r(g),3000))]);
 })());
});
