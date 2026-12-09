const C='ot-v16',F=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-180.png','novopix-logo.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// network first, cache as offline fallback, so updates reach people
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
// daily reminder: the page sends the next task; the worker shows one notification a day when it can wake up
self.addEventListener('message',e=>{if(e.data&&e.data.t==='rem')e.waitUntil(caches.open('ot-rem').then(c=>c.put('r',new Response(JSON.stringify(e.data)))))});
async function remind(){const c=await caches.open('ot-rem'),r=await c.match('r');if(!r)return;const o=await r.json(),n=new Date(),d=n.toDateString();if(!o.on||!o.body||o.sent===d||n.getHours()*60+n.getMinutes()<o.h*60+o.m)return;o.sent=d;await c.put('r',new Response(JSON.stringify(o)));await self.registration.showNotification('One Thing',{body:o.body,icon:'icon-192.png',tag:'ot-daily'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='ot-daily')e.waitUntil(remind())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
