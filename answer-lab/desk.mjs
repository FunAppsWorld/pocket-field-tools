const sources = { journal: 'journal', catalog: 'catalog', share: 'share', launchpad: 'launchpad', pinterest: 'pinterest', picker: 'picker' };
const sourceParameter = new URL(location.href).searchParams.get('src');
const source = Object.hasOwn(sources, sourceParameter) ? sources[sourceParameter] : undefined;
if (source) {
  for (const link of document.querySelectorAll('[data-campaign]')) {
    const url = new URL(link.href);
    url.searchParams.set('ct', url.searchParams.get('ct') + '-' + source);
    link.href = url.href;
  }
  for (const link of document.querySelectorAll('[data-source-link]')) {
    const url = new URL(link.href);
    url.searchParams.set('src', source);
    link.href = url.href;
  }
}

for (const form of document.querySelectorAll('.controls')) {
  const round = form.closest('.round');
  const answer = round.querySelector('.answer');
  const note = answer.querySelector('.answer-status');
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const choice = new FormData(form).get('choice');
    note.textContent = choice === form.dataset.correct ? 'You got it.' : 'Here’s how the answer works.';
    answer.open = true;
    note.focus();
  });
}

const clockMinutes = value => {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
};
const clockTime = minutes => {
  const minuteOfDay = (minutes % 1440 + 1440) % 1440;
  const hour = Math.floor(minuteOfDay / 60);
  return (hour % 12 || 12) + ':' + String(minuteOfDay % 60).padStart(2, '0') + (hour < 12 ? ' a.m.' : ' p.m.');
};
const duration = minutes => Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
const dayShift = days => {
  if (days === -1) return ' on the previous day.';
  if (days === 1) return ' on the next day.';
  return '';
};
const money = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const calculators = {
  workBack: v => {
    const time = clockMinutes(v.get('end')) - Number(v.get('first')) - Number(v.get('second'));
    return 'Start at ' + clockTime(time) + dayShift(Math.floor(time / 1440));
  },
  offset: v => {
    const time = clockMinutes(v.get('start')) + Math.round(Number(v.get('offset')) * 60);
    return 'Their local start is ' + clockTime(time) + dayShift(Math.floor(time / 1440));
  },
  pay: v => {
    const start = clockMinutes(v.get('start'));
    const end = clockMinutes(v.get('end'));
    const minutes = (end - start + 1440) % 1440 - Number(v.get('break'));
    return minutes < 0 ? 'The break exceeds elapsed shift time.' : duration(minutes) + ' paid time (' + (minutes / 60).toFixed(2) + ' decimal hours).';
  },
  quote: v => {
    const labor = Math.round(Number(v.get('hours')) * Number(v.get('rate')) * 100);
    const costs = Math.round(Number(v.get('materials')) * 100) + Math.round(Number(v.get('trip')) * 100);
    return money((labor + costs) / 100) + ' total before tax.';
  },
  subscription: v => money(Math.round(Number(v.get('price')) * 100) * Number(v.get('count')) / 100) + ' remaining.',
  focus: v => duration(Number(v.get('minutes')) * Number(v.get('days'))) + ' of time over the chosen period.',
  breakEven: v => {
    const first = Math.ceil(Number(v.get('costA')) / Number(v.get('extraA')));
    const second = Math.ceil(Number(v.get('costB')) / Number(v.get('extraB')));
    return 'Upgrade A · ' + first + ' min. Upgrade B · ' + second + ' min. ' + (first === second ? 'Both break even in the same minute.' : (first < second ? 'A' : 'B') + ' reaches break-even first.');
  },
};

for (const form of document.querySelectorAll('.own-values')) {
  const details = form.closest('details');
  const result = form.querySelector('output');
  details.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    result.textContent = calculators[form.dataset.calc](new FormData(form));
    form.querySelector('[data-app-next]').hidden = false;
  });
}

for (const section of document.querySelectorAll('[data-share]')) {
  const button = section.querySelector('button');
  const status = section.querySelector('[role=status]');
  const manual = section.querySelector('input');
  section.hidden = false;
  button.addEventListener('click', async () => {
    const url = new URL(document.querySelector('link[rel=canonical]').href);
    url.searchParams.set('src', 'share');
    url.hash = section.closest('.round').id;
    try {
      if (navigator.share) {
        await navigator.share({ title: section.closest('.round').querySelector('h2').textContent, url: url.href });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Link copied.';
    } catch (error) {
      if (error.name === 'AbortError') return;
      manual.value = url.href;
      manual.hidden = false;
      manual.select();
      status.textContent = 'Copy the selected link.';
    }
  });
}

const announcement = 'Attention. The flight originally scheduled at gate B fourteen has moved to gate D forty.';
const speechButton = document.querySelector('[data-speech]');
if (speechButton && 'speechSynthesis' in window) {
  speechButton.hidden = false;
  speechButton.addEventListener('click', () => {
    const line = new SpeechSynthesisUtterance(announcement);
    line.lang = 'en-US';
    line.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(line);
  });
}

const notes = document.querySelector('[data-notes]');
if (notes && window.AudioContext) {
  const frequencies = { C: 523.25, 'F♯': 739.99, 'A♭': 830.61 };
  let audio;
  notes.hidden = false;
  for (const button of notes.querySelectorAll('button')) {
    button.addEventListener('click', async () => {
      audio ??= new AudioContext();
      await audio.resume();
      const start = audio.currentTime;
      for (const [position, frequency] of [587.33, 493.88, frequencies[button.textContent]].entries()) {
        const time = start + 0.35 * position;
        const oscillator = audio.createOscillator();
        const volume = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.001, time);
        volume.gain.linearRampToValueAtTime(0.23, time + 0.025);
        volume.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        oscillator.connect(volume).connect(audio.destination);
        oscillator.start(time);
        oscillator.stop(time + 0.31);
      }
    });
  }
}

const cover = document.querySelector('[data-cover]');
if (cover) {
  const words = cover.closest('.round').querySelector('.recall-words');
  cover.hidden = false;
  cover.addEventListener('click', () => {
    words.hidden = !words.hidden;
    cover.textContent = words.hidden ? 'Show the list' : 'Cover the list';
  });
}
