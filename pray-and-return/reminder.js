(()=>{
const $=id=>document.getElementById(id),via=new URLSearchParams(location.search).get('via'),ch=({host:'Host',peer:'Peer',rss:'RSS',desk:'Desk',mark:'Mark',list:'List',tools:'Tools',hub:'Hub',guides:'Guides',care:'Care',offline:'Offline',pwa:'PWA',follow:'Follow'})[via];
const retirement=location.pathname.endsWith('/prayer-for-retirement.html');
const source=new URLSearchParams(location.search).get('utm_source');
const referral=new Map([['ministerialmanual','Manual'],['askralph','Ralph'],['askhilary','Hilary'],['meethope','Hope']]);
const channel=retirement?(referral.get(source)||'Retire'+(typeof ch==='string'?ch:'Web')):(typeof ch==='string'?ch:'Web');
function tag(step){document.querySelectorAll('[data-store]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct','fgReturn'+step+channel);a.href=u.href})}
tag('Read');
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('off').textContent='Offline guide ready. You can read all 18 guides and make calendar files here without a connection.'}).catch(()=>{$('off').textContent='Offline saving unavailable here. Try opening in your main browser online.'});
if($('follow')){
const show=()=>{if(location.hash==='#follow'){$('follow').open=true;$('follow').scrollIntoView()}};
$('follow').addEventListener('toggle',()=>{if($('follow').open)tag('Again')});
window.addEventListener('hashchange',show);
document.querySelector('a[href="#follow"]').addEventListener('click',()=>{$('follow').open=true});
show()
}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{let t=$(b.dataset.copy);t.select();try{await navigator.clipboard.writeText(t.value);b.textContent='Copied'}catch{b.textContent='Select and copy'}});
if(!$('when')){document.querySelectorAll('main a[data-path]').forEach(a=>{if(typeof ch==='string'){let u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href}});return}
const pad=n=>String(n).padStart(2,'0'),local=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes()),stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
function set(days){let d=new Date();d.setDate(d.getDate()+days);d.setHours(18,0,0,0);$('when').value=local(d);$('ready').hidden=true}
set(1);$('when').oninput=()=>$('ready').hidden=true;
document.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>set(+b.dataset.days));
$('plan').onsubmit=e=>{e.preventDefault();let d=new Date($('when').value);if(!(d>new Date())){$('status').textContent='Choose a future time.';$('ready').hidden=true;return}
let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Pray and Return//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@funappsworld.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(d),'DTEND:'+stamp(new Date(+d+300000)),'SUMMARY:Take five minutes','DESCRIPTION:Pause and follow through on your promise.','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Take five minutes','END:VALARM','END:VEVENT','END:VCALENDAR',''];
let a=$('save');if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));$('status').textContent='Ready for '+d.toLocaleString()+'. Open the file and confirm the event and alert in your calendar.';$('ready').hidden=false;tag('Plan')};
})();