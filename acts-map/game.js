(()=>{
'use strict';
const $=id=>document.getElementById(id),cities=JSON.parse($('places').textContent),args=new URLSearchParams(location.search),now=Math.floor(Date.now()/86400000),saved=Number(args.get('day')),day=Number.isInteger(saved)&&saved>=20700&&saved<=now?saved:now,root='https://funappsworld.github.io/pocket-field-tools/acts-map/',originSite=(document.referrer.split('/')[2]||'').replace(/^www\./,''),via=args.get('via')||(originSite==='dles.today'?'dlestoday':originSite==='mydles.com'?'quiz':''),channels={dlestoday:'DlesToday',mapcard:'PinMap',earth:'Earth',gis:'GIS',lab:'Lab',duo:'Duo',dispatch:'Mail',desk:'Desk',scroll:'Scroll',scale:'Scale',word:'Word',host:'Host',friend:'Peer',geo:'Geo',map:'Map',plan:'Plan',restart:'Restart',index:'Index',play:'Play',link:'Link',atlas:'Atlas',daily:'Daily',quiz:'Quiz',club:'Club',feed:'Feed'},suffix=Object.hasOwn(channels,via)?channels[via]:self!==top?'Embed':'Web',one=Number(document.body.dataset.place);
let seed=day*71+17,rand=()=>((seed=seed*16807%2147483647)/2147483647);
function mix(list){let a=list.slice();for(let k=a.length-1;k>0;k--){let i=Math.floor(rand()*(k+1));[a[k],a[i]]=[a[i],a[k]]}return a}
const round=one?[cities[one-1]]:mix(cities).slice(0,3),date=new Date(day*86400000).toISOString().slice(0,10);
let n=0,marks=[],active=true;
function distance(a,b){let rad=Math.PI/180;return Math.round(12742*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2)))}
function track(stage){for(let a of document.querySelectorAll('[data-store]')){let u=new URL(a.href);u.searchParams.set('ct','fgActs'+(a.dataset.stage||stage)+suffix);a.href=u.href}}
function copy(b,t){if(!$(b))return;$(b).onclick=async()=>{let box=$(t);box.select();try{await navigator.clipboard.writeText(box.value);$(b).textContent='Copied'}catch{$(b).textContent='Select text and copy'}}}
if(['mapcard','quiz','dlestoday'].includes(via)){
 for (let a of document.querySelectorAll('a[href]')){
  let h=a.getAttribute('href');
  if (!/^[a-z0-9-]+\.html(?:#.*)?$/.test(h))continue;
  let dest=new URL(a.href);dest.searchParams.set('via',via);a.href=dest.href;
 }
}
if($('route-picks')){
 let box=$('route-picks'),feedback=$('route-result');
 box.hidden=false;
 for (let b of box.querySelectorAll('button')){
  b.onclick=()=>{
   for(let item of box.querySelectorAll('button')){
    item.className=item.dataset.key==='true'?'hit':(item===b?'miss':'');
    item.setAttribute('aria-pressed',String(item===b));
   }
   feedback.textContent=(b.dataset.key==='true'?'Exactly. ':'The missing stops were Samothrace and Neapolis. ')+ 'They sailed to the island of Samothrace, reached Neapolis the next day and went inland to Philippi. Now try the map.';
   $('route-map').textContent='Find Philippi on the map ↑';
  };
 }
}
copy('copy','scorelink');copy('send','invitation');
function draw(){
 active=true;$('answer').hidden=true;$('next').hidden=true;$('pins').replaceChildren();$('options').replaceChildren();
 let target=round[n],pins=[target];for(let c of mix(cities)){if(pins.every(p=>distance(c,p)>460))pins.push(c);if(pins.length===3)break}
 pins=mix(pins);$('question').textContent='Where is '+target.city+'?';$('number').textContent=(one?'Field study':date+' · '+(n+1)+' / 3')+'   ·   Acts '+target.ref;
 $('hint').textContent=target.hint;
 let letters='ABC',controls=[];
 pins.forEach((c,i)=>{
 let pin=document.createElement('button'),choice=document.createElement('button');pin.textContent=letters[i];pin.setAttribute('aria-label','Pin '+letters[i]);pin.style.left=((c.lon-9)/30*100)+'%';pin.style.top=((45-c.lat)/17*100)+'%';
 choice.textContent=letters[i]+' · '+c.lat.toFixed(1)+'°N '+c.lon.toFixed(1)+'°E';$('pins').append(pin);$('options').append(choice);controls.push([pin,choice]);
 pin.onclick=choice.onclick=()=>{
 if(!active)return;active=false;let good=target===c;marks.push(good?'●':'○');
 controls.forEach(([a,b],k)=>{a.disabled=b.disabled=true;b.textContent=letters[k]+' · '+pins[k].city;if(pins[k]===target)a.className=b.className='hit';else if(i===k)a.className=b.className='miss'});
 $('verdict').textContent=good?'Right on the map.':c.city+' is about '+distance(c,target).toLocaleString('en-US')+' km from '+target.city+' in a straight line.';
 $('truth').textContent=letters[pins.indexOf(target)]+' · '+target.city+' · '+target.lat.toFixed(2)+'°N '+target.lon.toFixed(2)+'°E';
 $('prompt').textContent=target.act;$('more').href=one?'#story':target.slug+'?via='+(['quiz','dlestoday','mapcard'].includes(via)?via:'daily')+'#story';$('more').textContent='Read the story behind '+target.city+' →';$('answer').hidden=false;
 if(n+1<round.length){$('next').hidden=false}else{
 $('finish').hidden=false;$('score').textContent=marks.filter(m=>m==='●').length+' / '+marks.length+'   '+marks.join(' ');
 $('scorelink').value=(one?target.hook+'. Can you put '+target.city+' on the map? '+root+target.slug+'?via=friend':'Acts Bearings · '+date+' · '+marks.join(' ')+'  Can you find the same three cities? '+root+'index.html?via=friend&day='+day);
 $('finish').after($('app'));if($('map-scan'))$('map-scan').hidden=false;track(one?'Place'+one:'Finish')}
 $('answer').focus({preventScroll:true});$('answer').scrollIntoView({block:n+1===round.length && matchMedia('(max-width:739px)').matches?'start':'nearest'})
 }
 })
}
$('next').onclick=()=>{if(active||n+1>=round.length)return;n++;draw();$('question').focus({preventScroll:true});$('board').scrollIntoView({block:'start'})};
track(one?'Read'+one:'Start');draw();
})();