'use strict';
const params = new URLSearchParams(location.search);
const incoming = params.get('via');
const source = ['espanso','raycast','obsidian','pin','blog','github','friend','social','vault'].includes(incoming) ? incoming : 'web';
for (const link of document.querySelectorAll('a[data-key]')) {
  const url = new URL(link.href);
  url.searchParams.set('ct', 'nt-' + link.dataset.key + '-' + source);
  link.href = url.href;
}
for (const link of document.querySelectorAll('a[data-internal]')) {
  const url = new URL(link.href);
  if (source !== 'web') url.searchParams.set('via',source);
  link.href = url.href;
}
function showSelected() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !target.matches('details.note')) return;
  for (const note of document.querySelectorAll('details.note[open]')) {
    if (note !== target) note.open = false;
  }
  target.open = true;
  target.scrollIntoView({block: 'start'});
}
showSelected();
window.addEventListener('hashchange', showSelected);
async function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    try {await navigator.clipboard.writeText(value);return true;} catch {}
  }
  const node = document.createElement('textarea');
  node.value = value;
  node.style.position = 'fixed';node.style.left = '-10000px';
  document.body.append(node);node.select();
  let ok = false;try {ok = document.execCommand('copy');} catch {}
  node.remove();return ok;
}
for (const note of document.querySelectorAll('.note')) {
  const output = note.querySelector('output');
  const template = output.textContent;
  const inputs = Array.from(note.querySelectorAll('input'));
  const status = note.querySelector('.status');
  function refresh() {
    let i = 0;
    output.textContent = template.replace(/\[[^\]]+\]/g, (token) => inputs[i++].value.trim() || token);
    status.textContent = '';
  }
  note.addEventListener('input', refresh);
  note.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    if (button.dataset.action === 'example' || button.dataset.action === 'clear') {
      inputs.forEach(input => {input.value = button.dataset.action === 'example' ? input.placeholder : ''});
      refresh();
    } else if (button.dataset.action === 'copy') {
      status.textContent = await copyText(output.textContent) ? 'Note copied.' : 'Select the note text above and copy it.';
    } else if (button.dataset.action === 'share') {
      const clean = new URL(location.pathname,location.origin);
      clean.searchParams.set('via','friend');clean.hash = note.id;
      status.textContent = await copyText(clean.href) ? 'Blank template link copied.' : clean.href;
    }
  });
}
const filter = document.getElementById('search');
if (filter) filter.addEventListener('input', () => {
  const query = filter.value.toLowerCase().trim();
  const hits = Array.from(document.querySelectorAll('[data-search]'));
  hits.forEach(link => {link.hidden = !link.dataset.search.includes(query)});
  const count = hits.filter(link => !link.hidden).length;
  document.getElementById('count').textContent = count ? count + ' templates' : 'No matches. Try a shorter search.';
});