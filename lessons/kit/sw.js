const tag='askar-kit-4-1-v3';
const files=['./','number40.html','number40.js','report21.html','match.css','../media/chess-talk/my-turn.mp3','../media/chess-talk/your-turn.mp3','index.html','homework.html','app.js','style.css','games.js','games.css','0.webp','1.webp','2.webp','3.webp','film0.mp4','film1.mp4','film2.mp4',...["hello","want","price","buy","welcome","p16","p26","p36","p28","p18","p8","p12","jersey","this","thanks","ask"].map(x=>'audio/'+x+'.mp3')];
self.oninstall=e=>e.waitUntil(caches.open(tag).then(c=>c.addAll(files)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('askar-kit-4-1-')&&k!==tag).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(tag).then(c=>c.match(e.request,{ignoreSearch:true})).then(x=>x||fetch(e.request)))}
