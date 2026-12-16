'use strict';
(()=>{
const by=id=>document.getElementById(id), pile=JSON.parse(by('rounds').textContent), daily=pile.length>6;
const target=new URL(document.querySelector('link[rel="canonical"]').href), query=new URLSearchParams(location.search);
const ref=query.get('via')||'',today=new Date().toISOString().slice(0,10),asked=query.get('date');
function valid(t){return /^\d{4}-\d\d-\d\d$/.test(t||'')&&t>='2026-12-16'&&t<=today&&!isNaN(Date.parse(t))&&new Date(t).toISOString().slice(0,10)===t}
const date=daily&&valid(asked)?asked:today;
const day=Math.floor(Date.parse(date)/86400000);
if(daily){target.searchParams.set('date',date);by('period').textContent=(date===today?'Daily game  ·  ':'Archive  ·  ')+new Date(date).toLocaleDateString('en-CA',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});if(date!==today)by('today').hidden=false}
function mix(list,seed){const arr=list.slice();let n=seed>>>0;for(let i=arr.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=Math.floor((n/4294967296)*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
// Rotate through every scene once in each sixteen-day block. Each day features three topics.
const offset=day-Math.floor(Date.parse('2026-12-16')/86400000),cycle=Math.floor(offset/16);
const topics=mix([0,1,2,3,4,5,6,7],(cycle+751)*104729);
const rounds=daily?[0,1,2].map((_,i)=>{const j=((offset*3+i)%48+48)%48,topic=topics[j%8];return pile[topic*6+mix([0,1,2,3,4,5],7631*(topic+4)+cycle*7001)[Math.floor(j/8)]]}):pile;
const path=new URL(by('store').href);
const channel=({read:'Read',players:'Game',group:'Share',key:'Sheet',pin:'Pin'})[ref];
const ct=typeof channel==='string'?'fgDetour'+channel:daily?'fgDetourDay':'fgDetourStudy';
path.searchParams.set('ct',ct);by('store').href=path.href;
document.querySelectorAll('[data-cross]').forEach(a=>{if(typeof channel==='string'){const u=new URL(a.href);u.searchParams.set('via',ref);a.href=u.href}});
const bottom=by('result'),score=by('score'),tray=by('opts'),step=by('step'),heading=by('scene'),status=by('announce');
let at=0,record=[],pass=0,done=false;
function el(type,txt,cls){let e=document.createElement(type);e.textContent=txt||'';if(cls)e.className=cls;return e}
function focus(e){e.focus({preventScroll:true});const r=by('board').getBoundingClientRect();if(r.bottom>innerHeight+8||r.top<0)by('board').scrollIntoView({block:'start'})}
function count(){score.textContent=record.filter(Boolean).length+' / '+rounds.length+' correct'}
function play(){
 const round=rounds[at];step.textContent='Scene '+(at+1)+' of '+rounds.length;count();
 by('game').hidden=false;by('end').hidden=true;bottom.hidden=true;heading.textContent=round.q;tray.replaceChildren();
 const order=mix([0,1,2,3],(daily?day:131)*(at+19)*11939+pass*1709);
 order.forEach((n,j)=>{const b=el('button'),tag=el('span','ABCD'[j]);tag.setAttribute('aria-hidden','true');b.append(tag,document.createTextNode(round.a[n]));b.onclick=()=>{
  if(record.length!==at)return;
  const right=n===3;record.push(right);count();
  Array.from(tray.children).forEach((opt,k)=>{opt.disabled=true;if(order[k]===3)opt.classList.add('good');else if(k===j)opt.classList.add('miss')});
  by('answer').textContent=(right?'You found it. ':'The outsider was ')+round.a[3]+'.';by('why').textContent=round.why;
  const find=by('sources');find.replaceChildren();round.l.forEach(([txt,link])=>{let a=el('a',txt+' ↗');a.href=link;a.target='_blank';a.rel='noopener';find.append(a)});
  by('next').textContent=at+1<rounds.length?'Next scene →':'See my score →';
  bottom.hidden=false;focus(by('answer'))
 };tray.append(b)});
}
by('next').onclick=()=>{at++;if(at<rounds.length){play();focus(heading);return}
 done=true;by('game').hidden=true;by('end').hidden=false;by('tally').textContent=record.filter(Boolean).length+' of '+rounds.length+' found';by('pattern').textContent=record.map(x=>x?'✓':'×').join('  ');by('shareTitle').textContent='Challenge a friend';by('copy').textContent='Copy my score and link';focus(by('tally'))};
by('restart').onclick=()=>{pass++;at=0;record=[];done=false;status.textContent='';by('shareTitle').textContent='Play together';by('copy').textContent='Copy game link';play();focus(heading)};
target.searchParams.set('via','group');
const content=()=>({title:'Verse Detour',text:'Verse Detour · '+(daily?date:by('period').textContent)+(done?' · '+record.filter(Boolean).length+'/'+rounds.length+' '+record.map(x=>x?'🟩':'⬜').join(''):'')+'\nCan you find the detail from a different Bible story?',url:target.href});
by('copy').onclick=async()=>{const x=content(),txt=x.text+'\n'+x.url;try{await navigator.clipboard.writeText(txt);status.textContent='Copied. No answers included.'}catch{status.textContent=txt}};
if(navigator.share){by('send').hidden=false;by('send').onclick=async()=>{try{await navigator.share(content())}catch(e){if(e.name!=='AbortError')status.textContent='Use Copy game link instead.'}}}
if(by('print')){by('print').hidden=false;by('print').onclick=()=>window.print()}
if(by('previous')){const d=new Date(Date.parse(date)-86400000).toISOString().slice(0,10);if(valid(d)){by('previous').href='?date='+d;by('previous').hidden=false}}
by('share').hidden=false;play();by('board').hidden=false;
})();
