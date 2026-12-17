(()=>{
const el=id=>document.getElementById(id),d=JSON.parse(el('data').textContent),facts=[...document.querySelectorAll('.fact')];
let pair=[null,null],tries=0,solved=false,peek=false;
const say=s=>el('status').textContent=s;
const original=facts.map(b=>b.querySelector('span').textContent);
const refresh=()=>{facts.forEach(b=>{b.setAttribute('aria-pressed',String(b===pair[+b.dataset.side]));b.disabled=solved});el('check').disabled=solved||pair.includes(null)};
facts.forEach(b=>b.onclick=()=>{let k=+b.dataset.side;pair[k]=pair[k]===b?null:b;refresh();say(pair.every(Boolean)?'Ready to swap '+pair.map(t=>t.querySelector('b').textContent).join(' and ')+'?':'Select one misplaced clue in each story.')});
el('key').ontoggle=()=>{if(el('key').open&&!solved)peek=true};
el('check').onclick=()=>{
 if(solved||pair.includes(null))return;
 tries++;
 let hits=pair.filter((b,k)=>+b.dataset.n===d.correct[k]).length;
 if(hits!==2){say(hits?'One of those two belongs elsewhere. Try changing just one clue.':'Both already belong in their stories. Pick two different clues.');return}
 const [a,b]=pair.map(t=>t.querySelector('span'));[a.textContent,b.textContent]=[b.textContent,a.textContent];
 solved=true;refresh();el('check').textContent='Pair restored ✓';say((peek?'You restored both stories.':tries===1?'First try! Both details are back.':'Solved in '+tries+' tries.')+' The highlighted clues are now in the right place.');
 el('key').open=true;el('key').scrollIntoView({block:'nearest'});
};
el('undo').onclick=()=>{pair=[null,null];if(solved||tries>0)peek=true;solved=false;tries=0;facts.forEach((b,i)=>b.querySelector('span').textContent=original[i]);el('check').textContent='Swap these clues ⇄';el('key').open=false;refresh();say('Pick a clue from A and one from B.')};
for(let k of ['left','right'])el(k).onclick=()=>{el('result').textContent=d[k];el('result').style.marginBottom='16px';for(let n of ['left','right'])el(n).setAttribute('aria-pressed',String(n===k))};
el('share').onclick=async()=>{
 const msg=(solved&&!peek?'I found the swap in '+tries+(tries===1?' try. ':' tries. '):'')+d.hook+' Can you fix both stories on the first try?',url=location.origin+location.pathname+'?via=friend';
 try{if(navigator.share){await navigator.share({title:'Bible Swap',text:msg,url});return}await navigator.clipboard.writeText(msg+' '+url);el('feedback').textContent='Challenge copied without the answer.'}catch(e){if(e.name!=='AbortError')el('feedback').textContent=msg+' '+url}
};
el('cal').onclick=()=>{
 const date=new Date();date.setDate(date.getDate()+1);const day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('');
 const esc=s=>s.replace(/([,;])/g,'\\$1'),file=location.pathname.split('/').pop(),link=location.origin+location.pathname+'?via=reminder';
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Bible Swap//EN','BEGIN:VEVENT','UID:'+day+'-'+file+'@funappsworld.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+day+'T080000','DTEND:'+day+'T081000','SUMMARY:Ten minutes to follow through','DESCRIPTION:'+esc(d.refs+' — '+d.follow)+'\\n'+link,'URL:'+link,'END:VEVENT','END:VCALENDAR'];
 const ics=lines.map(s=>s.match(/.{1,60}/gu).join('\r\n ')).join('\r\n')+'\r\n',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='Bible-Swap-'+day+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
})();
