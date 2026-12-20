(()=>{'use strict';
const cards=[...document.querySelectorAll('article[data-bookmark]')],inp=document.querySelector('#bookmark-search'),count=document.querySelector('#bookmark-count');let printing;
const normalize=x=>x.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const keys=cards.map(a=>normalize(a.querySelector('.bookmark-print').textContent));
function apply(){if(!inp)return;let n=0;const words=normalize(inp.value).split(' ').filter(Boolean);cards.forEach((x,i)=>{x.hidden=!words.every(w=>keys[i].includes(w));if(!x.hidden)n++});count.textContent=n+' of '+cards.length+' bookmarks'}
if(inp){inp.addEventListener('input',apply);apply();addEventListener('hashchange',()=>{const a=cards.find(x=>'#'+x.id===location.hash);if(a?.hidden){inp.value='';apply();a.scrollIntoView()}})}
function clearPrint(){printing?.classList.remove('print-current');printing=null;document.body.classList.remove('print-one')}
addEventListener('afterprint',clearPrint);
function image(a,title){const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('Image export not supported');canvas.width=900;canvas.height=1430;
const width=768,x=66;ctx.fillStyle='#171615';ctx.fillRect(0,0,900,1430);ctx.fillStyle='#ffc299';ctx.fillRect(x,57,104,6);ctx.textBaseline='alphabetic';
function line(s,y,font,color){ctx.fillStyle=color;ctx.font=font;ctx.fillText(s,x,y)}
function wrap(s,y,font,color,lh){ctx.font=font;ctx.fillStyle=color;let run='';for(const w of s.split(/\s+/)){let q=run?run+' '+w:w;if(run&&ctx.measureText(q).width>width){ctx.fillText(run,x,y);y+=lh;run=w}else run=q}if(run)ctx.fillText(run,x,y);return y+lh}
const theme=['#fff7ef','#ffc299','#decec1'];line('READ NEXT  /  BIBLE BOOKMARK',121,'700 27px system-ui',theme[1]);let y=wrap(title,205,'800 62px system-ui',theme[0],73)+20;
const r=[...a.querySelectorAll('.reading')];for(let i=0;i<r.length;i++){ctx.fillStyle='#58443a';ctx.fillRect(x,y-20,width,2);line(i===0?'READ NOW':'OPEN HERE NEXT TIME',y+45,'750 28px system-ui',theme[1]);y=wrap(r[i].querySelector('.reference').textContent,y+106,'800 44px system-ui',theme[0],53);y=wrap(r[i].querySelector('.cue').textContent,y+10,'400 34px system-ui',theme[2],43)+47}
let footer=Math.max(y+57,1215);line('When I’ll read again: __________________',footer,'500 32px system-ui',theme[0]);line('HONEST LITTLE APPS  /  READ NEXT',Math.min(footer+93,1385),'700 23px system-ui',theme[1]);
return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Could not draw bookmark')),'image/png'));}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-book]');if(!b)return;const a=b.closest('article'),link=a.querySelector('h2 a'),title=link.textContent,out=a.querySelector('.status');
if(b.dataset.book==='print'){clearPrint();printing=a;a.classList.add('print-current');document.body.classList.add('print-one');print();return}
try{if(b.dataset.book==='png'){const blob=await image(a,title),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=a.id+'.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);out.textContent='Bookmark image ready.';return}
if(navigator.share){await navigator.share({title,text:'Two Bible readings: '+title,url:link.href});return}await navigator.clipboard.writeText(title+'\n'+link.href);out.textContent='Bookmark link copied.'}catch(err){if(err.name!=='AbortError')out.textContent='Could not complete that action. The reading link is on the bookmark title.'}
});
if(/-CA$/i.test(navigator.language||''))for(const el of document.querySelectorAll('.stores')){const us=el.querySelector('[data-us]'),ca=el.querySelector('[data-ca]');el.prepend(ca);ca.classList.add('cta');us.classList.remove('cta')}
})();