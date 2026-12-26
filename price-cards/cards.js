'use strict';
const $ = id => document.getElementById(id);
const source = new URLSearchParams(location.search).get('via');
if (['arcade','bluesky','pinterest','screenshot','blog','profile'].includes(source)) {
  for (const a of document.querySelectorAll('a[data-store], a[data-internal], .features a')) {
    const url = new URL(a.href);
    if (a.hasAttribute('data-store')) url.searchParams.set('ct', 'pc-' + source);
    else url.searchParams.set('via', source);
    a.href = url.href;
  }
}
if ($('controls')) {
  const cards = [...document.querySelectorAll('.card')];
  const mainPeriod = $('months');
  const requestedPeriod = new URLSearchParams(location.search).get('months');
  if ([...mainPeriod.options].some(option => option.value === requestedPeriod)) mainPeriod.value = requestedPeriod;
  function setPeriod(value) {
    mainPeriod.value = value;
    const address = new URL(location.href);
    address.searchParams.set('months', value);
    history.replaceState(null, '', address);
    update();
  }
  for (const select of document.querySelectorAll('select[data-period]')) {
    select.parentElement.hidden = false;
    select.onchange = () => setPeriod(select.value);
  }
  const dollars = cents => (cents / 100).toLocaleString('en-US',{style:'currency',currency:'USD'});
  function update() {
    const months = Number($('months').value), filter = $('filter').value;
    for (const card of cards) {
      const free = card.dataset.free === 'true';
      card.hidden = (filter === 'free' && !free) || (filter === 'paid' && free) || (filter === 'compare' && card.dataset.month !== 'true');
      const calc = card.querySelector('.calc');
      if (!calc) continue;
      const up = Number(calc.dataset.up);
      calc.querySelector('select[data-period]').value = String(months);
      calc.querySelector('[data-month-total]').textContent = dollars(Number(calc.dataset.m) * months + up);
      calc.querySelector('[data-year-total]').textContent = dollars(Number(calc.dataset.y) * Math.ceil(months/12) + up);
      calc.querySelector('[data-interval]').textContent = months + (months === 1 ? ' month' : ' months') + ' of access, including any download price.';
    }
    $('count').textContent = cards.filter(card => !card.hidden).length + ' apps';
  }
  function reveal() {
    const key = location.hash.slice(1), card = $(key);
    if (!card || !card.classList.contains('card')) return;
    if (card.hidden) { $('filter').value = 'all'; update(); }
    $('app').value = key;
    card.scrollIntoView({block:'start'});
  }
  $('controls').hidden = false;
  mainPeriod.onchange = () => setPeriod(mainPeriod.value);
  $('filter').onchange = update;
  $('app').onchange = () => { if ($('app').value) { location.hash = $('app').value; reveal(); } };
  addEventListener('hashchange',reveal); update(); reveal();
}
if ($('recall')) {
  const keys = [...document.querySelectorAll('[data-key]')];
  let seq, entry, phase;
  function start() {
    seq = Array.from({length:4},()=> 1 + Math.floor(Math.random()*4));
    entry = []; phase = 'study';
    $('sequence').textContent = seq.join(' · ');
    $('memory-state').textContent = 'Study the four squares. A number may repeat.';
    $('memory-next').textContent = 'Hide the sequence'; $('memory-next').hidden = false;
    for(const b of keys) b.disabled = true;
  }
  $('memory-next').onclick = () => {
    if (phase !== 'study') return start();
    phase = 'play'; $('sequence').textContent = '· · · ·';
    $('memory-state').textContent = 'Choose the first square.'; $('memory-next').hidden = true;
    for(const b of keys) b.disabled = false;
    keys[0].focus();
  };
  for(const b of keys) b.onclick = () => {
    if (phase !== 'play') return;
    entry.push(Number(b.dataset.key));
    $('sequence').textContent = entry.join(' · ');
    if (entry.length < seq.length) { $('memory-state').textContent = entry.length + ' of 4 entered.'; return; }
    phase = 'done'; const ok = entry.every((v,i)=>v === seq[i]);
    $('memory-state').textContent = (ok ? 'You remembered all four. ' : 'Compare your answer above. ') + 'The sequence was ' + seq.join(', ') + '.';
    for(const key of keys) key.disabled = true;
    $('memory-next').textContent = 'New sequence'; $('memory-next').hidden = false; $('memory-next').focus();
  };
  start();
}
if ($('gates')) {
  let route, pos, step, done;
  const announce = () => 'Gate ' + (step + 1) + ' of 5. You are on the ' + pos + '. The ' + route[step] + ' is open.';
  function draw(){ $('runner').classList.toggle('top', pos === 'ceiling'); }
  function start(){
    route = Array.from({length:5},()=>Math.random()<0.5?'floor':'ceiling'); pos='floor'; step=0; done=false;
    $('hold').hidden=$('flip').hidden=false; $('restart').hidden=true; draw();
    $('gate-state').textContent=announce();
  }
  function move(flip){
    if(done) return;
    if(flip) pos=pos==='floor'?'ceiling':'floor';
    draw();
    if(pos === route[step]) {
      step++; if(step<5){$('gate-state').textContent='Clear. '+announce();return;}
      $('gate-state').textContent='Five gates clear. You read the whole course.';
    } else $('gate-state').textContent='Gate '+(step+1)+' blocked on the '+pos+'. The open side was the '+route[step]+'. You cleared '+step+' of 5.';
    done=true; $('hold').hidden=$('flip').hidden=true; $('restart').hidden=false; $('restart').focus();
  }
  $('hold').onclick=()=>move(false); $('flip').onclick=()=>move(true); $('restart').onclick=start; start();
}