const version='pray-return-20261215-v3',root=new URL('./',self.location.href);
const assets=["return-192.png","return-512.png","app.webmanifest","prayer-for-after-an-argument.html","prayer-for-before-a-funeral.html","prayer-for-before-surgery.html","prayer-for-caregiver.html","prayer-for-empty-nest.html","prayer-for-exam-day.html","prayer-for-first-holiday-after-loss.html","prayer-for-hard-anniversary.html","prayer-for-laid-off.html","prayer-for-moving-away.html","prayer-for-new-city.html","prayer-for-new-dad.html","prayer-for-night-shift.html","prayer-for-retirement.html","prayer-for-returning-to-church.html","prayer-for-starting-a-job.html","prayer-for-waiting-for-news.html","prayer-for-waiting-for-test-results.html","index.html","second-text.xml","prayer.css","reminder.js?v=3"].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.delete('pray-return-20261215-v2').then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 if(u.pathname===root.pathname)u.pathname+='index.html';
 if(u.pathname.endsWith('.html'))u.search='';
 if(!assets.includes(u.href))return;
 e.respondWith(fetch(req).catch(()=>caches.open(version).then(c=>c.match(u.href))));
});