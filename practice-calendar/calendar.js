(function () {
  'use strict';
  const toDay = date => date.toISOString().slice(0, 10);
  function parseDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const day = new Date(value + 'T12:00:00Z');
    return Number.isFinite(day.valueOf()) && toDay(day) === value ? day : null;
  }
  function nextDay(date) {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() + 1);
    return result;
  }
  function schedule(choices, startDay, weekdaysOnly) {
    let day = parseDay(startDay);
    if (!day) return [];
    return choices.map(choice => {
      while (weekdaysOnly && [0, 6].includes(day.getUTCDay())) day = nextDay(day);
      const event = {choice, start:toDay(day), end:toDay(nextDay(day))};
      day = nextDay(day);
      return event;
    });
  }
  function escaped(value) {
    return value.replace(/\\/g,'\\\\').replace(/\r\n|\n|\r/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  }
  function fold(line) {
    const encoder = new TextEncoder();
    const output = [];
    let part = '', bytes = 0;
    for (const symbol of line) {
      const length = encoder.encode(symbol).length;
      if (bytes + length > 75) {
        output.push(part); part = ' '; bytes = 1;
      }
      part += symbol; bytes += length;
    }
    output.push(part);
    return output.join('\r\n');
  }
  function apple(item, market, source) {
    const url = new URL(item[market]);
    url.searchParams.set('pt','129123876');
    url.searchParams.set('ct','pc-' + item.id + '-' + source);
    url.searchParams.set('mt','8');
    return url.href;
  }
  const publicBase = 'https://funappsworld.github.io/pocket-field-tools/practice-calendar/';
  function exercise(item,via) {
    return publicBase + item.g + '.html?via=' + via + '#a' + item.id;
  }
  function description(item,source) {
    return item.task + '\n\nWorked answer and both storefronts: ' + exercise(item,source) + '\n' + item.name + ' on the US App Store: ' + apple(item,'us',source);
  }
  function calendar(events,stamp) {
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Five-Minute Calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
    for (const e of events) {
      const item=e.choice, start=e.start.replace(/-/g,''), end=e.end.replace(/-/g,'');
      lines.push('BEGIN:VEVENT','UID:practice-'+item.id+'-'+start+'@funappsworld.github.io','DTSTAMP:'+stamp,
        'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,'TRANSP:TRANSPARENT',
        'SUMMARY:'+escaped(item.title),'DESCRIPTION:'+escaped(description(item,'ical')),'URL:'+exercise(item,'ical'),'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n')+'\r\n';
  }
  function google(event) {
    const url = new URL('https://calendar.google.com/calendar/render');
    const params = {action:'TEMPLATE',text:event.choice.title,dates:(event.start+'/'+event.end).replace(/-/g,''),details:description(event.choice,'gcal')};
    Object.entries(params).forEach(([key,value])=>url.searchParams.set(key,value));
    return url.href;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports={schedule,calendar,google,apple,exercise}; return;
  }
  const requested = new URLSearchParams(location.search).get('via');
  const allowed = ['ical','gcal','friend','github','feed','social','blog','pin','notes','launchpad','fit'];
  const source = allowed.includes(requested) ? requested : location.hostname.endsWith('.chatgpt.site') ? 'sites' : 'web';
  for (const link of document.querySelectorAll('[data-topic]')) {
    if (allowed.includes(requested)) {
      const url = new URL(link.href); url.searchParams.set('via',source); link.href=url.href;
    }
  }
  const packed = document.getElementById('activities');
  if (!packed) return;
  const items=JSON.parse(packed.textContent);
  const byId=new Map(items.map(x=>[x.id,x]));
  const start=document.getElementById('start'), weekday=document.getElementById('weekday');
  const msg=document.getElementById('schedule-status'), download=document.getElementById('download');
  const choices=Array.from(document.querySelectorAll('[data-choice]'));
  const today=new Date();
  start.value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  let events=[];
  function update() {
    const selected=choices.filter(c=>c.checked).map(c=>byId.get(c.value));
    const valid=Boolean(parseDay(start.value)) && start.validity.valid;
    events=valid ? schedule(selected,start.value,weekday.checked) : [];
    const byDate=new Map(events.map(e=>[e.choice.id,e]));
    for(const item of items) {
      const card=document.getElementById('a'+item.id);
      const link=card.querySelector('[data-google]');
      const date=card.querySelector('[data-date]');
      const event=byDate.get(item.id);
      link.hidden=!event;
      date.textContent=event ? new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(parseDay(event.start)) : '';
      if (event) link.href=google(event); else link.removeAttribute('href');
    }
    download.disabled=!events.length;
    download.textContent=events.length?'Download '+events.length+(events.length===1?' activity':' activities')+' (.ics)':'Download calendar (.ics)';
    msg.textContent=!valid?'Choose a valid start date.':events.length?'One all-day entry per selected activity. The file contains no alarms.':'Choose at least one activity below.';
  }
  for(const item of items) {
    const card=document.getElementById('a'+item.id);
    for(const link of card.querySelectorAll('[data-market]')) link.href=apple(item,link.dataset.market,source);
    card.querySelector('[data-share]').addEventListener('click',async () => {
      const url=exercise(item,'friend');
      const status=card.querySelector('.msg');
      try {
        if(navigator.share) {await navigator.share({title:item.title,url});return;}
        await navigator.clipboard.writeText(url);status.textContent='Activity link copied.';
      } catch(error) {if(error.name!=='AbortError')status.textContent=url;}
    });
  }
  document.querySelectorAll('[data-js]').forEach(el=>el.hidden=false);
  document.getElementById('selection').addEventListener('change',update);
  for(const c of choices)c.addEventListener('change',update);
  download.addEventListener('click',()=>{
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const url=URL.createObjectURL(new Blob([calendar(events,stamp)],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='practice-'+items[0].g+'-'+start.value+'.ics';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    msg.textContent='Calendar file prepared. Open it in your calendar and review the entries before importing.';
  });
  update();
})();
