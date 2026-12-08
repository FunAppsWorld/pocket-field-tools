(() => {
  'use strict';
  const data = document.getElementById('practice-data');
  if (!data) return;
  const cards = JSON.parse(data.textContent).cards;
  const byId = new Map(cards.map(card => [card.key, card]));
  const root = document.getElementById('practice');
  const find = selector => root.querySelector(selector);
  const question = find('.question'), label = find('.label'), answer = find('.answer');
  const show = find('.show'), grades = find('.grades'), done = find('.done');
  const meter = find('progress'), again = find('.retry'), view = find('.appjump');
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const params = new URLSearchParams(location.search);
  const shared = params.get('card');
  const campaigns = new Map(Object.entries({
    flippity: 'recall-flippity', mix: 'recall-mixer', wix: 'recall-listen',
    notebook: 'recall-notebook', guide: 'recall-guide', shared: 'recall-share',
    github: 'recall-github', question: 'recall-question', anki: 'recall-anki',
    'bible-guide': 'recall-bible-guide', 'emerging-america': 'pr-history-enews'
  }));
  const campaign = campaigns.get(params.get('via'));
  function route(href) {
    const url = new URL(href);
    if (campaign) url.searchParams.set('ct', campaign);
    return url.href;
  }
  for (const link of document.querySelectorAll('a[data-market]')) link.href = route(link.href);

  const share = document.createElement('button');
  share.type = 'button';
  share.textContent = 'Share this question';
  const message = document.createElement('span');
  message.setAttribute('role', 'status');
  const manual = document.createElement('input');
  manual.setAttribute('aria-label', 'Question link to copy');
  manual.readOnly = true;
  manual.hidden = true;
  root.append(share, message, manual);

  const storageKey = 'recall-studio-due-v1';
  let ledger = {};
  try { ledger = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
  let queue, total, mastered;
  function start(all = false) {
    queue = cards.filter(card => all || !(Number(ledger[card.key]) > Date.now())).map(card => card.key);
    if (byId.has(shared)) queue = [shared, ...queue.filter(key => key !== shared)];
    total = queue.length;
    mastered = 0;
    render();
  }
  function render() {
    answer.hidden = grades.hidden = view.hidden = manual.hidden = true;
    show.hidden = share.hidden = !queue.length;
    done.hidden = !!queue.length;
    message.textContent = '';
    meter.max = Math.max(total, 1);
    meter.value = mastered;
    if (!queue.length) {
      question.textContent = total ? 'Round complete.' : 'You’re caught up.';
      label.textContent = total ? mastered + ' of ' + total + ' recalled' : 'All cards are scheduled for review.';
      done.querySelector('p').textContent = total ? 'Your next review is saved on this device.' : 'Start a fresh round any time.';
      return;
    }
    const card = byId.get(queue[0]);
    question.textContent = card.q;
    answer.querySelector('p').textContent = card.a;
    label.textContent = 'Card ' + (mastered + 1) + ' of ' + total + ' · ' + card.subject;
    view.href = route(card.url);
    view.textContent = 'Practise with ' + card.app;
  }
  share.onclick = async () => {
    const card = byId.get(queue[0]);
    if (!card) return;
    const url = new URL(canonical);
    url.searchParams.set('card', card.key);
    url.searchParams.set('via', 'question');
    if (navigator.share) {
      try {
        await navigator.share({title: card.subject, text: card.q, url: url.href});
        return;
      } catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      message.textContent = ' Question link copied.';
    } catch {
      manual.value = url.href;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  };
  show.onclick = () => {
    answer.hidden = grades.hidden = view.hidden = false;
    show.hidden = true;
    find('.yes').focus();
  };
  function grade(correct) {
    const key = queue.shift();
    if (correct) mastered++;
    else queue.push(key);
    ledger[key] = correct ? Date.now() + 3 * 86400000 : 0;
    try { localStorage.setItem(storageKey, JSON.stringify(ledger)); } catch {}
    render();
    (queue.length ? show : again).focus();
  }
  find('.yes').onclick = () => grade(true);
  find('.no').onclick = () => grade(false);
  again.onclick = () => { start(true); show.focus(); };
  root.hidden = false;
  start();
})();
