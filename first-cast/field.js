const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),via=new URLSearchParams(location.search).get('via'),base='https://funappsworld.github.io/pocket-field-tools/first-cast/';
if(['crew','press'].includes(via)){
 all('a[data-store]').forEach(a=>{let url=new URL(a.href);url.searchParams.set('ct',via==='crew'?'fgCastCrew':'fgCastPress');a.href=url.href});
 all('a[href]').forEach(a=>{if(a.href.startsWith(base)&&!a.href.includes('?')&&!a.getAttribute('href').startsWith('#')){let u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href}})
}
const calc=$('form[data-i]');
if(calc){
const F=(v,u,d=2)=>+v.toFixed(d)+' '+u, funcs=[(F,a,b,c,d,e)=>{return F(a/b/c,"min per turn")+" · "+F(a/b,"min each")},
(F,a,b,c,d,e)=>{let w=a+b/16;return F(w,"lb",5)+" · "+F(w*16,"oz",4)+" · "+F(w*0.45359237,"kg",4)},
(F,a,b,c,d,e)=>{return F(a/b/c,"fish per angler-hour",3)+" · "+F(b*c,"angler-hours")},
(F,a,b,c,d,e)=>{let n=(a-1)*b+c;return F(n,"per tyer")+" · "+F(n*a,"total")+" · "+F(c*a,"spares included")},
(F,a,b,c,d,e)=>{let n=Math.floor((a+1e-9)/(b+c));return F(n,"complete fills")+" · "+F(Math.max(0,a-n*(b+c)),"yd left")},
(F,a,b,c,d,e)=>{if(b>a)return "Hits cannot exceed attempts.";let r=100*b/a;return F(r,"% on target")+(r>=c?" · goal met":c===100?" · start a new round for a perfect score":" · "+F(Math.ceil((c*a-100*b)/(100-c)-1e-10),"straight hits to goal"))},
(F,a,b,c,d,e)=>{return b===1?F(a*2.54,"cm",4):F(a/2.54,"inches",4)},
(F,a,b,c,d,e)=>{let t=Math.round((a+b+c)*100),n=Math.floor(t/d),r=t%d;return "$"+(t/100).toFixed(2)+" total · "+(d-r)+" × $"+(n/100).toFixed(2)+(r?" and "+r+" × $"+((n+1)/100).toFixed(2):"")},
(F,a,b,c,d,e)=>{return F((a*b+c*d)/60,"volunteer-hours",3)+" · "+F(a*b+c*d,"person-minutes")},
(F,a,b,c,d,e)=>{if(b+c>100)return "Section percentages cannot exceed 100 together.";let s=a*0.12;return F(s*b,"in butt")+" · "+F(s*c,"in middle")+" · "+F(Math.max(0,s*(100-b-c)),"in tip")},
(F,a,b,c,d,e)=>{return F(a*b*c,"US fl oz")+" · "+F(Math.ceil(a*b*c/d-1e-10),"pots including partial")+" · "+F(a*b*c*0.0295735295625,"L")},
(F,a,b,c,d,e)=>{let t=[a,b,c,d,e].sort((x,y)=>y-x);return F(t[0]+t[1]+t[2],"in for top three",4)+" · beat "+F(t[2],"in to improve",4)},
(F,a,b,c,d,e)=>{let n=Math.floor(a/b/c),m=a-n*b*c;return F(n,"full rounds")+" · "+F(m,"min left")+" · "+F(m/b,"extra min each")},
(F,a,b,c,d,e)=>{if(b===2&&a< -273.15)return "Enter a temperature at or above absolute zero.";return b===1?F((a-32)*5/9,"°C"):F(a*1.8+32,"°F")},
(F,a,b,c,d,e)=>{let t=a*60+b-c-d-e,z=((t%1440)+1440)%1440;return String(Math.floor(z/60)).padStart(2,"0")+":"+String(z%60).padStart(2,"0")+" last cast"+(t<0?" · "+Math.ceil(-t/1440)+" day(s) earlier":"")},
(F,a,b,c,d,e)=>{if(b>a)return "Guests with rods cannot exceed guests.";let n=Math.ceil((a-b)/d);return F(n,"sets needed")+" · "+F(Math.abs(n-c),n>c?"short":"spare")},
(F,a,b,c,d,e)=>{return F(a*b/c/12,"ft/s")+" · "+F(a*b/c*0.0254,"m/s")+" · "+F(b*60/c,"turns/min")},
(F,a,b,c,d,e)=>{let t=a%2;return F((a-3*t)/2,"pairs")+(t?" + one trio":"")+" · "+F((t?3:2)*b,"min for longest call")}];
const update=()=>{let fields=[...calc.querySelectorAll('input,select')];$('#sum').textContent=fields.some(f=>f.value===''||!f.validity.valid)?'Check the range and units in each field.':funcs[+calc.dataset.i](F,...fields.map(f=>Number(f.value)))};
calc.addEventListener('input',update);calc.addEventListener('change',update);calc.onsubmit=e=>e.preventDefault();calc.onreset=()=>setTimeout(update);update();
}
if($('#timer')){let end,t=0,show=()=>{let left=Math.max(0,Math.ceil((end-Date.now())/1000));$('#time').textContent=left?left+'s':'Time for your next step.';if(!left){clearInterval(t);t=0;$('#timer').textContent='Start again'}};$('#timer').onclick=()=>{if(t){clearInterval(t);t=0;$('#timer').textContent='Restart a quiet minute';$('#time').textContent='Stopped';return}end=Date.now()+60000;$('#timer').textContent='End early';t=setInterval(show,400);show()}}
if($('#copy'))$('#copy').onclick=async()=>{let x=$('#note');try{await navigator.clipboard.writeText(x.value);$('#msg').textContent='Copied. Check the wording before sharing.'}catch{ x.focus();x.select();$('#msg').textContent='Selected. Use Copy on your device.'}};
if($('#filter')){$('#filter').oninput=()=>{let n=0;all('.card').forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes($('#filter').value.trim().toLowerCase());if(!c.hidden)n++});$('#hits').textContent=n?n+' of 18':'No matches. Try “club”, “cast” or “John”.'}}
all('[data-print]').forEach(b=>b.onclick=()=>print());
