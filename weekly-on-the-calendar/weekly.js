(() => {
  const visit = new URLSearchParams(location.search).get('via');
  const channel = ['ics', 'wix', 'blog', 'pin'].includes(visit) ? visit : 'web';
  for (const link of document.querySelectorAll('[data-store]')) {
    const target = new URL(link.href);
    target.searchParams.set('ct', 'hla-weekly-' + channel + '-' + link.dataset.store);
    link.href = target.href;
  }
  for (const region of document.querySelectorAll('.subscribe')) {
    const copy = region.querySelector('[data-copy]');
    const address = region.querySelector('input');
    const status = region.querySelector('[role="status"]');
    if (!copy || !address) continue;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address.value);
        status.textContent = 'Calendar link copied.';
      } catch {
        address.closest('details').open = true;
        address.focus();
        address.select();
        status.textContent = 'The calendar link is selected for copying.';
      }
    });
  }
})();