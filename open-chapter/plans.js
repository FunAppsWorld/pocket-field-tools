const $=s=>document.getElementById(s),sum=a=>a.reduce((x,y)=>x+y,0),duration=(n,w)=>{let s=Math.ceil(n*60/w);return Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s'};
function divide(c,k){
let left=sum(c.w),start=0,out=[],num=i=>c.nums?c.nums[i]:i+1;
for(let i=k;i>0;i--){let goal=left/i,n=c.w[start],end=start;
while(end+1<=c.w.length-i&&(i===1||Math.abs(goal-n-c.w[end+1])<=Math.abs(goal-n))){end++;n+=c.w[end]}
out.push([num(start),num(end),n]);left-=n;start=end+1}
return out}
const query=new URLSearchParams(location.search),source=/^(?:n[0-9]{3}|card)$/.test(query.get('ref'))?query.get('ref'):'web';
const speed=()=>Number($('pace').value),book=window.book;
function publisherCard(book,c,pace,parts,href){
const time=duration(sum(c.w),pace),name=book.name+' '+c.n,lead='Could you read '+name+' in '+time+'?',goal='Read the chapter, then try the missing word in verse '+c.v+'.',details=sum(c.w)+' words at '+pace+' words per minute · '+parts.length+(parts.length===1?' reader':' readers'),credit='Free reading tool by Honest Little Apps, makers of FORGED.',safe=href.replaceAll('&','&amp;');
return {text:[lead,details,goal,href,credit].join(' '),html:'<div style="max-width:520px;padding:20px;border:1px solid #afc7be;border-radius:14px;background:#f7f4ea;color:#14383c;font:16px/1.5 Arial,sans-serif"><strong style="font-size:12px;letter-spacing:1px">OPEN CHAPTER · WORLD ENGLISH BIBLE</strong><p style="font:26px/1.15 Georgia,serif;margin:14px 0">'+lead+'</p><p>'+details+'<br>'+goal+'</p><a style="display:inline-block;background:#14383c;color:#ffffff;border-radius:7px;padding:10px 14px" href="'+safe+'">Open the free reading plan →</a><p style="margin:14px 0 0;font-size:13px">'+credit+'</p></div>'}}
if(book){
let block=document.createElement('details');block.id='publisher';block.style.cssText='margin:22px 0;padding:15px;border:1px solid #b7bfba;border-radius:10px';
block.innerHTML='<summary>Share this chapter in a newsletter or on your site</summary><p>Select your pace and readers above. Copy the text for an email, or paste the HTML into a website that accepts it. The card contains one link and no scripts. Reading times are estimates.</p><div id="preview"></div><p><button id="txt">Copy text</button> <button id="markup">Copy HTML</button></p><output id="sendstatus" aria-live="polite"></output>';
$('plan').insertAdjacentElement('afterend',block)}
function update(){
let w=speed();
document.querySelectorAll('[data-words]').forEach(el=>el.textContent=duration(+el.dataset.words,w));
if(!book){let size=Number($('minutes').value)*w;let r=window.list.filter(x=>x[2]<=size);$('count').textContent=r.length+' chapters fit. These come closest to your time limit.';$('pick').innerHTML=r.sort((a,b)=>b[2]-a[2]).slice(0,8).map(([name,url,n])=>'<a href="'+url+'">'+name+' · '+duration(n,w)+'</a>').join('');return}
let c=book.chapters[Number($('chapter').value)-1],n=sum(c.w),parts=divide(c,Math.min(+$('readers').value,c.w.length));
document.querySelectorAll('[data-cardbox]').forEach(box=>{box.hidden=Number(box.dataset.cardbox)!==c.n});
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
let referral=new URL(u.href);referral.searchParams.set('ref',source==='web'?'card':source);
let card=publisherCard(book,c,w,parts,referral.href);$('preview').innerHTML=card.html;$('sendstatus').textContent='';
for(let [id,val] of [['txt',card.text],['markup',card.html]])$(id).onclick=async()=>{try{await navigator.clipboard.writeText(val);$('sendstatus').textContent=id==='txt'?'Newsletter text copied.':'HTML copied.'}catch{$('sendstatus').textContent=val}};
let here=new URL(location.href);here.searchParams.set('c',c.n);here.searchParams.set('pace',w);here.searchParams.set('readers',parts.length);history.replaceState(null,'',here.href);
}
for(let id of ['pace','chapter','readers','minutes']){let el=$(id);if(!el)continue;let p=query.get(id==='chapter'?'c':id);if(p&&[...el.options].some(o=>o.value===p))el.value=p;el.onchange=update}
if(book)document.querySelectorAll('[data-ch]').forEach(a=>a.onclick=e=>{e.preventDefault();$('chapter').value=a.dataset.ch;update();$('plan').scrollIntoView();$('chapter').focus({preventScroll:true})});
update()