'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q)), src=new URLSearchParams(location.search).get("via");
if(src==="embed")document.body.classList.add('embed');
const source=({team:'Team',link:'Share',embed:'Host',post:'Share',note:'Share',rss:'Share',host:'Host',ss:'Host',video:'Share',directory:'Share'})[src];
if(typeof source==='string')all('[data-apple]').forEach(link=>{const u=new URL(link.href);u.searchParams.set('ct','fgGame'+source);link.href=u.href});
all('a[data-keep]').forEach(a=>{if(typeof source==='string'){let u=new URL(a.href);u.searchParams.set('via',src);a.href=u.href}});
const say=(msg,el)=>{let t=el.closest('section,article,aside,details,div.tool')?.querySelector('.notice')||$('.notice');if(t)t.textContent=msg};
all('[data-copy]').forEach(b=>b.onclick=async()=>{const el=document.getElementById(b.dataset.copy),txt=el.value||el.textContent;
try{await navigator.clipboard.writeText(txt);say('Copied.',b)}catch{if(el.select)el.select();else{const r=document.createRange();r.selectNodeContents(el);let sel=getSelection();sel.removeAllRanges();sel.addRange(r)}say('Text selected. Use Copy on your device.',b)}});
all('[data-share]').forEach(b=>b.onclick=async()=>{let url=b.dataset.share;try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);say('Link copied.',b)}catch(e){if(e.name!=='AbortError')prompt('Copy this link',url)}});
all('[data-view]').forEach(b=>b.onclick=()=>{all('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b));all('.tile').forEach(el=>el.hidden=!!b.dataset.view&&!el.dataset.group.split(' ').includes(b.dataset.view))});
if($('#chooser'))$('#chooser').onclick=()=>{const a=all('.tile:not([hidden])');location.href=a[Math.floor(Math.random()*a.length)].href};
if($('#play')){
const F=$('#play'),R=$('output'),B=all('[data-act]'),k=+F.dataset.id,s=[],fields=all('input,textarea,select');
function clock(sec,places=0){const x=Math.round(sec*10**places)/10**places;return Math.floor(x/60)+':'+(x%60).toFixed(places).padStart(places?3+places:2,'0')}
function draw(j=-1){
const raw=fields.map(x=>x.value),[a,b,c,d]=fields.map(x=>x.tagName==='SELECT'?x.selectedIndex:Number(x.value));
if(!F.checkValidity()){R.textContent='Check the highlighted number and its allowed range.';return}
const res=(()=>{switch(k){
case 0:{if(j<2&&j>=0)s.push(1-j);if(j===2)s.pop();let hits=s.reduce((t,v)=>t+v,0);return hits+' / '+s.length+' made  ·  '+(s.length?Math.round(hits/s.length*100):0)+'%\nCurrent streak '+(s.join('').split('0').pop().length)+'  ·  Best '+Math.max(...s.join('').split('0').map(x=>x.length))}
case 1:{let t=a*b*60/c;return clock(t)+' per line\n'+(t/d).toFixed(1)+' shifts per line on average'}
case 2:{if(b>c)return 'Include at least as many players as places.';return clock(60*a*b/c)+' on the field per player\n'+clock(60*a*(c-b)/c)+' on the bench  ·  '+(c-b)+' resting at a time'}
case 3:{if(j>=0)s[j]=!s[j];let el=document.querySelector('.bases');el.style.visibility=s[3]?'hidden':'visible';document.querySelector('select').style.visibility=el.style.visibility;B[3].textContent=s[3]?'Reveal situation':'Hide situation';B.slice(0,3).forEach((x,i)=>x.setAttribute('aria-pressed',!!s[i]));return s[3]?'How many out? Who is on base?':(raw[0])+' out  ·  '+(['First','Second','Third'].filter((v,i)=>s[[2,0,1][i]]).join(' + ')||'Bases empty')}
case 4:{let t=b*60+c;if(!t)return 'Enter a positive time.';return clock(t/a,1)+' per km\n'+[1,2,3,4].map(n=>+(a*n/4).toFixed(4)+' km    '+clock(t*n/4)).join('\n')}
case 5:{if(j===0&&s.length<18)s.push([a,b]);if(j===1)s.pop();B[0].disabled=s.length===18;let t=s.reduce((i,v)=>i+v[1],0),x=t-s.reduce((i,v)=>i+v[0],0);return 'Through '+s.length+'  ·  '+t+' strokes  ·  '+(x>0?'+'+x:x||'Even')+'\n'+s.map((p,k)=>(k+1)+'. '+p[1]+' on par '+p[0]).join('   ')}
case 6:{if(b>=a)return 'Leave some time to meet.';let t=(a-b)*60;return 'Listen   '+clock(t/3)+'\nCorrect one thing   '+clock(t/2)+'\nRepeat the cue   '+clock(t/6)+'\nWalk back   '+clock(b*60)}
case 7:{if(!s.length)s.push(0,0,0);if(j===0)s[0]=1+Math.floor(Math.random()*6);if(j===1||j===2){s[1]+=j===1?1:0;s[2]++;s[0]=1+Math.floor(Math.random()*6)}B[1].disabled=B[2].disabled=!s[0];document.querySelectorAll('.zones span').forEach(z=>z.classList.toggle('lit',+z.textContent===s[0]));return (s[0]?'Aim for zone '+s[0]:'Draw your first target')+'  ·  '+s[1]+' / '+s[2]+' hit'}
case 8:{if(j===0||j===1)s.push(j);if(j===2)s.pop();let n=s.length,x=s.filter(v=>v===0).length,y=n-x,end=Math.max(x,y)>=7&&Math.abs(x-y)>=2;B[0].disabled=B[1].disabled=end;return 'A   '+x+'  –  '+y+'   B\n'+(end?(x>y?'A':'B')+' wins':((n>0&&n%6===0?'Change ends  ·  ':'')+([0,3].includes(n%4)?'A':'B')+' serves from the '+(n%2?'left':'right')))}
case 9:{if(b<c)return 'Put the faster speed first.';let gap=3600*a*(1/c-1/b);return 'Arrival gap   '+clock(gap)+'\nFirst riders wait   '+clock(gap+d*60)+'\nGroup departs at elapsed time   '+clock(3600*a/c+d*60)}
case 10:{if(a%b||a/b>100||!((60*c+d)>0))return 'Use 1–100 equal splits and a positive time.';return Array.from({length:a/b},(_,i)=>(i+1)*b+'    '+clock((60*c+d)*(i+1)*b/a,1)).join('\n')}
case 11:{if(!s.length)s.push(0,1,2,3,4);if(j===0)s[0]=(s[0]+1)%3;if(j===1){for(let k=4;k>1;k--){let n=1+Math.floor(Math.random()*k);[s[k],s[n]]=[s[n],s[k]]}s[0]=0}return [[1,2,3,4],[1,3,2,4],[1,4,2,3]].map(([u,v,w,z],k)=>(k===s[0]?'→ ':'')+'Round '+(k+1)+'    '+s[u]+' + '+s[v]+'  vs  '+s[w]+' + '+s[z]).join('\n')}
case 12:{let p=raw[1].split(',').map(q=>q.trim()?Number(q):NaN);if(p.some(x=>!Number.isFinite(x)||x<0||x>1000))return 'Enter nonnegative weights separated by commas.';let side=p.reduce((v,w)=>v+w,0);return +(a+2*side).toFixed(3)+' '+raw[2]+' total\n'+a+' bar + 2 × '+(+side.toFixed(3))+' per side'}
case 13:{return ['Observed','Unsure','Follow up'].map((v,i)=>v+' — '+(raw[i].trim()||'…')).join('\n')}
case 14:{return ['I loved being there. We can just ride together.','I loved being there. What part do you want to tell me about?','I loved being there. Want one idea now, or should we save it for practice?','I loved being there. Your turn to pick the music.'][a]}
case 15:{return 'Setup / Equipment / Cleanup\n'+[0,1,2].map(i=>'Session '+(b+i)+'    '+[0,1,2].map(t=>'#'+((b-1+i+t*Math.floor(a/3))%a+1)).join('  /  ')).join('\n')}
case 16:{return 'I miss having you around. '+['Can I give you a call ','Could I drop off some groceries ','Would you like a short visit ','Want to watch a game together '][a]+raw[1]+'? No pressure at all.'}
case 17:{let dur=[30,60,120,180][a];if(j===-1||s[2]!==dur){s[0]=dur;s[1]=0;s[2]=dur}if(j===0&&!s[1])s[1]=Date.now()+1000*(s[0]||dur);if(s[1])s[0]=Math.max(0,Math.ceil((s[1]-Date.now())/1000));if(j===1||s[0]===0)s[1]=0;B[0].disabled=!!s[1];B[1].disabled=!s[1];return s[0]?clock(s[0]):'Amen.'}
}})();
if(R.textContent!==res)R.textContent=res;
}
F.onsubmit=e=>e.preventDefault();F.addEventListener('input',()=>draw());B.forEach(b=>b.onclick=()=>draw(+b.dataset.act));$('#reset').onclick=()=>{s.length=0;F.reset();draw()};
draw();if(k===17)setInterval(()=>{if(s[1])draw(-2)},160);
}
if(location.hash&&$('details:target'))$('details:target').open=true;
window.addEventListener('hashchange',()=>{if($('details:target'))$('details:target').open=true});