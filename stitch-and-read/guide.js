'use strict';
const id=s=>document.getElementById(s), q=new URLSearchParams(location.search), pat=id('stitch'), routes=['pin','gift','host','rss','note','blue','maker','print','share','club','web','craft','tip','mail','reader','group','arts','family','guide','wood','list','social','blog','shop'];
const via=routes.includes(q.get('via'))?q.get('via'):'web';
const root='https://funappsworld.github.io/pocket-field-tools/stitch-and-read/';
const baseLink=root+location.pathname.split('/').pop();
if(id('apple')){const u=new URL(id('apple').href);u.searchParams.set('ct','fgStitch'+via);id('apple').href=u.href}
const code=s=>{const m=/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{1,64})\/?$/.exec(s);return m&&!/yourcode|example|placeholder/i.test(m[1])?m[1]:''};
function offer(){const b=id('partner');if(!b||!pat)return;b.replaceChildren();
 const m=/^#partner=([a-zA-Z0-9_-]{1,64})$/.exec(location.hash);
 if(via==='host'&&m&&code('https://influ.to/forged/'+m[1])){const a=document.createElement('a');a.href='https://influ.to/forged/'+m[1];a.textContent='Use the creator’s FORGED link ↗';a.rel='nofollow sponsored noreferrer';const p=document.createElement('p');p.textContent='The creator who shared this pattern may earn a commission if you buy through their link or code '+m[1]+'. You can also go straight to Apple below.';b.append(p,a,document.createElement('hr'));location.hash.includes('partner=')&&(id('creatorinfo').hidden=false)}
}
offer();
async function copy(t,msg){try{await navigator.clipboard.writeText(t);id(msg).textContent='Copied.'}catch{if(id('copybox')){id('copybox').select();id(msg).textContent='Text selected. Choose Copy.'}else id(msg).textContent=t}}
if(pat){
 const g=JSON.parse(id('cells').textContent),key='stitchRow:'+location.pathname;
 let y=0;
 try{y=Math.max(0,Math.min(63,Number(localStorage.getItem(key))||0))}catch{}
 function show(){
 id('mark').setAttribute('y',10*Math.min(y,62)+10);id('mark').style.visibility=y===63?'hidden':'visible';
 id('step').textContent=y===63?'All 63 rows complete':'Row '+(y+1)+' of 63';
 id('progress').value=y;
 const runs=[];for(let c of g[y]||[]){let a=runs.at(-1);if(a&&a.c===c)a.n++;else runs.push({c,n:1})}
 id('rowtext').textContent=y===63?'Time to add your note.':runs.map(({c,n})=>n+[' blank',' ×',' ●',' ▲'][c]).join('  ');
 id('prev').disabled=y===0;id('next').disabled=y===63;
 try{localStorage.setItem(key,y)}catch{}
 }
 id('next').onclick=()=>{if(y<63)y++;show()};id('prev').onclick=()=>{if(y>0)y--;show()};id('reset').onclick=()=>{y=0;show()};show();
 id('fabric').onchange=()=>{let c=Number(id('fabric').value);id('size').textContent=[1,2.54].map((a,k)=>[21,63].map(n=>(n/c*a).toFixed(2)).join(' × ')+(k?' cm':' in')).join('  /  ')};id('fabric').onchange();
 if(location.hash==='#read')id('read').scrollIntoView();
 id('share').onclick=async()=>{const url=baseLink+'?via=share#read',title=document.title;if(navigator.share){try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}}copy(url,'msg')};
}
if(id('print'))id('print').onclick=()=>window.print();
if(id('recipient'))id('recipient').oninput=()=>{id('personal').textContent=id('recipient').value.trim()||'________________'};
if(id('kits')){
 const kits=JSON.parse(id('kits').textContent),picker=id('pick');
 function change(){
 const [slug,title,ref,hook,comment,action,note,tip,format,workshop,question]=kits[picker.selectedIndex];
 const raw=id('ref').value.trim(), c=code(raw);
 id('warn').textContent=raw&&!c?'Use your issued influ.to/forged/ link. The invalid link was left out.':'';
 id('motif').src='charts/'+slug+'.svg';id('method').textContent=format;id('how').textContent=workshop;
 const u=root+slug+'-bible-bookmark.html?via=host'+(c?'#partner='+c:'');id('open').href=u;
 id('gift').href='gifts/'+slug+'.html';
 id('copybox').value=(c?'I may earn a commission if you buy FORGED through my link or code.\n\n':'')+question+'\n\n'+ref+' · '+action+'\n\nMake the '+title.toLowerCase()+' bookmark with a free counted chart or print the paper version from the makers of FORGED.\n'+u+(c?'\n\nFORGED for iPhone and iPad · The three-minute daily devotional is free. Day 1 of the optional journey is free; Days 2–90 require Premium.\nhttps://influ.to/forged/'+c+' · Code '+c:'');
 id('msg').textContent='';
 }
 if(kits.some(a=>a[0]===location.hash.slice(1)))picker.value=location.hash.slice(1);
 picker.onchange=()=>{history.replaceState(null,'','#'+picker.value);change()};id('ref').oninput=change;id('copy').onclick=()=>copy(id('copybox').value,'msg');change()
}
// Keep the reading printable. A recipient who has already scanned the gift can go straight to Apple.
if(id('apple')){
 const offerPanel=id('app'),apple=id('apple');
 const card=document.createElement('figure'),scan=document.createElement('img'),cap=document.createElement('figcaption');
 card.className='desktopScan';scan.src=root+'phone.svg';scan.alt='QR code for FORGED on the Apple App Store';scan.width=162;scan.height=162;cap.textContent='Scan with your iPhone to open the App Store';card.append(scan,cap);offerPanel.prepend(card);
 if(pat&&via==='gift'){
  const read=id('read'),cta=read.querySelector('a[href="#app"]');
  cta.href=apple.href;cta.textContent='Try FORGED daily free ↗';
  const msg=document.createElement('p');msg.className='small';msg.textContent='For iPhone and iPad. Daily Bible for Men. Days 2–90 require Premium.';cta.parentElement.after(msg);
 }
 if(!pat&&!id('kits')&&!id('recipient')){
  const top=document.querySelector('.hero .small'),gift=document.createElement('a');
  gift.href=apple.href;gift.textContent='Try FORGED daily free on iPhone or iPad ↗';top.append(document.createElement('br'),gift,document.createTextNode(' · Days 2–90 require Premium.'));
 }
}
