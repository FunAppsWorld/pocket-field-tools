function planCharges(period, months) {
  if (period === 'month') return months;
  if (period === 'year') return Math.ceil(months / 12);
  if (period === 'lifetime') return 1;
  return 0;
}
function showEstimate(box) {
  const option = box.querySelector('.plan').selectedOptions[0];
  if(option.dataset.period==='free'){
    box.querySelector('output').textContent=box.dataset.currency+' 0.00';
    box.querySelector('.formula').textContent='No purchase required for this activity.';
    return;
  }
  const months = Number(box.querySelector('.duration').value);
  const count = planCharges(option.dataset.period, months);
  const upfront = Number(box.dataset.upfront);
  const price = Number(option.dataset.price);
  const money = cents => new Intl.NumberFormat('en', {style:'currency',currency:box.dataset.currency,currencyDisplay:'code'}).format(cents / 100);
  box.querySelector('output').textContent = money(upfront + price * count);
  box.querySelector('.formula').textContent = money(upfront) + ' download + ' + count + ' × ' + money(price) + ' for the selected option.';
}
if (typeof document !== 'undefined') {
  const params = new URLSearchParams(location.search);
  const channels = {github:'pn-github',catalog:'pn-catalog',shared:'pn-shared',budget:'pn-budget',embed:'pn-embed',data:'pn-data',purchase:'pn-purchase'};
  const via = params.get('via');
  if (Object.hasOwn(channels,via)) {
    document.querySelectorAll('a[data-apple]').forEach(a => {const url=new URL(a.href);url.searchParams.set('ct',channels[via]);a.href=url;});
    document.querySelectorAll('a[data-keep]').forEach(a => {const url=new URL(a.href);url.searchParams.set('via',via);a.href=url;});
  }
  document.querySelectorAll('.estimate').forEach(box=>{box.addEventListener('change',()=>showEstimate(box));showEstimate(box);});
  const finder = document.querySelector('#find');
  if (finder) {
    const category = document.querySelector('#genre');
    const purchase = document.querySelector('#purchase');
    const cards = Array.from(document.querySelectorAll('.card'));
    const purchaseFromUrl = params.get('purchase');
    if (purchase && Array.from(purchase.options).some(option => option.value === purchaseFromUrl)) {
      purchase.value = purchaseFromUrl;
    }
    function filter() {
      const term = finder.value.trim().toLowerCase();
      const selected = purchase?.value || '';
      let count = 0;
      for (const card of cards) {
        const options = (card.dataset.purchases || '').split(' ');
        card.hidden = !card.textContent.toLowerCase().includes(term)
          || Boolean(category.value && card.dataset.genre !== category.value)
          || Boolean(selected && !options.includes(selected));
        if (!card.hidden) count++;
        if (!via) {
          const url = new URL(card.href);
          if (selected) url.searchParams.set('via', 'purchase');
          else if (url.searchParams.get('via') === 'purchase') url.searchParams.delete('via');
          card.href = url.href;
        }
      }
      document.querySelector('#count').textContent = count + (count === 1 ? ' app' : ' apps');
    }
    finder.addEventListener('input', filter);
    category.addEventListener('change', filter);
    purchase?.addEventListener('change', () => {
      const url = new URL(location.href);
      if (purchase.value) url.searchParams.set('purchase', purchase.value);
      else url.searchParams.delete('purchase');
      history.replaceState(history.state, '', url);
      filter();
    });
    filter();
  }
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
    const value = document.getElementById(btn.dataset.copy).value;
    const feedback = btn.parentElement.querySelector('[role=status]');
    try {await navigator.clipboard.writeText(value);feedback.textContent='Copied.';}
    catch {const input=document.getElementById(btn.dataset.copy);input.focus();input.select();feedback.textContent='Select Copy to use the highlighted text.';}
  }));
}
if(typeof module!=='undefined')module.exports={planCharges};
