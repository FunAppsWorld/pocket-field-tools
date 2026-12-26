(()=>{
const q=s=>document.querySelector(s), u=new URL(location.href),via=u.searchParams.get('from');
// Some readers preserve the source query but drop the section fragment.
if(!u.hash){
 const section = u.pathname.endsWith('/samuel-hears-god-eli.html') && via==='rss' ? 'next-line'
   : u.pathname.endsWith('/bezalel-and-oholiab.html') && u.searchParams.get('origin')==='letter' ? 'after-reading' : null;
 if(section && document.getElementById(section)) location.replace('#'+section);
}
const token=({host:'Host',friend:'Pair',rss:'RSS',home:'Home',study:'Study'})[via]||'Read';
const code=['Host','Pair','RSS','Home','Study'].includes(token)?token:'Read';
if(code!=='Read')document.querySelectorAll('a[href$="#next-line"]').forEach(a=>{const t=new URL(a.href);t.searchParams.set('from',via);a.href=t});
document.querySelectorAll('[data-line]').forEach(a=>{const t=new URL(a.href);t.searchParams.set('ct','fgNext'+code);a.href=t});
const destinations=[...document.querySelectorAll('[data-line]')];
if(destinations.length){
 const alt=document.createElement('details');const title=document.createElement('summary');title.textContent='Trouble opening Apple?';alt.append(title);
 const links=document.createElement('div');links.className='row';
 for(const a of destinations){const link=document.createElement('a'),u=new URL(a.href);u.search='';link.href=u;link.textContent=u.pathname.startsWith('/ca/')?'Canada direct':'US direct';links.append(link)}
 alt.append(links);destinations[0].parentNode.parentNode.append(alt);
}
for(const btn of document.querySelectorAll('[data-grab]')){
btn.hidden=false;
btn.onclick=async()=>{
const x=btn.dataset.grab,url=new URL(location.pathname,location.origin);url.searchParams.set('from',x);url.hash='next-line';
const msg=(x==='host'?q('#host-line').textContent:q('#next-line blockquote').textContent+' What would you say? Answer before you open the second line.')+' Free Bible conversation practice from the makers of FORGED. '+url.href;
try{await navigator.clipboard.writeText(msg);q('#copied').textContent='Copied. Nothing sent.'}catch{window.prompt('Copy this invitation',msg)}
}}
if('serviceWorker' in navigator&&window.top===window.self){
navigator.serviceWorker.register('./men-sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{if(q('#offline'))q('#offline').textContent='Quiz and 18 conversations ready offline. Scripture links and the App Store need a connection.'}).catch(()=>{if(q('#offline'))q('#offline').textContent='Stay online to use the full set.'})}
})();