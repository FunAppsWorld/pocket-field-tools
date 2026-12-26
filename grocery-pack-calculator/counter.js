(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const form = byId('inputs');
  const quantity = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  let priority = 'cheap';
  let list = '';
  let sharedPlan = '';
  const appLink = document.querySelector('.app a');
  const source = new URLSearchParams(location.search).get('from');
  const classroomEntry = source === 'fcs-classroom';
  const standingEntry = source === 'standing-budget';
  const initialStore = new URL(appLink.href);
  if (classroomEntry) initialStore.searchParams.set('ct', 'dh-fcs-classroom');
  if (standingEntry) initialStore.searchParams.set('ct', 'dh-standing-budget-pack');
  const defaultLink = initialStore.href;
  appLink.href = defaultLink;
  const canonical = document.querySelector('link[rel="canonical"]');
  const pageURL = new URL(canonical ? canonical.href : window.location.href);
  pageURL.hash = '';
  pageURL.search = '';
  function value(key, min, max, whole = false) {
    const field = form.elements.namedItem(key);
    const number = field.valueAsNumber;
    const cents = Math.round(number * 100);
    if (!Number.isFinite(number) || number < min || number > max ||
      Math.abs(cents - number * 100) > 0.0000005 || (whole && !Number.isInteger(number))) {
      field.setAttribute('aria-invalid', 'true');
      const name = field.getAttribute('aria-label') || field.closest('label').firstChild.textContent.trim();
      throw Error(name + (whole ? ' needs a whole number' : ' needs a number with up to two decimal places') +
        ' from ' + min + ' to ' + quantity.format(max) + '.');
    }
    return cents;
  }
  function read() {
    const unit = form.elements.unit.value, whole = unit === 'pieces';
    return {
      unit, currency: form.elements.currency.value, food: form.elements.food.value.trim() || 'Ingredient',
      need: value('need', whole ? 1 : 0.01, 1000000, whole), home: value('home', 0, 1000000, whole),
      packs: [{size: value('asize', whole ? 1 : 0.01, 1000000, whole), price: value('acost', 0, 100000)},
              {size: value('bsize', whole ? 1 : 0.01, 1000000, whole), price: value('bcost', 0, 100000)}]
    };
  }
  function update() {
    byId('manual').hidden = true;
    byId('share-manual').hidden = true;
    byId('share-status').textContent = '';
    sharedPlan = '';
    byId('copy-status').textContent = '';
    byId('unit-name').textContent = '(' + form.elements.unit.value + ')';
    byId('slip-currency').textContent = form.elements.currency.value;
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    try {
      const p = read();
      sharedPlan = window.groceryPacks.makeFragment(p, priority);
      const fmtMoney = new Intl.NumberFormat('en-CA', {style:'currency', currency:p.currency, currencyDisplay:'narrowSymbol'});
      const money = cents => fmtMoney.format(cents / 100);
      const size = n => quantity.format(n / 100) + ' ' + (p.unit === 'pieces' && n === 100 ? 'piece' : p.unit);
      const { cheap, fit } = window.groceryPacks.baskets(p.need, p.home, p.packs);
      const chosen = priority === 'cheap' ? cheap : fit;
      const lines = [chosen.a,chosen.b].flatMap((count,i) => count ? [count + ' × ' +
        size(p.packs[i].size) + ' ' + (count === 1 ? 'pack' : 'packs') + ' (' + (i === 0 ? 'A' : 'B') + ')'] : []);
      const left = p.home + chosen.quantity - p.need;
      byId('error').hidden = true; byId('valid-result').hidden = false;
      byId('total').textContent = money(chosen.cents);
      byId('order').textContent = lines.length ? p.food + ' · ' + lines.join(' + ') : 'Your cupboard already covers the recipe.';
      byId('short').textContent = size(Math.max(0,p.need-p.home));
      byId('bought').textContent = size(chosen.quantity);
      byId('surplus').textContent = size(left);
      byId('cheapest').setAttribute('aria-pressed',String(priority === 'cheap'));
      byId('closest').setAttribute('aria-pressed',String(priority === 'fit'));
      let detail;
      if (!lines.length) detail = 'You can leave both packs on the shelf.';
      else if (cheap.a === fit.a && cheap.b === fit.b) detail = 'This mix gives you both the lowest bill and the least left over.';
      else if (priority === 'cheap') detail = 'The closer fit leaves ' + size(p.home+fit.quantity-p.need) +
        ' and costs ' + money(fit.cents-cheap.cents) + ' more.';
      else detail = 'The lower bill saves ' + money(fit.cents-cheap.cents) + ' and leaves ' +
        size(p.home+cheap.quantity-p.need) + '.';
      byId('trade').textContent = detail;
      list = [p.food + ' — ' + (priority === 'cheap' ? 'lowest cost' : 'least left over'),
        ...(lines.length ? lines : ['Nothing to buy.']),
        'Basket total ' + money(chosen.cents) + ' ' + p.currency,
        'Recipe ' + size(p.need) + ' · already at home ' + size(p.home) + ' · left after dinner ' + size(left)].join('\n');
    } catch(e) {
      list = ''; byId('valid-result').hidden = true; byId('error').hidden = false;
      byId('error').textContent = e.message;
    }
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', event => {event.preventDefault(); update();});
  byId('cheapest').addEventListener('click', () => {priority = 'cheap'; update();});
  byId('closest').addEventListener('click', () => {priority = 'fit'; update();});
  byId('copy').addEventListener('click', async () => {
    if (!list) return;
    try {
      await navigator.clipboard.writeText(list);
      byId('copy-status').textContent = 'Grocery list copied.';
    } catch {
      byId('manual').hidden = false;
      byId('copy-fallback').value = list; byId('copy-fallback').focus(); byId('copy-fallback').select();
      byId('copy-status').textContent = 'Select and copy the grocery list below.';
    }
  });
  byId('share-basket').addEventListener('click', async () => {
    if (!sharedPlan) return;
    const url = pageURL.href + sharedPlan;
    const status = byId('share-status');
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({title:'Grocery pack comparison', url});
        status.textContent = 'Comparison passed to the share menu.';
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Comparison link copied.';
    } catch {
      byId('share-manual').hidden = false;
      const field = byId('share-fallback');
      field.value = url; field.focus(); field.select();
      status.textContent = 'Select and copy the comparison link below.';
    }
  });
  function loadShared() {
    const hash = window.location.hash;
    const note = byId('shared-note');
    if (!hash.startsWith('#basket-')) {
      update();
      return;
    }
    const data = window.groceryPacks.readFragment(hash);
    appLink.href = defaultLink;
    if (data) {
      for (const key of ['need','home','asize','acost','bsize','bcost']) {
        form.elements[key].value = String(data[key] / 100);
      }
      form.elements.unit.value = data.unit;
      form.elements.currency.value = data.currency;
      form.elements.food.value = '';
      priority = data.priority;
      const link = new URL(defaultLink);
      if (!classroomEntry && !standingEntry) link.searchParams.set('ct','encore-basket-share');
      appLink.href = link.href;
      note.textContent = 'Shared shelf comparison. Add an ingredient name or edit either pack to make it yours.';
    } else {
      form.reset();
      priority = 'cheap';
      note.textContent = 'This comparison link could not be read. The dry pasta example is ready to edit.';
    }
    note.hidden = false;
    update();
  }
  // Ignore navigation to ordinary section anchors so the visitor's edits persist.
  window.addEventListener('hashchange', () => {
    if (window.location.hash.startsWith('#basket-')) loadShared();
  });
  document.querySelectorAll('[data-round]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.replaceState(null, '', link.hash);
      loadShared();
      byId('cheapest').focus();
    });
  });
  loadShared();
})();
