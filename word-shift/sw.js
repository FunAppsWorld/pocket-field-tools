const root=new URL('./',self.location.href),name='hla-word-shift-1',assets=["bowels.html","careful.html","carriages.html","charity.html","communicate.html","conversation.html","halt.html","index.html","leasing.html","let.html","meat.html","offend.html","peculiar.html","prevent.html","quick.html","quit.html","study.html","suffer.html","wont.html","ink.css?v=2","play.js?v=3","game.webmanifest","ws192.png","ws512.png"].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==root.origin||e.request.method!=='GET')return;
if(u.pathname===root.pathname)u.pathname+='index.html';if(u.pathname.endsWith('.html'))u.search='';
if(assets.includes(u.href))e.respondWith(fetch(e.request).catch(()=>caches.open(name).then(c=>c.match(u.href))))});