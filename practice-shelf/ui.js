(() => {
  'use strict';
  const one = (root, selector) => root.querySelector(selector);
  const all = (root, selector) => Array.from(root.querySelectorAll(selector));
  const params = new URLSearchParams(location.search);
  const cards = all(document, 'article.exercise');
  if (params.get('from') === 'thinking-guide') all(document, 'a.app-link').forEach(link => { const store = new URL(link.href); store.searchParams.set('ct','ps-thinking-guide'); link.href = store.href; });
  if (params.get('from') === 'visual-guide') {
    const guideCampaigns = Object.freeze({"score-the-centre-arrow-ignore-the-crowd":{"id":"6795311726","ct":"ps-attention-visual"},"crack-the-locker-code-rule":{"id":"6795713307","ct":"ps-skillarena-visual"},"trace-a-seven-minute-loan":{"id":"6792393696","ct":"ps-timedebt-visual"}});
    for (const card of cards) {
      if (!Object.hasOwn(guideCampaigns, card.id) || !location.pathname.endsWith('/'+card.id+'.html')) continue;
      const link=one(card,'.app-link'), entry=guideCampaigns[card.id];
      if (!link) continue;
      const store=new URL(link.href);
      if (store.hostname!=='apps.apple.com' || !store.pathname.endsWith('/id'+entry.id)) continue;
      store.searchParams.set('ct',entry.ct);link.href=store.href;
    }
  }
  const formatDate = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  const rawDate = new Date();
  const today = formatDate(rawDate);
  const t = new TextEncoder();
  function fold(line) {
    let output = '', bytes = 0;
    for (const char of line) {
      const width = t.encode(char).length;
      if (bytes + width > 75) { output += '\r\n '; bytes = 1; }
      output += char; bytes += width;
    }
    return output;
  }
  const calendarEscape = text => text.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  function downloadCalendar(card, date) {
    const started = new Date(date+'T12:00:00');
    if (Number.isNaN(+started) || formatDate(started) !== date) return;
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Practice Shelf//EN','CALSCALE:GREGORIAN'];
    const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    all(card, '.material li').forEach((li, i) => {
      const start = new Date(started), end = new Date(started);
      start.setDate(start.getDate()+i); end.setDate(end.getDate()+i+1);
      lines.push('BEGIN:VEVENT','UID:'+card.id+'-'+date+'-'+i+'@funappsworld.github.io','DTSTAMP:'+stamp,
        'DTSTART;VALUE=DATE:'+formatDate(start).replaceAll('-',''),'DTEND;VALUE=DATE:'+formatDate(end).replaceAll('-',''),
        'SUMMARY:'+calendarEscape(li.textContent.trim()),'DESCRIPTION:'+calendarEscape(one(card,'.intro').textContent.trim()),
        'URL:'+cardUrl(card),'TRANSP:TRANSPARENT','END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href=url; link.download=card.id+'-'+date+'.ics'; document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function cardUrl(card, embedded=false) {
    const url = new URL(one(document, 'link[rel=canonical]').href);
    if (embedded) url.searchParams.set('embed',card.id);
    if (embedded) url.hash=card.id; return url.href;
  }
  async function copy(card, value, success) {
    const feedback = one(card,'.copy-status');
    try {
      await navigator.clipboard.writeText(value); feedback.textContent=success;
    } catch {
      const field = one(card,'.manual'); field.hidden=false; field.value=value; field.focus(); field.select();
      feedback.textContent='The text is selected. Copy it using your device’s copy menu.';
    }
  }
  function setupSequence(card) {
    const original=all(card,'.material li').map(x=>x.textContent.trim());
    const slot=one(card,'.order-options'), status=one(card,'.order-status'); let pos=0;
    const reset=()=>{
      pos=0; slot.replaceChildren(); status.textContent='Choose the first step.';
      const order = Math.random()<0.5?[1,2,0]:[2,0,1];
      for (const idx of order) {
        const button=document.createElement('button'); button.type='button'; button.textContent=original[idx];
        button.addEventListener('click',()=>{
          if(idx!==pos){status.textContent='Something comes before that step. Try a different one.';return;}
          button.disabled=true; button.classList.add('placed'); button.textContent=(pos+1)+'. '+original[idx]; pos++;
          status.textContent=pos===3?'All three are in order.':pos===1?'First step placed. What comes next?':'Two down. Choose the last step.';
          if(pos===3) one(card,'.solution').open=true;
        });slot.append(button);
      }
    };one(card,'.start-again').addEventListener('click',()=>{one(card,'.solution').open=false;reset()});reset();
  }
  cards.forEach(card=>{
    const data=one(card,'.date-field');
    if(data){data.value=today;one(card,'.add-calendar').onclick=()=>{if(!data.reportValidity())return;downloadCalendar(card,data.value);one(card,'.copy-status').textContent='Open the calendar file to review and add the three dates.';};}
    if (one(card,'.order-options')) setupSequence(card);
    const note=one(card,'.note-field');
    if(note){one(card,'.copy-note').onclick=()=>copy(card,note.value,'Your note is copied.');}
    one(card,'.copy-link').onclick=()=>copy(card,cardUrl(card),'Link copied.');
    one(card,'.copy-embed').onclick=()=>{const title=one(card,'.task-title').textContent.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
      copy(card,'<iframe src="'+cardUrl(card,true)+'" title="'+title+'" width="100%" height="660" loading="lazy" style="border:0"></iframe>','Embed code copied.');};
  });
  const embed = params.get('embed'), selected=cards.find(c=>c.id===embed);
  if(selected){document.body.classList.add('embedded'); cards.filter(c=>c!==selected).forEach(c=>c.hidden=true);one(selected,'.app-link').target='_blank';one(selected,'.app-link').rel='noopener';}
  const filter=one(document,'#filter'), tags=one(document,'#topic');
  if(filter && tags){
    const items=all(document,'.app-item');const update=()=>{
      const query=filter.value.trim().toLocaleLowerCase();let n=0;
      items.forEach(li=>{li.hidden=(tags.value && li.dataset.topic!==tags.value)||!li.textContent.toLocaleLowerCase().includes(query);if(!li.hidden)n++});
      one(document,'#count').textContent=n+' of '+items.length+' apps';
    };
    filter.addEventListener('input',update);tags.addEventListener('change',update);update();
  }
  document.documentElement.classList.add('enhanced');
})();


(() => {
  'use strict';
  const file = document.currentScript;
  if (!file) return;
  const codes = new URL('../number-studio/handoff/qr/', file.src);
  for (const link of document.querySelectorAll('a.app-link')) {
    const store = new URL(link.href);
    const id = store.hostname === 'apps.apple.com' && store.pathname.match(/id(\d+)$/)?.[1];
    if (!id) continue;
    const details = document.createElement('details');
    details.className = 'phone-handoff';
    const summary = document.createElement('summary');
    summary.textContent = 'Open on your iPhone with a QR code';
    const image = document.createElement('img');
    image.alt = 'App Store QR code for ' + link.textContent.replace(/^See /, '').split(' on the App Store')[0];
    image.width = image.height = 188;
    details.append(summary, image);
    details.addEventListener('toggle', () => {
      if (details.open && !image.hasAttribute('src')) image.src = new URL(id + '-desk.svg', codes).href;
    });
    link.after(details);
  }
})();
