(() => {
  const apps = window.choiceApps || {};
  const keys = Object.keys(apps);
  const shelf = document.querySelector('[data-shortlist]');
  const storageKey = 'hla-which-first-v1';
  function valid(ids) { return [...new Set(ids.filter(id => Object.hasOwn(apps,id)))]; }
  function readLocal() {
    try { return valid(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
    catch { return []; }
  }
  let selected = readLocal();
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (fragment.has('list')) selected = valid(fragment.get('list').split(','));
  const input = document.querySelector('[data-filter]');
  if (input) {
    const tiles = [...document.querySelectorAll('[data-find]')];
    const count = document.querySelector('[data-count]');
    const filter = () => {
      const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      let visible = 0;
      tiles.forEach(tile => {
        tile.hidden = !terms.every(word => tile.dataset.find.includes(word));
        if (!tile.hidden) visible++;
      });
      count.textContent = visible ? visible + (visible === 1 ? ' guide' : ' guides') : 'No matches. Try an app name or a shorter search.';
    };
    input.addEventListener('input',filter);
    filter();
  }
  const visitor = new URLSearchParams(location.search).get('via');
  const tags = {blog:'which-blog', slides:'which-deck', partner:'which-partner',pin:'which-pin'};
  if (Object.hasOwn(tags,visitor)) {
    document.querySelectorAll('a[data-store]').forEach(a => {
      const url = new URL(a.href); url.searchParams.set('ct',tags[visitor]); a.href=url.href;
    });
  }
  if (!shelf || !keys.length) return;
  const list = shelf.querySelector('ul');
  const share = shelf.querySelector('[data-share]');
  const field = shelf.querySelector('input');
  const status = shelf.querySelector('[role=status]');
  function render() {
    list.replaceChildren();
    selected.forEach(id => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.textContent = apps[id].name;
      link.href = 'https://apps.apple.com/app/id' + id + '?pt=129123876&ct=which-list&mt=8';
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove';
      remove.setAttribute('aria-label','Remove '+apps[id].name);remove.className='fly';
      remove.addEventListener('click',() => update(id));
      row.append(link,' ',remove);list.append(row);
    });
    share.disabled = selected.length === 0;
    field.hidden = true;
    status.textContent = selected.length ? selected.length + (selected.length === 1 ? ' app on this list.' : ' apps on this list.') : 'Use “Save to shortlist” on a guide to keep the apps you want to compare.';
    document.querySelectorAll('button[data-save]').forEach(button => {
      const saved=selected.includes(button.dataset.save);
      button.setAttribute('aria-pressed',String(saved));
      button.textContent=saved?'Saved to shortlist':'Save to shortlist';
    });
  }
  function update(id) {
    selected = selected.includes(id) ? selected.filter(value => value !== id) : valid([...selected,id]);
    try {localStorage.setItem(storageKey,JSON.stringify(selected));}catch{}
    if(fragment.has('list')) {
      const here = new URL(location.href);
      here.hash = selected.length ? 'list=' + selected.join(',') : '';
      history.replaceState(null,'',here);
    }
    render();
  }
  document.querySelectorAll('button[data-save]').forEach(b => b.addEventListener('click',() => update(b.dataset.save)));
  share.addEventListener('click',async () => {
    const url=new URL('./',document.baseURI);
    url.hash='list='+selected.join(',');
    field.value=url.href;field.hidden=false;field.focus();field.select();
    try{await navigator.clipboard.writeText(url.href);status.textContent='Shortlist link copied.';}
    catch{status.textContent='Copy the selected shortlist link.';}
  });
  render();
  if (fragment.has('list') && selected.length) shelf.scrollIntoView();
})();
