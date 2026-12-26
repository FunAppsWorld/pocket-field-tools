(()=>{'use strict';
const cards=[...document.querySelectorAll('article[data-session]')];
const input=document.querySelector('#find-study'), result=document.querySelector('#match-count');
if(input){const norm=s=>String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const data=cards.map(a=>norm([...a.querySelectorAll('h2,.passage,dd,.action')].map(x=>x.textContent).join(' ')));
const filter=()=>{let words=norm(input.value).split(' ').filter(Boolean), count=0;cards.forEach((a,i)=>{a.hidden=!words.every(w=>data[i].includes(w));if(!a.hidden)count++});result.textContent=count+' of '+cards.length+' sessions'};input.addEventListener('input',filter);
const clear=()=>{const a=cards.find(x=>'#'+x.id===location.hash);if(a&&a.hidden){input.value='';filter();a.scrollIntoView()}};
addEventListener('hashchange',clear);filter();}
let current;function done(){document.body.classList.remove('print-one');current?.classList.remove('print-current');current=null}
addEventListener('afterprint',done);
document.addEventListener('click',async ev=>{const b=ev.target.closest('button[data-action]');if(!b)return;const a=b.closest('article'), status=a.querySelector('.status'),heading=a.querySelector('h2 a');
if(b.dataset.action==='print'){done();current=a;a.classList.add('print-current');document.body.classList.add('print-one');print();return}
const url=heading.href,title=heading.textContent;
try{if(b.dataset.action==='send'&&navigator.share){await navigator.share({title,text:'Read '+a.dataset.passage+' before we meet. Here are our two questions:',url});return}await navigator.clipboard.writeText(title+'\nRead '+a.dataset.passage+' before we meet.\n'+url);status.textContent='Group invite and link copied.'}
catch(e){if(e.name!=='AbortError')status.textContent='Copy the link from the session title to share it.'}});
document.querySelectorAll('.country-stores').forEach(x=>{if(!/-CA$/i.test(navigator.language||''))return;const us=x.querySelector('[data-region=us]'),ca=x.querySelector('[data-region=ca]');x.prepend(ca);ca.classList.add('cta');us.classList.remove('cta')});
})()