(() => {
  const form = document.querySelector('#finder');
  const input = form.elements.q;
  const groups = [...document.querySelectorAll('[data-group]')];
  const cards = [...document.querySelectorAll('[data-app]')];
  const filters = [...form.querySelectorAll('[data-filter]')];
  const stores = [...form.querySelectorAll('[data-market]')];
  const status = form.querySelector('[role=status]');
  const empty = document.querySelector('#no-matches');
  const params = new URLSearchParams(location.search);
  let topic = filters.find(button => button.dataset.filter === params.get('topic'))?.dataset.filter ?? 'all';
  const defaultMarket = /-ca$/i.test(navigator.language) ? 'ca' : 'us';
  let market = ['ca', 'us'].includes(params.get('store')) ? params.get('store') : defaultMarket;
  const normal = value => value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const fillers = new Set(['i','a','to','and','the','want','please','for','on','my','app','iphone','an','with','me','can','how']);
  const keywords = [];
  for (const card of cards) {
    keywords.push({ node: card, set: new Set(normal(card.dataset.search).split(' ')), phrase: normal(card.dataset.search) });
  }
  function show() {
    const words = normal(input.value).split(' ').filter(word => word && !fillers.has(word));
    let visible = 0;
    for (const {node, set, phrase} of keywords) {
      const allowed = topic === 'all' || node.dataset.topic === topic;
      const found = words.every(word => set.has(word) || (word.length >= 4 && phrase.includes(word)));
      node.hidden = !(allowed && found);
      if (!node.hidden) visible++;
      for (const link of node.querySelectorAll('[data-country]')) link.classList.toggle('primary', link.dataset.country === market);
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-app]:not([hidden])');
    for (const b of filters) b.setAttribute('aria-pressed', String(b.dataset.filter === topic));
    for (const b of stores) b.setAttribute('aria-pressed', String(b.dataset.market === market));
    status.textContent = visible + (visible === 1 ? ' app' : ' apps');
    empty.hidden = visible > 0;
  }
  function updateLink() {
    const url = new URL(location.href);
    for (const [key,value,defaultValue] of [['q',input.value.trim(),''],['topic',topic,'all'],['store',market,defaultMarket]]) {
      if (value === defaultValue) url.searchParams.delete(key);
      else url.searchParams.set(key,value);
    }
    if (url.href !== location.href) history.replaceState(null,'',url);
  }
  form.hidden = false;
  input.value = params.get('q')?.slice(0,100) ?? '';
  form.addEventListener('submit', e => { e.preventDefault(); show(); updateLink(); });
  input.addEventListener('input', () => { show(); updateLink(); });
  for (const b of filters) b.addEventListener('click', () => { topic = b.dataset.filter; show(); updateLink(); });
  for (const b of stores) b.addEventListener('click', () => { market = b.dataset.market; show(); updateLink(); });
  for (const link of document.querySelectorAll('[data-jump]')) {
    link.addEventListener('click', () => {
      topic = link.dataset.jump;
      input.value = '';
      show();
      updateLink();
    });
  }
  document.querySelector('#reset').addEventListener('click', () => {
    topic = 'all';
    input.value = '';
    show();
    updateLink();
    input.focus();
  });
  for (const b of document.querySelectorAll('[data-example]')) {
    b.hidden = false;
    b.addEventListener('click', () => {
      topic = 'all';
      input.value = b.dataset.example;
      show();
      updateLink();
      input.focus();
    });
  }
  show();
})();
