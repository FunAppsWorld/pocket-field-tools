(()=>{
const $=id=>document.getElementById(id), base='https://funappsworld.github.io/pocket-field-tools/genesis-quiz/';
const via=new URLSearchParams(location.search).get('via'), partner=location.hash.match(/^#creator=([a-zA-Z0-9_-]{1,64})$/);
const campaign=new Map(Object.entries({partner:'Creator',pin:'Pin',press:'Show',friend:'Friend',feed:'Feed',video:'Film',study:'Study',quiz:'Play',blog:'Blog'})).get(via);
for(const n of document.querySelectorAll('[data-apple]'))if(campaign){const u=new URL(n.href);u.searchParams.set('ct','fgGen'+campaign);n.href=u.href}
if(via==='partner'&&partner&&$('partner')){$('partner').hidden=false;$('ref').href='https://influ.to/forged/'+partner[1]}
const copy=async(t,out)=>{try{await navigator.clipboard.writeText(t);out.textContent='Copied.'}catch{out.textContent=t;out.style.overflowWrap='anywhere'}};
if($('deck')){
const cards=JSON.parse($('deck').textContent),daily=cards.length>1,day=Math.floor(Date.now()/86400000);
const order=daily?[day%18,(day+7)%18,(day+13)%18]:[0];
let count=0,pts=0,locked=false,totals=[];
const show=()=>{
 const [slug,q,a,b,key,r,answer]=cards[order[count]];
 $('step').textContent=daily?'Daily three   /   '+(count+1)+' of 3':'Take a guess   /   Genesis '+r;
 $('q').textContent=q;$('message').hidden=true;$('actions').hidden=true;locked=false;
 const mix=daily?(day+count)%2:0;
 [0,1].forEach(i=>{
 const btn=$('ans'+i);btn.disabled=false;btn.className='pick';btn.querySelector('span').textContent=[a,b][i^mix];
 btn.onclick=()=>{
 if(locked)return;locked=true;const good=(i^mix)===+key;
 pts+=Number(good);totals.push(good?'●':'○');
 $('ans0').disabled=$('ans1').disabled=true;$('ans'+(+key^mix)).classList.add('right');
 $('result').textContent=(good?'You got it. ':'Look again. ')+'Genesis '+r;
 $('why').textContent=answer;$('message').hidden=false;$('actions').hidden=false;
 if(daily){$('details').href=slug+'.html?via=quiz';$('next').hidden=count===2;if(count===2){$('step').textContent='Your score   /   '+pts+' of 3   '+totals.join(' ');$('score').hidden=false;$('score').textContent=pts===3?'Three for three. Can a friend match you?':'The surprise is where the reading starts. Try the next round at midnight UTC.';$('hint').hidden=true}}
 else{$('deep').open=true}
 };
 });
};
show();
if(daily){
 $('next').onclick=()=>{if(!locked||count>=2)return;count++;show();$('ans0').focus()};
 $('hint').textContent='New questions at midnight UTC. Today’s round ends '+new Date((day+1)*86400000).toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'})+' local time.';
}
$('share').onclick=async()=>{
 const url=daily?base+'?via=friend':base+cards[0][0]+'.html?via=friend';
 const msg=daily?(count===2&&locked?'I scored '+pts+'/3 on today’s Genesis quiz. Can you beat my memory?':'Can you get all three Genesis questions right today?'):cards[0][1]+' Choose before you read the passage.';
 if(navigator.share){try{await navigator.share({text:msg,url});return}catch(e){if(e.name==='AbortError')return}}
 await copy(msg+' '+url,$('copied'));
};
}
if($('affiliate')){
 const update=()=>{const input=$('affiliate').value.trim(),match=input.match(/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{1,64})\/?$/);
 $('notice').textContent=input&&!match?'That format is unrecognized. Only ordinary links are shown.':match?'Disclosure added to all 18 scripts. Confirm the link belongs to you before sharing.':'Showing ordinary links without affiliate credit.';
 document.querySelectorAll('.host').forEach(el=>{
 const link=base+el.id+'.html?via=partner'+(match?'#creator='+match[1]:'');
 const caption=(match?'Ad · I may earn a commission on qualifying FORGED purchases through my link. ':'')+el.dataset.question+' '+el.dataset.open+' Try the free Genesis quiz from the makers of FORGED. '+link;
 el.querySelector('textarea').value=caption;el.querySelector('.preview').href=link;el.querySelector('.copy').onclick=()=>copy(caption,el.querySelector('output'));el.querySelector('output').textContent='';
 });
 };$('affiliate').oninput=update;update();
}
})();
