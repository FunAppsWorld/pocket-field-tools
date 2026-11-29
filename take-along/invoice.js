(() => {
  const get=id=>document.getElementById(id), day=86400000, format=new Intl.DateTimeFormat('en',{weekday:'long',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const iso=d=>d.toISOString().slice(0,10), add=(d,n)=>new Date(d.valueOf()+n*day);
  const draftDay=d=>new Intl.DateTimeFormat('en',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(d);
  function parse(v){if(!/^\d{4}-\d\d-\d\d$/.test(v))return null;const d=new Date(v+'T00:00:00Z');return !isNaN(d)&&iso(d)===v?d:null;}
  function result(){
    const start=parse(get('issued').value),days=get('term').value==='custom'?get('custom').value:get('term').value;
    if(!start||start.getUTCFullYear()<1900||start.getUTCFullYear()>2099||!/^\d{1,3}$/.test(days)||Number(days)>365)return null;
    const raw=add(start,Number(days)),w=raw.getUTCDay(),adjust=get('weekend').checked&&(w===0||w===6)?(w===0?1:2):0;
    const due=add(raw,adjust),remind=add(due,-Number(get('notice').value)),ref=get('ref').value.trim()||'the invoice';
    return {start,due,raw,remind,ref,days:Number(days),adjust};
  }
  function draw(){
    get('custom-wrap').hidden=get('term').value!=='custom';const r=result();get('actions').hidden=!r;get('offer').hidden=!r;
    if(!r){get('answer').textContent='Check the date and term';get('detail').textContent='Enter a date from 1900 to 2099 and 0–365 calendar days.';get('reminder').textContent='';get('message').value='';return;}
    get('answer').textContent=format.format(r.due);get('detail').textContent=(r.days===0?'Due on receipt.':r.days+' calendar days after '+draftDay(r.start)+'.')+(r.adjust?' Weekend adjustment moved the date forward '+r.adjust+' '+(r.adjust===1?'day.':'days.'):'');
    const early=r.remind<r.start;get('reminder').textContent='Calendar reminder: '+format.format(r.remind)+(early?' (before the issue date).':'.');
    get('message').value='Hi,\n\nA quick note about '+r.ref+' issued '+draftDay(r.start)+'. The payment due date is '+draftDay(r.due)+'. Please let me know if you need another copy of the invoice.\n\nThank you!';
  }
  function escapeICS(s){return s.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
  function fold(line){const enc=new TextEncoder();let out='',part='',n=0;for(const c of line){const bytes=enc.encode(c).length;if(n+bytes>74){out+=part+'\r\n';part=' ';n=1;}part+=c;n+=bytes;}return out+part;}
  const stamp=d=>iso(d).replaceAll('-','');
  get('ics').onclick=()=>{
    const r=result();if(!r)return;const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const uid=typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2);
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Invoice Dates//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid+'@funappsworld.github.io','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+stamp(r.remind),'DTEND;VALUE=DATE:'+stamp(add(r.remind,1)),'SUMMARY:'+escapeICS('Check payment for '+r.ref),'DESCRIPTION:'+escapeICS('Issued '+iso(r.start)+'. Due '+iso(r.due)+'. Review the payment status before following up.'),'END:VEVENT','END:VCALENDAR'];
    const appURL='https://apps.apple.com/app/id6796729890?pt=129123876&ct=fw-invoice-cal&mt=8';
    lines.splice(lines.indexOf('END:VEVENT'),0,'URL:'+appURL);
    const b=new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='invoice-check-'+iso(r.remind)+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  };
  get('copy').onclick=async()=>{const t=get('message');try{await navigator.clipboard.writeText(t.value);get('copy-status').textContent='Copied.';}catch{t.focus();t.select();get('copy-status').textContent='Message selected. Copy it to reuse.';}};
  const local=new Date();get('issued').value=iso(new Date(Date.UTC(local.getFullYear(),local.getMonth(),local.getDate())));
  for(const id of ['issued','term','custom','weekend','notice','ref'])get(id).addEventListener('input',()=>{get('copy-status').textContent='';draw();});draw();
})();
