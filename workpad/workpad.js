'use strict';
const campaigns = { gallery: 'workpad-gallery', share: 'workpad-share', vault: 'workpad-vault', markdownlist: 'workpad-mdlist' };
const partnerHosts = { 'markdownlist.com': 'markdownlist', 'vaults.obsidian-community.com': 'gallery' };
const explicitSource = new URL(location.href).searchParams.get('via');
const referrerHost = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./,'') : '';
const source = Object.hasOwn(campaigns, explicitSource) ? explicitSource : partnerHosts[referrerHost];
const campaign = Object.hasOwn(campaigns, source) ? campaigns[source] : 'workpad-web';
function carry(link) {
  const u = new URL(link.href);
  if (campaign !== 'workpad-web' && u.origin === location.origin && u.pathname.includes('/workpad/') && !u.pathname.endsWith('.zip')) {
    u.searchParams.set('via', source);
    link.href = u;
  }
}
document.querySelectorAll('[data-source-only]').forEach(el => { el.hidden = el.dataset.sourceOnly !== source; });
document.querySelectorAll('.tile,.sample,.all a,.brand,nav a,footer a,[data-source-only] a').forEach(carry);
function openFragment() {
  const el = document.getElementById(location.hash.slice(1));
  if (el?.matches('details.tool')) {
    el.open = true;
    el.scrollIntoView({block:'start'});
  }
}
openFragment();
addEventListener('hashchange', openFragment);
async function copyText(text, status, success) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = success;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('aria-label','Text to copy');
    status.replaceChildren('Select and copy: ',field);
    field.select();
  }
}
for (const tool of document.querySelectorAll('.tool')) {
  const fields = [...tool.querySelectorAll('.fields input')];
  const output = tool.querySelector('output');
  const status = tool.querySelector('[role=status]');
  const copy = tool.querySelector('[data-copy]');
  const save = tool.querySelector('[data-save]');
  const title = tool.querySelector('h3').textContent;
  function render() {
    const values = Object.fromEntries(fields.map(f => [f.name, f.value.trim()]));
    const ready = Object.values(values).every(Boolean);
    output.textContent = ready ? tool.dataset.format.replace(/\{([abc])\}/g, (_,k) => values[k]) : 'Fill in the three fields to write your note.';
    copy.disabled = save.disabled = !ready;
    status.textContent = '';
  }
  fields.forEach(f => f.addEventListener('input', render));
  tool.querySelector('[data-example]').addEventListener('click', () => {
    fields.forEach(f => {if (!f.value.trim()) f.value = f.placeholder;});
    render();
  });
  copy.addEventListener('click', () => copyText(output.textContent,status,'Note copied.'));
  save.addEventListener('click', () => {
    const file = new Blob(['# '+title+'\n\n'+output.textContent+'\n'],{type:'text/markdown;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = tool.id+'.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  tool.querySelector('[data-share]').addEventListener('click', () => {
    const url = new URL(location.pathname,location.origin);
    url.searchParams.set('via','share');
    url.hash = tool.id;
    copyText(url.href,status,'Blank template link copied.');
  });
  tool.querySelectorAll('[data-store]').forEach(a => {
    const u = new URL(a.href);
    u.searchParams.set('ct',campaign);
    a.href = u;
  });
}
const search = document.querySelector('#query');
if (search) {
  const results = document.querySelector('#search-results');
  const count = document.querySelector('#matches');
  let catalog = [];
  function filter() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    results.replaceChildren();
    results.hidden = !terms.length;
    if (!terms.length) {count.textContent = '';return;}
    const matches = catalog.filter(n => terms.every(t => (n.title+' '+n.app+' '+n.topic).toLowerCase().includes(t)));
    count.textContent = matches.length ? matches.length+' matching '+(matches.length===1?'template':'templates') : 'No match. Browse the topics below.';
    for (const n of matches) {
      const item = document.createElement('li');
      const a = document.createElement('a');
      a.href = n.url;
      a.textContent = n.title;
      carry(a);
      item.append(a);
      results.append(item);
    }
  }
  fetch('catalog.json').then(r => {if (!r.ok) throw Error();return r.json();}).then(data => {catalog=data;filter();search.addEventListener('input',filter);}).catch(() => {search.closest('label').hidden=true;count.textContent='Browse the topics below.';});
}
