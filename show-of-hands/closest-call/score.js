(() => {
  const rounds = Array.from(document.querySelectorAll('.round'));
  const params = new URLSearchParams(location.search);
  const source = params.get('via');
  const embedded = params.get('embed') === '1' && rounds.length > 0;
  if (embedded) {
    const current = rounds.find(round => '#' + round.id === location.hash) || rounds[0];
    document.documentElement.classList.add('embedded');
    current.classList.add('selected');
    current.open = true;
    const sourceLink = document.createElement('a');
    const original = new URL(document.querySelector('link[rel=canonical]').href);
    original.searchParams.set('via','embed');
    original.hash = current.id;
    sourceLink.href = original.href;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener';
    sourceLink.textContent = 'Play on Closest Call';
    document.querySelector('footer').prepend(sourceLink, document.createTextNode(' · '));
  }
  const campaign = embedded ? 'cc-embed' : ({pubqs:'cc-quiz-host',share:'cc-shared',embed:'cc-embed'}[source] || 'cc-quiz');
  for (const link of document.querySelectorAll('a[data-apple]')) {
    const url = new URL(link.href);
    url.searchParams.set('ct', campaign);
    link.href = url.href;
    if (embedded) { link.target = '_blank'; link.rel = 'noopener'; }
  }
  const revealHash = () => {
    const selected = rounds.find(round => '#' + round.id === location.hash);
    if (selected) {
      selected.open = true;
      selected.scrollIntoView({block:'start'});
    }
  };
  for (const round of rounds) {
    const form = round.querySelector('form');
    const result = round.querySelector('.judgment');
    const answer = round.querySelector('.answer');
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const expected = Number(round.dataset.answer);
      const first = Math.abs(form.elements.teamA.valueAsNumber - expected);
      const second = Math.abs(form.elements.teamB.valueAsNumber - expected);
      const diff = value => Number(value.toFixed(4)).toLocaleString('en');
      result.textContent = first === second ? 'Tie. Both guesses are ' + diff(first) + ' away. Play another question.' :
        'Team ' + (first < second ? 'A' : 'B') + ' wins. A was ' + diff(first) + ' away. B was ' + diff(second) + ' away.';
      answer.open = true;
    });
    form.addEventListener('input', () => {result.textContent = '';});
    const embed = round.querySelector('.embed');
    embed.addEventListener('click', async () => {
      const url = new URL(document.querySelector('link[rel=canonical]').href);
      url.searchParams.set('embed','1');
      url.hash = round.id;
      const frame = document.createElement('iframe');
      frame.src = url.href;
      frame.title = round.querySelector('summary').textContent.trim() + ' — free tie-breaker';
      frame.loading = 'lazy';
      frame.style.cssText = 'width:100%;height:40rem;border:0';
      try {
        await navigator.clipboard.writeText(frame.outerHTML);
        embed.textContent = 'Embed copied';
      } catch {
        const field = round.querySelector('.manual');
        field.hidden = false;
        field.value = frame.outerHTML;
        field.select();
      }
    });
    const button = round.querySelector('.share');
    button.addEventListener('click', async () => {
      const url = new URL(document.querySelector('link[rel=canonical]').href);
      url.searchParams.set('via','share');
      url.hash = round.id;
      try {
        if (navigator.share) {
          await navigator.share({title:round.querySelector('summary').textContent.trim(),url:url.href});
        } else {
          await navigator.clipboard.writeText(url.href);
          button.textContent = 'Link copied';
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        const field = round.querySelector('.manual');
        field.hidden = false;
        field.value = url.href;
        field.select();
      }
    });
  }
  window.addEventListener('hashchange', revealHash);
  revealHash();
  document.documentElement.classList.add('js');
})();
