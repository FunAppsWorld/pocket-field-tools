'use strict';
const el=id=>document.getElementById(id);
const fromReader=location.hostname==='rssamp.com'||location.hostname==='www.rssamp.com';
const source=fromReader?'rss':(new URLSearchParams(location.search).get('via')||'').toLowerCase();
const allowed=new Map('pin print peer host rss desk radio john moody hope blue scc relish base31 bored links playnewt openplayer board ruth pulpit study share game slowden'.split(' ').map(k=>[k,k[0].toUpperCase()+k.slice(1)]));
const tag=allowed.get(source)||'Web';
document.querySelectorAll('a[data-store]').forEach(a=>{
 const u=new URL('https://apps.apple.com/'+((a.dataset.store==='ca'||(!a.dataset.store&&a.textContent?.trim().startsWith('Canada')))?'ca':'us')+'/app/forged-daily-bible-for-men/id6794772046');
 u.search=new URLSearchParams({pt:'129123876',ct:'fgDoor'+document.body.dataset.book+tag,mt:'8'});
 a.href=u.href;
 if(fromReader||source==='slowden'){a.target='_blank';a.rel='noopener';}
});
if(fromReader){
 const sheet=document.querySelector('.hero .cta[href*=".pdf"]');
 const filename={Sons:'luke-15-prodigal-son-bible-study',Night:'luke-2-christmas-bible-puzzle',Towel:'john-13-servant-leadership'}[document.body.dataset.book];
 if(sheet&&filename)sheet.href='https://funappsworld.github.io/pocket-field-tools/doorstep/'+filename+'.pdf';
}
const answers=Array.from(document.querySelectorAll('.choices button'));
el('reveal').hidden=true;
el('choices').hidden=false;
answers.forEach((b,i)=>b.addEventListener('click',()=>{
 answers.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
 el('result').textContent=(i===Number(document.body.dataset.correct)?'You got it. ':'Take another look. ')+el('explain').textContent;
 el('continue').hidden=false;
}));
el('all').hidden=false;
el('all').onclick=()=>{
 const nodes=Array.from(document.querySelectorAll('#guide details'));
 const show=nodes.some(d=>!d.open);
 nodes.forEach(d=>d.open=show);
};
const setLabel=()=>el('all').textContent=Array.from(document.querySelectorAll('#guide details')).every(d=>d.open)?'Close all answers':'Show all answers';
document.querySelectorAll('#guide details').forEach(d=>d.ontoggle=setLabel);
const copy=async(n,m)=>{
 const field=el(n);try{await navigator.clipboard.writeText(field.value);el(m).textContent='Copied. Send it when you’re ready.'}catch{field.focus();field.select();el(m).textContent='Text selected. Choose Copy on your device.'}
};
el('copy').hidden=false;
el('copy').onclick=()=>copy('note','copymsg');
