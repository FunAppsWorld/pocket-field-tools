'use strict';
(() => {
  const search = new URLSearchParams(location.search);
  const sources = new Map(Object.entries({pin:'plan-pin',collection:'plan-collection',blog:'plan-blog',share:'plan-share',sheet:'plan-sheet',smartmarriages:'unfight-smartmarriages'}));
  const campaign = sources.get(search.get('via')) || 'plan-web';
  for (const link of document.querySelectorAll('[data-store]')) {
    const dest = new URL(link.href);
    dest.searchParams.set('ct',campaign);
    link.href = dest.href;
  }
  const finder = document.getElementById('finder');
  if (finder) {
    const items = [...document.querySelectorAll('[data-track]')];
    const topic = document.getElementById('topic');
    const filter = () => {
      const query = finder.value.trim().toLowerCase();
      for (const item of items) {
        item.hidden = !item.textContent.toLowerCase().includes(query) || Boolean(topic.value && item.dataset.track !== topic.value);
      }
      const n = items.filter(el => !el.hidden).length;
      document.getElementById('found').textContent = n ? n + (n === 1 ? ' plan' : ' plans') : 'No plans match. Try a different word or topic.';
    };
    finder.addEventListener('input',filter);
    topic.addEventListener('change',filter);
    filter();
    return;
  }
  const block = document.getElementById('plan-data');
  if (!block) return;
  const plan = JSON.parse(block.textContent);
  const form = document.getElementById('settings');
  const dateInput = form.elements.start;
  const timeInput = form.elements.time;
  const intervalInput = form.elements.spacing;
  const status = document.getElementById('status');
  const shareButton = document.getElementById('share-plan');
  const fallback = document.getElementById('share-manual');
  const two = value => String(value).padStart(2,'0');
  function localDay(d) {return [d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-');}
  function utc(d) {return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
  const now = new Date();
  dateInput.value = search.get('start') || '';
  if (!dateInput.value) dateInput.value = localDay(now);
  timeInput.value = search.get('time') || '18:00';
  if (!timeInput.value) timeInput.value = '18:00';
  if (['1','3','7'].includes(search.get('spacing'))) intervalInput.value = search.get('spacing');
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  document.getElementById('zone').textContent = 'Times shown in ' + zone.replaceAll('_',' ') + '.';
  function dateFor(i) {
    const start = new Date(dateInput.value+'T'+timeInput.value+':00');
    if (!Number.isFinite(+start)) return null;
    start.setDate(start.getDate()+i*Number(intervalInput.value));
    if (two(start.getHours())+':'+two(start.getMinutes())!==timeInput.value) return null;
    return start;
  }
  function storeUrl(url,source) {
    const u = new URL(url);
    u.search = new URLSearchParams({pt:'129123876',ct:source,mt:'8'}).toString();
    return u.href;
  }
  function info(s,source) {
    const activity = [s.task,'Open the activity: '+s.activity];
    if (plan.id === '6794772046') {
      // Keep the first two calendar reminders about the activity, not the app.
      if (s !== plan.sessions[plan.sessions.length - 1]) return activity.join('\n\n');
      const tag = source === 'plan-gcal' ? 'fw-group-google' : 'fw-group-calendar';
      return [...activity,'Done with all three sessions? Try one short devotional on your own. FORGED Day 1 is free; Days 2–90 are paid.',
        'Try free Day 1 (U.S.): '+storeUrl(plan.us,tag),
        'Try free Day 1 (Canada): '+storeUrl(plan.ca,tag)].join('\n\n');
    }
    return [...activity,'U.S. App Store: '+storeUrl(plan.us,source),'Canadian App Store: '+storeUrl(plan.ca,source)].join('\n\n');
  }
  function selectedEvents() {
    return plan.sessions.map((s,i)=>{
      const start = dateFor(i);
      return start && {s,start,end:new Date(+start+s.min*60000)};
    });
  }
  function update() {
    status.textContent='';
    fallback.hidden=true;
    const events=selectedEvents();
    const valid=form.checkValidity() && events.every(Boolean);
    const cards=[...document.querySelectorAll('[data-session]')];
    for (const [i,card] of cards.entries()) {
      const when=card.querySelector('time'), g=card.querySelector('[data-google]');
      if(!valid){when.textContent='Choose a valid date and time';when.removeAttribute('datetime');g.hidden=true;continue;}
      const {s,start,end}=events[i];
      when.dateTime=start.toISOString();
      when.textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(start);
      const params = new URLSearchParams({action:'TEMPLATE',text:s.name,dates:utc(start)+'/'+utc(end),details:info(s,'plan-gcal'),ctz:zone});
      g.href='https://calendar.google.com/calendar/render?'+params;
      g.hidden=false;
    }
    document.getElementById('export-plan').disabled=!valid;
    shareButton.disabled=!valid;
    if(!valid)status.textContent='Choose a date and a local time that exists on all three days.';
    return valid;
  }
  function escapeText(s) {return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
  function fold(line) {
    const encoder = new TextEncoder();
    let out='',width=0;
    for(const ch of line) {
      const bytes=encoder.encode(ch).length;
      if(width+bytes>75){out+='\r\n ';width=1;}
      out+=ch;width+=bytes;
    }
    return out;
  }
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  document.getElementById('export-plan').addEventListener('click',()=>{
    if(!update())return;
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Three Sessions//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
    selectedEvents().forEach(({s,start,end},i)=>{
      lines.push('BEGIN:VEVENT','UID:'+plan.id+'-'+i+'-'+utc(start)+'@funappsworld.github.io','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(start),'DTEND:'+utc(end),'SUMMARY:'+escapeText(s.name),'DESCRIPTION:'+escapeText(info(s,'plan-ics')),'URL:'+s.activity,'TRANSP:TRANSPARENT','END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=plan.slug+'-three-sessions.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent='Calendar file prepared. Import it to add the three sessions.';
  });
  shareButton.addEventListener('click',async()=>{
    if(!update())return;
    const u=new URL(location.pathname,location.origin);
    u.search=new URLSearchParams({via:'share',start:dateInput.value,time:timeInput.value,spacing:intervalInput.value}).toString();
    try {await navigator.clipboard.writeText(u.href);status.textContent='Schedule link copied. It opens at the same local time for each reader.';}
    catch {fallback.hidden=false;fallback.value=u.href;fallback.select();status.textContent='Select and copy the schedule link below.';}
  });
  document.getElementById('tools').hidden=false;
  update();
})();
