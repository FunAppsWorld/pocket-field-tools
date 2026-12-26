const $=s=>document.querySelector(s), qs=new URLSearchParams(location.search), via=qs.get('via');
const ct=({host:'Host',card:'Card',run:'Run',yt:'YT'})[via]||'Study';
for(const a of document.querySelectorAll('.store'))a.href=a.href.replace('fgGatesStudy','fgGates'+ct);
function copyText(t,el){navigator.clipboard.writeText(t).then(()=>el.textContent='Copied').catch(()=>prompt('Copy this text',t))}
if($('#share'))$('#share').onclick=async function(){
const link=$('link[rel=canonical]').href+'?via=host',txt=$('#hook').textContent+' Try this Two Gates marble puzzle and Bible discussion from the makers of FORGED.';
if(navigator.share)try{await navigator.share({text:txt,url:link})}catch(e){if(e.name!='AbortError')copyText(txt+' '+link,this)}
else copyText(txt+' '+link,this)};
if($('#board')){
 const bits=$('#board').dataset.bits.split('').map(Number),n=Number($('#board').dataset.n),arrows=[...document.querySelectorAll('.arrow')],ball=$('#ball'),state=$('#result'),buttons=[...document.querySelectorAll('.guess')],slow=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let busy=false;
 const reset=()=>{arrows.forEach((a,i)=>a.setAttribute('transform','translate('+[160,88,232][i]+' '+[52,137,137][i]+') scale('+(bits[i]?1:-1)+' 1)'));ball.setAttribute('visibility','hidden');buttons.forEach(b=>{b.disabled=false;b.classList.remove('win')});state.textContent='Pick the gold exit before the first drop.';$('#again').hidden=true;$('#read').open=false};
 const pause=ms=>new Promise(r=>setTimeout(r,slow?ms:0));
 function move(x,y){ball.setAttribute('transform','translate('+x+' '+y+')')}
 async function run(choice){
 if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
 const v=bits.slice(),route=[];
 for(let j=0;j<=n;j++){
 const r=v[0],end=2*r+v[1+r],x=r?232:88;
 route.push('ABCD'[end]);state.textContent=(j==n?'Gold':'Silver '+(j+1))+'   •   '+route.slice(0,-1).join(' → ');
 ball.setAttribute('visibility','visible');ball.setAttribute('fill',j==n?'#ffc157':'#edf6fc');
 move(160,14);await pause(95);
 for(let z=1;z<=15;z++){
 let u=z/5,w=u-1,h=u-2;
 if(z<=5)move(160,14+38*u*u);else if(z<=10)move(160+(x-160)*w,52+85*w);else move(x+(52+72*end-x)*h,137+83*h);
 if(z==7||z==12){let i=z==7?0:1+r;v[i]^=1;arrows[i].setAttribute('transform','translate('+[160,88,232][i]+' '+[52,137,137][i]+') scale('+(v[i]?1:-1)+' 1)')}
 await pause(46)
 }
 await pause(185)
 }
 const winner=route[route.length-1];buttons['ABCD'.indexOf(winner)].classList.add('win');
 state.textContent=(choice===winner?'You got it. ':'Gold lands in '+winner+'. ')+route.join(' → ');$('#again').hidden=false;$('#read').open=true;busy=false;
 }
 buttons.forEach(b=>b.onclick=()=>run(b.textContent));$('#again').onclick=reset;reset()
}
if($('#pack')){const field=$('#copy');$('#copybtn').onclick=function(){copyText(field.value,this)};$('#code').oninput=function(){field.value=field.defaultValue+(this.value.trim()?'\nMy FORGED creator code: '+this.value.trim()+' (Settings → Enter a code).':'');$('#copybtn').textContent='Copy invitation'};$('#print').onclick=()=>print()}