(() => {
  'use strict';
  const el = id => document.getElementById(id);
  let database;
  const getRows = () => database ||= fetch(new URL('sessions.json', document.baseURI)).then(response => {
    if (!response.ok) throw Error('Session index unavailable');
    return response.json();
  });
  const node = (tag, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  };
  function openFragment() {
    const entry = el(location.hash.slice(1));
    if (entry instanceof HTMLDetailsElement) {
      entry.open = true;
      requestAnimationFrame(() => entry.scrollIntoView({block:'start'}));
    }
  }
  openFragment();
  window.addEventListener('hashchange', openFragment);
  document.addEventListener('click', async event => {
    const button = event.target.closest('button[data-copy]');
    if (!button) return;
    const entry = button.closest('.entry');
    const status = entry.querySelector('.outcome');
    status.replaceChildren();
    try {
      const row = (await getRows()).find(item => item.id === entry.id);
      if (!row) throw Error('Missing session');
      const isEmbed = button.dataset.copy === 'embed';
      const embedUrl = new URL('embed.html', row.url);
      embedUrl.hash = row.id;
      const frame = document.createElement('iframe');
      frame.src = embedUrl.href;
      frame.title = row.title;
      frame.width = '100%';
      frame.height = '560';
      frame.loading = 'lazy';
      const value = isEmbed ? frame.outerHTML : [row.title, row.hook, ...row.body.map((line,i) => (i+1)+'. '+line), row.bridge, row.apple, 'Pocket Sessions: '+row.url].join('\n\n');
      try {
        await navigator.clipboard.writeText(value);
        status.textContent = isEmbed ? 'Embed code copied.' : 'Session and app link copied.';
      } catch {
        const field = document.createElement('textarea');
        field.value = value;
        field.readOnly = true;
        field.setAttribute('aria-label', isEmbed ? 'Embed code' : 'Session text');
        status.append(node('span','Copy the selected text.'),field);
        field.focus();
        field.select();
      }
    } catch {
      status.textContent = 'Use the permalink to share this activity.';
    }
  });
  const search = el('find');
  if (search) {
    getRows().then(rows => {
      const lane = el('lane'), list = el('results'), status = el('count');
      const index = rows.map(row => ({row, terms:[row.title,row.appName,row.audience,row.format,row.hook].join(' ').toLowerCase()}));
      const render = () => {
        const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const active = words.length > 0 || !!lane.value;
        list.replaceChildren();
        list.hidden = !active;
        if (!active) {status.textContent='';return;}
        const hits = index.filter(({row,terms}) => (!lane.value || lane.value === row.laneKey) && words.every(w => terms.includes(w)));
        for (const {row} of hits) {
          const link = document.createElement('a');
          link.href = row.url;
          link.append(node('small',row.format+' / '+row.appName),node('strong',row.title));
          const li = document.createElement('li'); li.append(link); list.append(li);
        }
        status.textContent = hits.length ? hits.length+' matching '+(hits.length === 1 ? 'session.' : 'sessions.') : 'No matching sessions. Try an app name or browse the subjects below.';
      };
      search.addEventListener('input',render);lane.addEventListener('change',render);
      search.value = new URLSearchParams(location.search).get('q') || '';
      el('searchbox').hidden=false;render();
    }).catch(() => {});
  }
  const embedded = el('embedded');
  if (embedded) {
    const display = async () => {
      try {
        const rows = await getRows();
        const row = rows.find(item => item.id === location.hash.slice(1));
        if (!row) return;
        const head = node('h1',row.title), steps = document.createElement('ol');
        row.body.forEach(line=>steps.append(node('li',line)));
        const link = node('a',row.appName+' on the App Store');
        link.href=row.apple;link.className='storelink';link.target='_blank';link.rel='noopener';
        const full=node('a','Open the full session');full.href=row.url;full.target='_blank';full.rel='noopener';
        const p=document.createElement('p');p.append(full);
        embedded.replaceChildren(head,node('p',row.hook),steps,node('p',row.bridge),link,p);
      } catch { embedded.textContent = 'Open the activity directory above to browse the sessions.'; }
    };
    display();window.addEventListener('hashchange',display);
  }
})();
