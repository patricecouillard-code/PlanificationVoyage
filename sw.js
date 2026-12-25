// Garde l'appli sur l'appareil pour qu'elle s'ouvre sans Internet.
const C='planification-voyage-2fb74cd7a0',F=["./", "arrets.json", "carte.json", "fond.json", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png", "icones/icone.svg", "index.html", "manifest.webmanifest", "plan.js", "polices/overpass-400.woff2", "polices/overpass-600.woff2", "polices/overpass-700.woff2", "polices/overpass-800.woff2", "prix.json", "suivi.html", "suivi.js", "sync.js", "xlsx.full.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planification-voyage-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
  // Prix de l'essence : la version en ligne d'abord, la copie de l'appareil sans Internet.
  if(/\/prix\.json$/.test(new URL(r.url).pathname))return e.respondWith(caches.open(C).then(c=>Promise.race([fetch(r.url,{cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,5000))]).then(h=>{if(!h.ok)throw 0;return c.put(r,h.clone()).then(()=>h)}).catch(()=>c.match(r,{ignoreSearch:true}).then(h=>h||Response.error()))));
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(h=>h||fetch(r).catch(()=>r.mode=='navigate'?caches.match('./index.html'):Response.error())))});
