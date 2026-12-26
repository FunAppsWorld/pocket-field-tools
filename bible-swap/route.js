(()=>{
 const u=new URL(location.href),via=u.searchParams.get('via'), match=location.hash.match(/^#partner=([a-z0-9_-]{2,80})$/i);
 const channel=({friend:'Friend',hosts:'Hosts',press:'Press',card:'Card',game:'Game',pin:'Pin',feed:'Feed',reminder:'Return'})[via];
 const a=document.querySelector('.apple');
 if(a&&match){
 a.href='https://influ.to/forged/'+match[1];a.rel='sponsored noopener';a.textContent='Try Day 1 via creator link ↗';
 const p=document.querySelector('.disclosure');p.hidden=false;p.textContent='Ad · The creator who shared this link may earn a commission if you subscribe. Their code is '+match[1]+'.';
 document.querySelector('.qr').hidden=true;
 }else if(a&&typeof channel==='string'){
 const href=new URL(a.href);href.searchParams.set('ct','fgSwap'+channel);a.href=href.href
 }
 for(let l of document.querySelectorAll('.next,.pick,.intro .gold')){const v=new URL(l.href);if(typeof channel==='string')v.searchParams.set('via',via);if(match)v.hash=u.hash;l.href=v.href}
})();
