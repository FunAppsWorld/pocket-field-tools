(()=>{
'use strict';
const $=s=>document.getElementById(s), els=s=>Array.from(document.querySelectorAll(s));
const kinds=['notice','talk','act','pray'],labels=['Look again','Ask a friend','Try it today','A short prayer'];
const folder=new URL('./',location.href),clean=$('book').value;
const source=new URLSearchParams(location.search).get('via')||'read';
const key=/^(pin|pinterest)$/i.test(source)?'cc27pin':/^(share|scan|group|feed|card|post|guide)$/i.test(source)?'cc27share':'cc27read';
const pages=['baea0fdf-c542-4dbf-8c03-fddb1ea59da4','','c10c2843-2ecf-4d55-a724-9b1650e18481','3f040fe5-26b3-426e-a8f4-4025a6dfa012'];
let at=0,pos=0;const chapters=els('.ch');
function showStore(i){
 const link=new URL('https://apps.apple.com/app/id6794772046');
 link.searchParams.set('pt','129123876');link.searchParams.set('ct',key);link.searchParams.set('mt','8');if(pages[i])link.searchParams.set('ppid',pages[i]);
 $('ios').href=link.href;$('qr').src='qr-'+key+'-'+i+'.png';
 if($('offerLine'))$('offerLine').textContent=['Want help reading the Bible?','Give tomorrow a starting point.','Put one verse into practice.','Ready for three quiet minutes?'][i];
 if($('pitch'))$('pitch').textContent=['Start with 12 free Bible Basics lessons, or try Joshua 1:9 on Day 1.','FORGED begins with Joshua 1:9, one practical challenge and time to pray.','Try a challenge, an act of service or a mobility alternative with Joshua 1:9 on Day 1.','Day 1 pairs Joshua 1:9 with a practical challenge and a quiet prayer timer.'][i];
}
function setForm(){
 const n=+$('book').selectedOptions[0].dataset.count;
 $('number').replaceChildren(...Array.from({length:n},(_,i)=>new Option(String(i+1),i+1)));
}
$('book').onchange=setForm;
$('jump').onsubmit=ev=>{ev.preventDefault();const slug=$('book').value,hash='#'+kinds[pos]+$('number').value;
 if(chapters.length&&slug===clean){location.hash=hash;choose(true)}
 else{const u=new URL(slug+'.html',folder);if(key==='cc27pin')u.searchParams.set('via','pin');if(key==='cc27share')u.searchParams.set('via','share');u.hash=hash;location.assign(u.href)}
};
if(!chapters.length){
 showStore(1);$('search').oninput=()=>{let s=$('search').value.toLowerCase().trim();let count=0;els('#library a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(s);if(!a.hidden)count++});$('found').textContent=count?count+' books':'No matching book. Try a shorter title.'};
 $('jump').hidden=false;return;
}
function choose(scroll){
 const m=location.hash.match(/^#(notice|talk|act|pray)([1-9][0-9]?)$/);
 if(!m&&scroll&&location.hash)return;
 at=m&&+m[2]<=chapters.length?+m[2]-1:0;pos=m?kinds.indexOf(m[1]):0;
 const ch=chapters[at];chapters.forEach(c=>c.classList.toggle('current',c===ch));
 $('book').value=clean;setForm();$('number').value=at+1;
 $('passage').href=ch.querySelector('h3 a').href;$('passage').textContent='Read '+ch.querySelector('h3 a').textContent+' ↗';
 $('question').textContent=ch.querySelectorAll('.entry a')[pos].textContent;
 $('focus').dataset.style=kinds[pos];$('focus').hidden=false;
 $('mode').textContent=labels[pos];$('status').textContent='';
 els('.opt a').forEach((el,i)=>{el.href='#'+kinds[i]+(at+1);el.setAttribute('aria-current',String(i===pos))});
 $('prev').hidden=at===0;$('next').hidden=at===chapters.length-1;
 $('prev').href='#'+kinds[pos]+at;$('next').href='#'+kinds[pos]+(at+2);
 showStore(pos);
 if(scroll&&m)$('focus').scrollIntoView({block:'start'});
}
$('jump').hidden=false;choose(false);addEventListener('hashchange',()=>choose(true));
if(location.hash.match(/^#(notice|talk|act|pray)\d+$/))addEventListener('load',()=>choose(true),{once:true});
const payload=()=>({title:chapters[at].querySelector('h3 a').textContent,text:$('question').textContent+' — '+chapters[at].querySelector('h3 a').textContent+'\nFree study from the makers of FORGED.',url:new URL(clean+'.html?via=share#'+kinds[pos]+(at+1),folder).href});
async function copy(v){try{await navigator.clipboard.writeText(v);$('status').textContent='Copied.'}catch{$('status').textContent=v}}
$('share').onclick=async()=>{const x=payload();if(navigator.share){try{await navigator.share(x);return}catch(err){if(err.name==='AbortError')return}}await copy(x.text+'\n'+x.url)};
$('copy').onclick=()=>copy(payload().url);
$('print').onclick=()=>{document.body.classList.add('single');window.print()};window.addEventListener('afterprint',()=>document.body.classList.remove('single'));
$('all').onclick=()=>{document.body.classList.remove('single');window.print()};
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)choose(true)});
})();
