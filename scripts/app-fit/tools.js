'use strict';
function materials(need,waste,pack,packCost,unitCost){
  const target=Math.ceil(need*(100+waste)/100), full=Math.floor(target/pack);
  const choices=[0,full,Math.ceil(target/pack)].map(packs=>{
    const singles=Math.max(0,target-packs*pack);
    return {packs,singles,bought:packs*pack+singles,total:packs*packCost+singles*unitCost,target};
  });
  return choices.sort((a,b)=>a.total-b.total||a.bought-b.bought||a.packs-b.packs)[0];
}
function discussion(minutes,people,opening,closing,mode){
  const available=minutes-opening-closing;
  if(available<=0)return null;
  const groups=mode==='pairs'?Math.max(1,Math.floor(people/2)):1;
  const largest=Math.ceil(people/groups);
  const seconds=Math.floor(available*60/largest);
  return {available,groups,largest,seconds,remainder:available*60-seconds*largest};
}
function exactCoins(values,stock,target){
  let ways=Array(target+1).fill(null);ways[0]={n:0,use:values.map(()=>0)};
  for(let i=0;i<values.length;i++){
    const next=ways.slice();
    for(let sum=0;sum<=target;sum++){
      if(!ways[sum])continue;
      for(let k=1;k<=stock[i]&&sum+k*values[i]<=target;k++){
        const v=sum+k*values[i],count=ways[sum].n+k;
        if(!next[v]||count<next[v].n){const use=ways[sum].use.slice();use[i]=k;next[v]={n:count,use};}
      }
    }
    ways=next;
  }
  return ways[target];
}
function cityFormat(zone){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});}
function clock(fmt,ms){const p=Object.fromEntries(fmt.formatToParts(ms).map(o=>[o.type,o.value]));return {date:p.year+'-'+p.month+'-'+p.day,mins:Number(p.hour)*60+Number(p.minute)};}
function overlap(day,windows,duration){
  const mid=Date.parse(day+'T00:00:00Z'),step=15*60000,fmts=windows.map(w=>cityFormat(w.zone)),result=[];
  const inside=(m,w)=>w.start<w.end?m>=w.start&&m<w.end:m>=w.start||m<w.end;
  const slots=new Map();
  function parts(ms){if(!slots.has(ms))slots.set(ms,fmts.map(f=>clock(f,ms)));return slots.get(ms);}
  for(let ms=mid-14*3600000;ms<mid+36*3600000;ms+=step){
    const starts=parts(ms);if(starts[0].date!==day)continue;
    let valid=true;
    for(let d=0;d<duration&&valid;d+=15){const a=parts(ms+d*60000),b=parts(ms+(d+15)*60000-1000);valid=windows.every((w,i)=>inside(a[i].mins,w)&&inside(b[i].mins,w));}
    if(valid)result.push(ms);
  }
  return result;
}
if(typeof module!=='undefined')module.exports={materials,discussion,exactCoins,overlap};
if(typeof document!=='undefined'){
  const el=id=>document.getElementById(id), box=el('tool-form'), output=el('result'),copy=el('copy-result');
  const type=box.dataset.type, val=id=>Number(el(id).value),fmt=n=>'$'+(n/100).toFixed(2);
  const send=t=>{output.textContent=t;el('copied').textContent='';copy.hidden=false;};
  const sec=s=>Math.floor(s/60)+' min '+(s%60)+' sec';
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(output.textContent);el('copied').textContent='Result copied.';}catch{const r=document.createRange();r.selectNodeContents(output);window.getSelection().removeAllRanges();window.getSelection().addRange(r);el('copied').textContent='Result selected. Use Copy.';}};
  let current;
  const puzzles={
    'three-dimes':['us',[1,3,0,0],30],
    'no-loonie':['ca',[1,0,4,2,2],110],
    'one-cent-short':['us',[2,1,0,4],54],
    'save-a-quarter':['ca',[0,0,1,3,0],30]
  };
  function wallet(fresh, preset=null){
    if(preset)el('market').value=preset[0];
    const ca=el('market').value==='ca',values=ca?[200,100,25,10,5]:[25,10,5,1];
    const stock=preset?preset[1]:fresh?values.map(()=>1+Math.floor(Math.random()*4)):(ca?[1,1,2,2,3]:[2,3,2,4]);
    const pick=fresh?stock.map(c=>Math.floor(Math.random()*(c+1))):(ca?[0,1,1,0,1]:[1,1,1,2]);
    if(!pick.some(Boolean))pick[pick.length-1]=1;
    const target=preset?preset[2]:pick.reduce((s,c,i)=>s+c*values[i],0);
    current={values,stock,target};
    const paid=ca?Math.ceil((target+250)/500)*500:Math.ceil((target+100)/500)*500;
    el('sale').textContent='The customer pays '+fmt(paid)+'. The sale is '+fmt(paid-target)+'. Give '+fmt(target)+' in change.';
    const fields=el('coins');fields.replaceChildren();
    values.forEach((c,i)=>{const label=document.createElement('label'),input=document.createElement('input');label.textContent=(c>=100?fmt(c):c+'¢')+' · '+stock[i]+' available';input.type='number';input.min='0';input.max=String(stock[i]);input.required=true;input.step='1';input.value='0';input.id='coin'+i;label.append(input);fields.append(label);});
    output.textContent='Choose how many of each coin to give back.';copy.hidden=true;el('copied').textContent='';
  }
  const time=s=>{const [h,m]=s.split(':').map(Number);return h*60+m;};
  function run(ev){
    if(ev)ev.preventDefault();if(!box.reportValidity())return;
    if(type==='packs'){
      const need=val('need'),p=materials(need,val('waste'),val('pack'),Math.round(val('packcost')*100),Math.round(val('unitcost')*100));
      send('Lowest cost: '+fmt(p.total)+' before tax.\nBuy '+p.packs+' pack(s) and '+p.singles+' loose unit(s). Target with allowance: '+p.target+'. Units purchased: '+p.bought+'. Spare above target: '+(p.bought-p.target)+'.\nBuying all '+p.target+' units loose would cost '+fmt(p.target*Math.round(val('unitcost')*100))+'.');
    }else if(type==='group'){
      const a=val('open'),b=val('close'),n=val('mins'),p=val('people'),mode=el('mode').value,d=discussion(n,p,a,b,mode);
      if(!d){send('The opening and closing use the whole meeting. Shorten one of them or extend the meeting to leave discussion time.');return;}
      const arrangement=mode==='pairs'&&p>=4?'Split into '+d.groups+' simultaneous groups ('+(p%2?'one trio and the rest pairs':'all pairs')+').':'Stay in one group.';
      send('0–'+a+' min: opening and reading.\n'+a+'–'+(n-b)+' min: '+arrangement+' In the largest group, allow '+sec(d.seconds)+' per person for one turn.\n'+(n-b)+'–'+n+' min: regroup and close.\nOpening question: What detail in the passage changed how you read the scene?');
    }else if(type==='coins'){
      const {values,stock,target}=current,pick=values.map((_,i)=>val('coin'+i)),sum=pick.reduce((s,n,i)=>s+n*values[i],0),count=pick.reduce((a,b)=>a+b,0),best=exactCoins(values,stock,target);
      send(sum===target?'Exact change in '+count+' coins. '+(count===best.n?'You also used the fewest available coins.':'Can you do it in '+best.n+' coins?'):fmt(sum)+' selected. '+(sum<target?'Add ':'Remove ')+fmt(Math.abs(target-sum))+' to make exact change.');
    }else{
      const w=[0,1,2].map(i=>({zone:el('zone'+i).value,start:time(el('start'+i).value),end:time(el('end'+i).value)}));
      if(w.some(i=>i.start===i.end)){send('Choose different opening and closing times for each household.');return;}
      const day=el('day').value,len=val('duration'),matches=overlap(day,w,len);
      if(!matches.length){send('No '+len+'-minute call fits all three windows on this date. Widen a window or try another date.');return;}
      const formats=w.map(i=>new Intl.DateTimeFormat('en-US',{timeZone:i.zone,weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}));
      send(matches.length+' possible '+len+'-minute starts, checked every 15 minutes. Times are in household order.\n\n'+matches.map(ms=>formats.map(f=>f.format(ms)).join('  •  ')).join('\n'));
    }
  }
  box.addEventListener('submit',run);
  if(type==='coins'){
    const request=new URLSearchParams(location.search),raw=request.get('draw')||'';
    let preset=puzzles[request.get('round')];
    const match=/^(ca|us)-([0-4]{4,5})-(\d{1,4})$/.exec(raw);
    if(match){const country=match[1],stock=[...match[2]].map(Number),target=Number(match[3]),values=country==='ca'?[200,100,25,10,5]:[25,10,5,1];if(stock.length===values.length&&target>0&&target<=stock.reduce((n,c,i)=>n+c*values[i],0)&&exactCoins(values,stock,target))preset=[country,stock,target];}
    wallet(false,Array.isArray(preset)?preset:null);
    const clean=()=>{const url=new URL(location.href);url.searchParams.delete('round');url.searchParams.delete('draw');history.replaceState(null,'',url);};
    el('market').onchange=()=>{clean();wallet(false);};el('next').onclick=()=>{clean();wallet(true);};
    el('hint').onclick=()=>{const {target,values,stock}=current,b=exactCoins(values,stock,target);send('One shortest way: '+b.use.map((n,i)=>n?n+' × '+(values[i]>=100?fmt(values[i]):values[i]+'¢'):'').filter(Boolean).join(' + ')+'. That gives '+fmt(target)+' in '+b.n+' coins.');};
    el('send-draw').onclick=async()=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('draw',[el('market').value,current.stock.join(''),current.target].join('-'));u.searchParams.set('via','share');try{await navigator.clipboard.writeText(u.href);el('copied').textContent='Link to this exact drawer copied.';}catch{const field=el('draw-url');field.value=u.href;field.hidden=false;field.focus();field.select();}};
  }
  else{if(type==='cities')el('day').value=clock(cityFormat(el('zone0').value),Date.now()).date;run();}
}
