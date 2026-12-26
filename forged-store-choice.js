(()=>{'use strict';const card=document.querySelector('[data-forged-store-choice]');if(!card)return;
const sources={'puzzlday.com':'Puzzlday','wordleverse.net':'Wordleverse','qorble.com':'Qorble','poki2.online':'Poki2','nanolobster.com':'NanoLobster','google.com':'Google','google.ca':'Google','google.co.uk':'Google','google.com.au':'Google','bing.com':'Bing','duckduckgo.com':'DuckDuckGo','chatgpt.com':'ChatGPT','perplexity.ai':'Perplexity','copilot.microsoft.com':'Copilot'};
const q=new URLSearchParams(location.search);let channel=null;
if(card.dataset.forgedStoreChoice==='Pregame'&&q.get('via')==='huddle-print')channel='HuddlePrint';
else if(window.self===window.top&&((card.dataset.forgedStoreChoice==='Trails'&&!q.has('via')&&q.getAll('utm_source').length===1&&q.get('utm_source')==='puzzlday.com')||(card.dataset.forgedStoreChoice==='Keeper'&&q.getAll('via').length===1&&q.get('via')==='puzzlday'&&!q.has('utm_source'))))channel='Puzzlday';
else if(document.referrer&&window.self===window.top){
try{const u=new URL(document.referrer),host=u.hostname.replace(/^www\./,'');if(u.protocol==='https:'&&Object.hasOwn(sources,host))channel=sources[host]}catch{}
}
if(!channel)return;
for(const a of card.querySelectorAll('a[href]')){
try{const u=new URL(a.href),r=u.pathname.split('/')[1].toUpperCase();if(u.hostname!=='apps.apple.com'||!u.pathname.endsWith('/id6794772046')||!['US','CA','GB','AU'].includes(r)||!u.searchParams.get('ct')?.startsWith('fgGsc'))continue;u.searchParams.set('ct','fgGscRef'+channel+r);a.href=u.href}catch{}
}
})();
