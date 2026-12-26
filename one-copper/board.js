(()=>{
const $=s=>document.getElementById(s),rows=JSON.parse($('rows').textContent),params=new URLSearchParams(location.search),id=Number(params.get('study')),day=Math.floor(Date.now()/86400000),r=rows[id-1]||rows[day%18],via=params.get('via'),suffix=({host:'Host',friend:'Peer',study:'Study',tools:'Tools',play:'Play',spot:'Spot',feed:'Feed',match:'Match',club:'Club'})[via],channel=typeof suffix==='string'?suffix:'Web',base='https://funappsworld.github.io/pocket-field-tools/one-copper/index.html';
let seed=(id===r.id?50000+id:day)*137,random=()=>((seed=seed*16807%2147483647)/2147483647),targets=[0,1,2].map(()=>Math.floor(random()*100)),n=0,score=0,done=true,timer,end;
function track(step){for(let a of document.querySelectorAll('[data-store]')){let u=new URL(a.href);u.searchParams.set('ct','fgCu'+step+channel+r.id);a.href=u.href}}
track('Open');$('ref').textContent=r.ref;$('q').textContent=r.q;$('explain').textContent=r.study;$('action').textContent=r.doit;$('study').href='../'+r.p;$('host').value=r.ask+' Read '+r.ref+' together. Start with the free One Copper game by Honest Little Apps, maker of FORGED. '+base+'?study='+r.id+'&via=host';
$('caption').textContent=id===r.id?r.host+' · '+r.ref:new Date(day*86400000).toISOString().slice(0,10)+' · Daily round · resets at midnight UTC';
for(let b of document.querySelectorAll('[data-copy]'))b.onclick=async()=>{let t=$(b.dataset.copy);t.select();try{await navigator.clipboard.writeText(t.value);b.textContent='Copied'}catch{b.textContent='Select and copy'}};
for(let value of (r.id%3===1?[r.b,r.a]:[r.a,r.b])){let b=document.createElement('button');b.textContent=value;$('choices').append(b);b.onclick=()=>{for(let c of $('choices').children)c.disabled=true;$('result').textContent=(value===r.a?'That’s it. ':'Look again. ')+r.a+'.';$('answer').hidden=false;track('Read')}}
function finish(i){
 if(done)return;done=true;clearInterval(timer);let k=targets[n],q=Math.floor(k/50)*2+Number(k%10>=5);score+=Number(q===i);
 for(let b of $('picks').children)b.disabled=true;
 $('board').children[q].children[(Math.floor(k/10)%5)*5+k%5].classList.add('hit');
 $('clock').textContent=(i<0?'Time’s up. ':i===q?'You found it. ':'Look for the ring. ')+ 'ABCD'[q]+' · Row '+(1+Math.floor(k/10))+', column '+(1+k%10);
 n++;$('next').hidden=n===3;
 if(n===3){$('finish').hidden=false;$('score').textContent=score+' / 3 corners found';$('peer').value='I got '+score+'/3 on One Copper'+($('slow').checked?' (untimed)':' (7 seconds each)')+'. Can you find the odd marble? '+base+'?via=friend'+(id===r.id?'&study='+id:'');track('Done')}
}
function start(){if(!done||n===3)return;done=false;$('start').hidden=$('next').hidden=true;$('slow').disabled=$('shape').disabled=true;$('board').replaceChildren();
for(let quadrant=0;quadrant<4;quadrant++){let tile=document.createElement('div');for(let j=0;j<25;j++){let m=document.createElement('i'),k=Math.floor(quadrant/2)*50+quadrant%2*5+Math.floor(j/5)*10+j%5;if(k===targets[n])m.className=$('shape').checked?'odd shape':'odd';tile.append(m)}$('board').append(tile)}
for(let b of $('picks').children)b.disabled=false;$('clock').scrollIntoView({block:'start'});
if($('slow').checked){$('clock').textContent='Round '+(n+1)+' · Take your time';return}
end=performance.now()+7000;function tick(){let left=Math.ceil((end-performance.now())/1000);if(left<=0)finish(-1);else $('clock').textContent='Round '+(n+1)+' · '+left+' s'}timer=setInterval(tick,100);tick()}
Array.from($('picks').children).forEach((b,i)=>b.onclick=()=>finish(i));$('next').onclick=$('start').onclick=start;
})();