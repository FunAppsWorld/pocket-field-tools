(() => {
  const form = document.getElementById('call');
  if (!form) return;
  const via = new URLSearchParams(location.search).get('via');
  if (via === 'pin') {
    const lang = document.documentElement.lang;
    document.querySelectorAll('.app a[href*="apps.apple.com"]').forEach(anchor => {
      const url = new URL(anchor.href);
      url.searchParams.set('ct', 'lr-' + lang + (anchor.hasAttribute('data-plan-market') ? '-pin-plans' : '-pin'));
      anchor.href = url.href;
    });
  }
  const links = Array.from(document.querySelectorAll('a[data-zones]'));
  const selects = [0, 1, 2].map(n => document.getElementById('city' + n));
  function use(link) {
    document.getElementById('date').value = '2027-03-20';
    document.getElementById('utc').value = '18:00';
    const zones = link.dataset.zones.split(',');
    selects.forEach((select, n) => { select.value = zones[n]; });
    form.dispatchEvent(new Event('input', {bubbles:true}));
    document.getElementById('clocks').scrollIntoView({block:'center'});
  }
  links.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    use(link);
  }));
  const selected = links.find(link => link.hash === location.hash);
  if (selected) use(selected);
})();
