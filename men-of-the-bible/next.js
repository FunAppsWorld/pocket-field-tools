(()=>{
const q=s=>document.querySelector(s), u=new URL(location.href),via=u.searchParams.get('from');
const token=({host:'Host',friend:'Pair',rss:'RSS',home:'Home'})[via]||'Read';
const code=['Host','Pair','RSS','Home'].includes(token)?token:'Read';
if(code!=='Read')document.querySelectorAll('a[href$="#next-line"]').forEach(a=>{const t=new URL(a.href);t.searchParams.set('from',via);a.href=t});
document.querySelectorAll('[data-line]').forEach(a=>{const t=new URL(a.href);t.searchParams.set('ct','fgNext'+code);a.href=t});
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