(()=>{
'use strict';
const $=id=>document.getElementById(id),cities=JSON.parse($('places').textContent),args=new URLSearchParams(location.search),now=Math.floor(Date.now()/86400000),saved=Number(args.get('day')),day=Number.isInteger(saved)&&saved>=20700&&saved<=now?saved:now,root='https://funappsworld.github.io/pocket-field-tools/acts-map/',originSite=trustedHost(document.referrer),via=args.get('via')||(originSite==='dles.today'?'dlestoday':originSite==='mydles.com'?'quiz':!args.has('via')&&originSite==='dailyguessing.org'?'dailyguessing':''),channels={dailyguessing:'DailyGuessing',dlestoday:'DlesToday',mapcard:'PinMap',earth:'Earth',gis:'GIS',lab:'Lab',duo:'Duo',dispatch:'Mail',desk:'Desk',scroll:'Scroll',scale:'Scale',word:'Word',host:'Host',friend:'Peer',geo:'Geo',map:'Map',plan:'Plan',restart:'Restart',index:'Index',play:'Play',link:'Link',atlas:'Atlas',daily:'Daily',quiz:'Quiz',club:'Club',feed:'Feed'},suffix=Object.hasOwn(channels,via)?channels[via]:self!==top?'Embed':'Web',one=Number(document.body.dataset.place);
function trustedHost(ref){try{const u=new URL(ref);if(u.protocol!=='https:'||u.username||u.password||u.port)return '';return u.hostname.replace(/^www\./,'')}catch{return ''}}
const newSource=via==='dailyguessing';
let seed=day*71+17,rand=()=>((seed=seed*16807%2147483647)/2147483647);
function mix(list){let a=list.slice();for(let k=a.length-1;k>0;k--){let i=Math.floor(rand()*(k+1));[a[k],a[i]]=[a[i],a[k]]}return a}
const round=one?[cities[one-1]]:mix(cities).slice(0,3),date=new Date(day*86400000).toISOString().slice(0,10);
let n=0,marks=[],active=true;
const optionalRegions=[['ie','Ireland'],['nz','New Zealand'],['sg','Singapore'],['za','South Africa'],['in','India'],['ph','Philippines'],['hk','Hong Kong'],['my','Malaysia']];
function wayfoldURL(region,tag){const u=new URL('https://apps.apple.com/'+region+'/app/wayfold-understand-the-bible/id6820304462');u.searchParams.set('pt','129123876');u.searchParams.set('ct',tag);u.searchParams.set('mt','8');return u.href}
function tagWayfoldFinish(href){try{const u=new URL(href);if(u.protocol==='https:'&&u.hostname==='apps.apple.com'&&u.pathname.endsWith('/id6820304462')&&u.searchParams.get('pt')==='129123876'&&u.searchParams.get('mt')==='8'){u.searchParams.set('ct',newSource?'wfDailyGuessingFinish27':'wfActsFinish27');return u.href}}catch{}return href}
function placeInvite(city,dayValue){const u=new URL(root+city.slug);u.searchParams.set('via','friend');u.searchParams.set('day',String(dayValue));return 'Can you put '+city.city+' on the map? Try the same Acts '+city.ref+' field study. '+u.href}
const wayfold=$('wayfold-acts-map');
function addWayfoldChoices(){
 if(!wayfold||wayfold.querySelector('.wf-extra-regions'))return;
 const old=wayfold.querySelector('[aria-label="Choose your App Store country"]');if(!old)return;
 if(newSource){for(const a of wayfold.querySelectorAll('a[href*="apps.apple.com"]')){try{const u=new URL(a.href);if(u.protocol==='https:'&&u.hostname==='apps.apple.com'&&u.pathname.endsWith('/id6820304462')&&u.searchParams.get('pt')==='129123876'){u.searchParams.set('ct','wfDailyGuessing27');a.href=u.href}}catch{}}}
 const menu=document.createElement('details');menu.className='wf-extra-regions';menu.style.margin='8px 0 12px';
 const summary=document.createElement('summary');summary.textContent='More App Store countries';summary.style.cursor='pointer';menu.append(summary);
 const list=document.createElement('div');list.setAttribute('aria-label','Eight additional App Store countries');
 for(const [code,label] of optionalRegions){const a=document.createElement('a');a.className='wf-map-store';a.href=wayfoldURL(code,newSource?'wfDailyGuessing27':'wfActsMapMore27');a.textContent=label+' ↗';a.style.minHeight='44px';list.append(a)}
 menu.append(list);old.after(menu)
}
function showWayfoldAfterFinish(){if(!wayfold)return;for(const a of wayfold.querySelectorAll('a[href*="apps.apple.com"]'))a.href=tagWayfoldFinish(a.href);$('finish').after(wayfold)}
addWayfoldChoices();

function distance(a,b){let rad=Math.PI/180;return Math.round(12742*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2)))}
function track(stage){for(let a of document.querySelectorAll('[data-store]')){let u=new URL(a.href);u.searchParams.set('ct','fgActs'+(a.dataset.stage||stage)+suffix);a.href=u.href}}
function copy(b,t){if(!$(b))return;$(b).onclick=async()=>{let box=$(t);box.select();try{await navigator.clipboard.writeText(box.value);$(b).textContent='Copied'}catch{$(b).textContent='Select text and copy'}}}
if(['mapcard','quiz','dlestoday','dailyguessing'].includes(via)){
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
 $('prompt').textContent=target.act;$('more').href=one?'#story':target.slug+'?via='+(['quiz','dlestoday','mapcard','dailyguessing'].includes(via)?via:'daily')+'#story';$('more').textContent='Read the story behind '+target.city+' →';$('answer').hidden=false;
 if(n+1<round.length){$('next').hidden=false}else{
 $('finish').hidden=false;$('score').textContent=marks.filter(m=>m==='●').length+' / '+marks.length+'   '+marks.join(' ');
 $('scorelink').value=(one?placeInvite(target,day):'Acts Bearings · '+date+' · '+marks.join(' ')+'  Can you find the same three cities? '+root+'index.html?via=friend&day='+day);
 $('finish').after($('app'));showWayfoldAfterFinish();if($('map-scan'))$('map-scan').hidden=false;track(one?'Place'+one:'Finish')}
 $('answer').focus({preventScroll:true});$('answer').scrollIntoView({block:n+1===round.length && matchMedia('(max-width:739px)').matches?'start':'nearest'})
 }
 })
}
$('next').onclick=()=>{if(active||n+1>=round.length)return;n++;draw();$('question').focus({preventScroll:true});$('board').scrollIntoView({block:'start'})};
track(one?'Read'+one:'Start');draw();
})();