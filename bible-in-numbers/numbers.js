function model(i,x){
 const n=(v,d=2)=>Number(v.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d}),f=x/12,a='#ffbd62',w='#fff4dd',m='#85d8ca',g='#334952',dark='#0d1d24'
 let result='',calc='',pic=''
 const box=(X,Y,W,H,c=a,r=2)=>'<rect x="'+X+'" y="'+Y+'" width="'+W+'" height="'+H+'" rx="'+r+'" fill="'+c+'"/>',dot=(X,Y,r,c=a)=>'<circle cx="'+X+'" cy="'+Y+'" r="'+r+'" fill="'+c+'"/>',tx=(s,X,Y,c=w,size=13)=>'<text x="'+X+'" y="'+Y+'" font-family="monospace" font-size="'+size+'" text-anchor="middle" fill="'+c+'">'+s+'</text>',repeat=(t,fn)=>Array.from({length:t},(_,j)=>fn(j)).join('')
 const bar=(labels,vs,limit)=>vs.map((v,j)=>{let y=30+j*(158/vs.length);return tx(labels[j],61,y+7,w,12)+box(116,y-6,226,16,g)+box(116,y-6,226*v/limit,16,[a,m,w][j])+tx(n(v,3),379,y+7,w,v>=10000?10:13)}).join('')
 const grid=(cols,rows,cell,t,hi,mode='dot')=>repeat(t,j=>{let X=210+(j%cols-(cols-1)/2)*cell,Y=98+(Math.floor(j/cols)-(rows-1)/2)*cell,c=j<hi?m:a;return mode==='dot'?dot(X,Y,cell*.37,c):box(X-cell*.43,Y-cell*.43,cell*.86,cell*.86,c)})
 if(i===0){let v=[32000,10000,300];result=n(v[x-1])+' remain';calc=n(v[x-1]/320,4)+'% of the starting group · stage '+x+' of 3';pic=bar(['Start','Middle','Final'].slice(0,x),v.slice(0,x),32000)}
 if(i===1){result=n(7*x/5)+' stored';calc=n(x/5)+' per year × 7 years · mint marks the fifth set aside';pic=repeat(7,j=>repeat(5,k=>box(44+j*48,14+k*30,40,25,k===4?m:g))+tx('Y'+(j+1),64+j*48,184))}
 if(i===2){let v=Math.floor(x/7);result=v+' full '+(v===1?'week':'weeks')+' + '+x%7+'d';calc=x+' of 52 days · '+(52-x)+' left';pic=repeat(52,j=>box(129+(j%7)*24,6+Math.floor(j/7)*24,20,20,j>=x?g:j>=v*7?a:m))}
 if(i===3){let days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],day=j=>days[(x-1+j)%7];result='Day 10 · '+day(9);calc='Day 1 · '+day(0)+' + 9 days = '+day(9);pic=repeat(10,j=>{let X=68+j%5*71,Y=51+Math.floor(j/5)*91;return box(X-30,Y-31,60,71,j===9?a:j===0?m:g,6)+tx(j+1,X,Y,j%9?w:dark,19)+tx(day(j),X,Y+24,j%9?w:dark)})}
 if(i===4){result=4*x+' jarfuls';calc='4 per round × '+x+' · jar volume unspecified';pic=repeat(12,j=>{let X=98+j%4*69,Y=12+Math.floor(j/4)*61,c=j<x*4?[a,m,w][Math.floor(j/4)]:g;return box(X+6,Y,18,10,c)+box(X,Y+8,30,39,c,10)+tx(j+1,X+15,Y+32,dark)})}
 if(i===5){result=n(12000*x/1609.344,1)+' mi';calc='12,000 × '+x+' m = '+n(12*x)+' km · 12,012 gives '+n(12.012*x,3)+' km';pic=box(30,48,356,12,m)+tx('12,000 stadia',210,36)+box(30,62,356,5,a)+tx('Difference enlarged below',210,111)+repeat(12,j=>box(31+j*30,129,26,22,a))+tx('12 × '+x+' m = '+n(12*x)+' m',210,180)}
 if(i===6){let time=d=>Math.floor(Math.round(d*60/x)/60)+'h '+Math.round(d*60/x)%60+'m';result=time(11.1)+' one way';calc='11.1 km ÷ '+x+' km/h · '+time(22.2)+' round trip';pic=box(30,90,360,4,m)+repeat(Math.ceil(11.1/x),j=>dot(30+j*x/11.1*360,92,7,a)+tx(j+'h',30+j*x/11.1*360,72))+dot(390,92,8,w)+tx('Jerusalem',65,132)+tx('Emmaus',362,132)+tx('One dot per full hour from departure',210,177,m,12)}
 if(i===7){result=n(6*x)+' US gal';calc='6 × '+x+' US gallons ≈ '+n(6*x*3.785411784,0)+' liters';pic=repeat(6,j=>box(26+63*j,45,51,114,g,16)+box(35+63*j,30,33,23,g)+box(30+63*j,155-106*x/30,43,106*x/30,j%2?m:a,11)+tx(x,51+j*63,181))}
 if(i===8){result=n(x*(x+1)/2)+' dots';calc=x+' × '+(x+1)+' ÷ 2 = '+n(x*(x+1)/2)+' · '+(x===17?'matches John 21:11':'try 17 rows');let s=178/Math.max(10,x);pic=repeat(x,y=>repeat(y+1,j=>dot(210+(j-y/2)*s,99+(y-(x-1)/2)*s,s*.38,y===x-1?a:m)))}
 if(i===9||i===10){result=n(100/x)+'% missing';calc='1 ÷ '+x+' × 100 · '+(x-1)+' remaining · gold marks the missing one';let cols=i===9?10:6;pic=grid(cols,Math.ceil(x/cols),i===9?18:34,x,x-1)}
 if(i===11){result=n(60000000/x,1)+' to 1';calc='60,000,000 denarii ÷ '+x+' denarii · approximate';pic=tx('Each tile = 1 million denarii',210,24)+repeat(60,j=>box(46+j%15*22,39+Math.floor(j/15)*21,18,17,m))+tx('Compared with '+x+' individual denarii',210,154,a)+tx('Smaller amount too small to draw at scale',210,180,w,11)}
 if(i===12){let v=[[5,2,1],[10,4,1],[11,4,0]][x-1];result=v.reduce((a,b)=>a+b)+' talents';calc=['Entrusted','Returned','After transfer'][x-1]+' · '+v.join(' + ');pic=bar(['First','Second','Third'],v,11)}
 if(i===13){let s=[0,3,6,9,11][x-1];result=(12-s)+(s===11?' hour':' hours');calc='12 − '+s+' · 1 denarius for the day';pic=repeat(12,j=>box(23+31*j,54,28,70,j<s?g:a)+tx(j+1,37+j*31,147))+tx('Illustrative daylight hours',210,34)+tx('Gold = time worked',210,178,a)}
 if(i===14){result=n(30*x)+' / '+n(60*x)+' / '+n(100*x);calc=x+' units × each multiplier · same starting quantity';pic=bar(['30-fold','60-fold','100-fold'],[30*x,60*x,100*x],100*x)}
 if(i===15){result=n(x/10,1)+' ephah'+(x===10?'':'s');calc=x+' omers ≈ '+n(x*2.2)+' L · sixth day '+2*x+' omers ≈ '+n(x*4.4)+' L';pic=bar(['Usual','Sixth day'],[x,2*x],60)+tx('Volumes in omers',210,184)}
 if(i===16){let v=x===1?[5,12]:[7,7];result=(x===1?'5,000':'4,000')+' fed';calc=v[0]+' loaves · '+v[1]+' baskets left';pic=tx('Loaves at the start',210,33)+repeat(v[0],j=>box(210+(j-v[0]/2)*29,48,25,19,a,9))+tx('Baskets after the meal',210,116)+repeat(v[1],j=>box(210+(j-v[1]/2)*29,134,25,23,m))}
 if(i===17){result=x===50?'Jubilee':'Year '+x;calc=x===50?'49 + 1 · the fiftieth year':Math.floor(x/7)+' complete sevens · '+(x%7)+' more';pic=repeat(49,j=>box(57+24*(j%7),15+Math.floor(j/7)*24,21,21,j<x?m:g))+box(275,67,63,63,x===50?a:g,8)+tx('50',306,105,x===50?dark:w,20)}
 return {result,calc,pic}
}
const find=s=>document.querySelector(s),via=new URLSearchParams(location.search).get('via'),channel=['host','deck','invite','embed','editor','read'].includes(via)?via:'web'
if(via==='embed')document.body.classList.add('embed')
document.querySelectorAll('[data-app]').forEach(t=>{t.href=t.href.replace('bn26web','bn26'+channel)})
if(find('#code'))find('#code').src=channel+'.svg'
if(channel!=='web')for(let t of document.querySelectorAll('[data-next]')){let u=new URL(t.href);u.searchParams.set('via',channel);t.href=u.href}
function setup(){
const f=find('#range'),i=+f.dataset.i;
document.body.classList.add('votePending');find('#skip').onclick=()=>{document.body.classList.remove('votePending');f.focus()};function draw(){const x=+f.value,v=model(i,x);find('#drawing').innerHTML=v.pic;find('#out').textContent=v.result;find('#math').textContent=v.calc;find('#num').textContent=x}
f.oninput=draw;find('#reset').onclick=()=>{f.value=f.defaultValue;draw()};draw()
document.querySelectorAll('[data-vote]').forEach(t=>t.onclick=()=>{document.querySelectorAll('[data-vote]').forEach(b=>b.setAttribute('aria-pressed',b===t?'true':'false'));find('#response').textContent=(t.dataset.vote==='yes'?'You got it. ':'Look again. ')+f.dataset.answer;document.body.classList.remove('votePending');find('#reading').open=true})
}
if(find('#range'))setup()
document.querySelectorAll('[data-copy]').forEach(t=>t.onclick=async()=>{let area=t.parentElement.querySelector('textarea');try{await navigator.clipboard.writeText(area.value);t.textContent='Copied ✓'}catch{area.focus();area.select();t.textContent='Copy the selection'}})
if(find('#share'))find('#share').onclick=async()=>{try{if(!navigator.share)throw Error();await navigator.share({text:find('#invite').value})}catch(e){if(e.name!=='AbortError'){find('#link').open=true;find('#invite').focus();find('#invite').select()}}}