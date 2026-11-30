document.addEventListener('DOMContentLoaded', () => {
  const tags = new URLSearchParams(location.search);
  let host = '';
  try { host = new URL(document.referrer).hostname; } catch {}
  const sources = ['wordleverse', 'wordleverse.net', 'www.wordleverse.net'];
  if (tags.get('via') === 'share' || !(sources.includes(tags.get('utm_source')) || sources.includes(host))) return;
  const game = document.querySelector('[data-skyline]');
  const copy = game?.querySelector('[data-copy]');
  const sheet = game?.querySelector('[data-share]');
  const status = game?.querySelector('[data-message]');
  if (!copy || !sheet || !status || typeof navigator.share !== 'function') return;
  const share = document.createElement('button');
  share.type = 'button';
  share.textContent = 'Share today’s skyline score';
  share.hidden = true;
  copy.after(share);
  const sync = () => {
    if (sheet.hidden) return;
    copy.hidden = true;
    share.hidden = false;
  };
  new MutationObserver(sync).observe(sheet, {attributes:true, attributeFilter:['hidden']});
  sync();
  share.addEventListener('click', async () => {
    const [marks, original] = sheet.value.split('\n');
    if (!marks || !original) return;
    const link = new URL(original);
    link.searchParams.set('utm_source', 'skyline-score-share');
    const message = {title:'Skyline Exposure', text:marks, url:link.href};
    try {
      await navigator.share(message);
    } catch (error) {
      if (error.name === 'AbortError') return;
      sheet.value = marks + '\n' + link.href;
      copy.hidden = false;
      share.hidden = true;
      copy.focus();
      status.textContent = 'Sharing is unavailable here. Copy the score and puzzle link below.';
    }
  });
});
