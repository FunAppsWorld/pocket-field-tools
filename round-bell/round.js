'use strict';

const get = target => document.querySelector(`[data-${target}]`);
const page = new URL(location.href);
const source = page.searchParams.get('via');
const outlets = new Set(['share', 'github', 'blog', 'pin', 'directory', 'teacher', 'social']);
const requestedStore = page.searchParams.get('store');
const country = requestedStore === 'us' || requestedStore === 'ca' ? requestedStore : (/-CA$/i.test(navigator.language) ? 'ca' : 'us');
const config = JSON.parse(document.getElementById('round-config').textContent);
const catalog = new Map(roundActivities.map(activity => [activity.id, activity]));
const maxRounds = 12;
let rounds = readPlan() || config.defaults;
let selected = 0;
let remaining = rounds[0].minutes * 60_000;
let due = null;
let ticker = null;

function readPlan() {
  const encoded = page.searchParams.get('plan');
  if (!encoded || encoded.length > 200) return null;
  const parts = encoded.split(',');
  const parsed = [];
  if (parts.length > maxRounds) return null;
  for (const part of parts) {
    const match = part.match(/^(\d{10}|timer)\.(\d{1,2})$/);
    if (!match) return null;
    const appId = match[1] === 'timer' ? '' : match[1];
    const minutes = Number(match[2]);
    if ((appId && !catalog.has(appId)) || minutes < 1 || minutes > 30) return null;
    parsed.push({ appId, minutes });
  }
  return parsed;
}

function make(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

function store(row, territory) {
  const url = new URL(row[territory]);
  const incoming = outlets.has(source) ? source : config.source;
  url.searchParams.set('ct', `rb-${row.id}-${incoming}-${territory}`);
  const locationName = territory === 'ca' ? 'Canada' : 'U.S.';
  const text = territory === country ? `${row.app} on iPhone` : `${locationName} App Store`;
  return make('a', text, { href: url.href, target: '_blank', rel: 'noopener', 'aria-label': `${row.app} on the ${locationName} App Store` });
}

function refresh() {
  const activity = catalog.get(rounds[selected].appId);
  get('round').textContent = `Round ${selected + 1} of ${rounds.length}`;
  get('task').textContent = activity?.title || 'Timer only';
  const active = get('active');
  active.replaceChildren();
  if (activity) {
    const tryUrl = new URL(activity.url);
    tryUrl.searchParams.set('via', 'roundbell');
    const buttons = make('div', '', { class: 'active-buttons' });
    buttons.append(make('a', 'Open browser activity', { href: tryUrl.href, target: '_blank', rel: 'noopener', class: 'primary-link' }));
    buttons.append(store(activity, country), store(activity, country === 'us' ? 'ca' : 'us'));
    active.append(make('p', activity.hook), buttons);
  }
  const list = get('queue');
  list.replaceChildren();
  rounds.forEach((round, index) => {
    const item = make('li', '');
    const name = catalog.get(round.appId)?.app || 'Timer only';
    const pick = make('button', `${name}  /  ${round.minutes} min`, { type: 'button', 'aria-current': index === selected ? 'step' : 'false', 'aria-label': `Round ${index + 1}: ${name}, ${round.minutes} minutes` });
    pick.addEventListener('click', () => select(index));
    const remove = make('button', 'Remove', { type: 'button', 'aria-label': `Remove round ${index + 1}` });
    remove.disabled = rounds.length === 1;
    remove.addEventListener('click', () => {
      const old = selected;
      rounds.splice(index, 1);
      if (old === index) select(Math.min(index, rounds.length - 1));
      else {
        if (index < old) selected--;
        refresh();
      }
    });
    item.append(pick, remove);
    list.append(item);
  });
  get('next').disabled = selected + 1 === rounds.length;
  get('add').disabled = rounds.length >= maxRounds;
  draw();
}

function showStatus(text) { get('status').textContent = text; }

function renderClock() {
  const seconds = Math.ceil(remaining / 1000);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  get('clock').textContent = `${mm}:${ss}`;
  get('meter').style.width = `${100 * remaining / (rounds[selected].minutes * 60_000)}%`;
}

function clearTimer() {
  due = null;
  clearInterval(ticker);
  ticker = null;
}

function draw() {
  if (due !== null) {
    remaining = Math.max(0, due - Date.now());
    if (remaining === 0) {
      clearTimer();
      showStatus(selected + 1 === rounds.length ? 'All rounds complete.' : 'Round complete. Choose Next round when ready.');
    }
  }
  renderClock();
  get('start').textContent = due === null ? (remaining === 0 ? 'Restart round' : remaining === rounds[selected].minutes * 60_000 ? 'Start' : 'Resume') : 'Pause';
}

function select(index) {
  clearTimer();
  selected = index;
  remaining = rounds[selected].minutes * 60_000;
  showStatus('Ready for this round.');
  refresh();
}

get('start').addEventListener('click', () => {
  if (due !== null) {
    remaining = Math.max(0, due - Date.now());
    clearTimer();
    showStatus(remaining === 0 ? 'Round complete.' : 'Paused.');
  } else {
    if (remaining === 0) remaining = rounds[selected].minutes * 60_000;
    due = Date.now() + remaining;
    ticker = setInterval(draw, 150);
    showStatus('Timer running.');
  }
  draw();
});

get('reset').addEventListener('click', () => select(selected));
get('next').addEventListener('click', () => {
  if (selected + 1 < rounds.length) select(selected + 1);
});
get('add').addEventListener('click', () => {
  const input = get('minutes');
  if (rounds.length >= maxRounds || !input.reportValidity()) return;
  const minutes = input.valueAsNumber;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 30) return;
  rounds.push({ appId: get('picker').value, minutes });
  get('share-status').textContent = `Added round ${rounds.length}.`;
  refresh();
});

get('share').addEventListener('click', async () => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('plan', rounds.map(round => `${round.appId || 'timer'}.${round.minutes}`).join(','));
  url.searchParams.set('via', 'share');
  const target = get('share-status');
  try {
    await navigator.clipboard.writeText(url.href);
    target.textContent = 'Plan link copied.';
  } catch {
    const field = make('input', '', { readonly: '', 'aria-label': 'Copy this plan link' });
    field.value = url.href;
    target.replaceChildren(field);
    field.select();
  }
});

refresh();
