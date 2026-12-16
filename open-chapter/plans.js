const $=s=>document.getElementById(s),sum=a=>a.reduce((x,y)=>x+y,0),duration=(n,w)=>{let s=Math.ceil(n*60/w);return Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s'};
function divide(c,k){
let left=sum(c.w),start=0,out=[],num=i=>c.nums?c.nums[i]:i+1;
for(let i=k;i>0;i--){let goal=left/i,n=c.w[start],end=start;
while(end+1<=c.w.length-i&&(i===1||Math.abs(goal-n-c.w[end+1])<=Math.abs(goal-n))){end++;n+=c.w[end]}
out.push([num(start),num(end),n]);left-=n;start=end+1}
return out}
const query=new URLSearchParams(location.search),source=/^n[0-9]{3}$/.test(query.get('ref'))?query.get('ref'):'web';
const speed=()=>Number($('pace').value),book=window.book;
function update(){
let w=speed();
document.querySelectorAll('[data-words]').forEach(el=>el.textContent=duration(+el.dataset.words,w));
if(!book){let size=Number($('minutes').value)*w;let r=window.list.filter(x=>x[2]<=size);$('count').textContent=r.length+' chapters fit. These come closest to your time limit.';$('pick').innerHTML=r.sort((a,b)=>b[2]-a[2]).slice(0,8).map(([name,url,n])=>'<a href="'+url+'">'+name+' · '+duration(n,w)+'</a>').join('');return}
let c=book.chapters[Number($('chapter').value)-1],n=sum(c.w),parts=divide(c,Math.min(+$('readers').value,c.w.length));
$('reading').textContent=book.name+' '+c.n+' · '+duration(n,w);
$('words').textContent=n+' words · '+c.w.length+' verse entries'+(c.nums?' · Verse numbering has a gap in this edition.':'');
let lines=parts.map(([a,b,n],i)=>'Reader '+(i+1)+' · '+(a===b?'verse '+a:'verses '+a+'–'+b)+' · '+duration(n,w));
$('lines').innerHTML=lines.map(t=>'<li>'+t+'</li>').join('');
$('challenge').textContent=book.name+' '+c.n+':'+c.v+' · WEB';
$('passage').textContent=c.t.replace(new RegExp('\\b'+c.a+'\\b'),'_____');
$('guess').value='';$('feedback').textContent='';$('copied').textContent='';
$('quiz').onsubmit=e=>{e.preventDefault();$('feedback').textContent=$('guess').value.trim().toLowerCase()===c.a.toLowerCase()?'Correct. '+c.t:'Try again, or reveal the verse below.'};
$('reveal').onclick=()=>{$('feedback').textContent=c.t};
let u=new URL(location.href);u.search='';u.searchParams.set('c',c.n);u.searchParams.set('pace',w);u.searchParams.set('readers',parts.length);u.hash='plan';
$('copy').onclick=async()=>{let txt=[$('reading').textContent,...lines,u.href].join('\n');try{await navigator.clipboard.writeText(txt);$('copied').textContent='Reading plan copied.'}catch{$('copied').textContent=txt}};
document.querySelectorAll('[data-apple]').forEach(a=>{let dest=new URL(a.href);dest.searchParams.set('ct','oc'+source+'b'+(book.bi+1)+'c'+c.n);a.href=dest.href});
let here=new URL(location.href);here.searchParams.set('c',c.n);here.searchParams.set('pace',w);here.searchParams.set('readers',parts.length);history.replaceState(null,'',here.href);
}
for(let id of ['pace','chapter','readers','minutes']){let el=$(id);if(!el)continue;let p=query.get(id==='chapter'?'c':id);if(p&&[...el.options].some(o=>o.value===p))el.value=p;el.onchange=update}
if(book)document.querySelectorAll('[data-ch]').forEach(a=>a.onclick=e=>{e.preventDefault();$('chapter').value=a.dataset.ch;update();$('plan').scrollIntoView();$('chapter').focus({preventScroll:true})});
update()