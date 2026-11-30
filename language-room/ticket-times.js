(() => {
  const form = document.getElementById('printed-ticket');
  if (!form) return;
  const fr = document.documentElement.lang === 'fr';
  const locale = fr ? 'fr-FR' : 'es-ES';
  const day = new Date();
  const pad = n => String(n).padStart(2, '0');
  const date = day.getFullYear() + '-' + pad(day.getMonth() + 1) + '-' + pad(day.getDate());
  const meter = form.querySelector('#meter-end');
  const sign = form.querySelector('#sign-end');
  const walking = form.querySelector('#walk-back');
  const buffer = form.querySelector('#time-buffer');
  const leave = document.getElementById('ticket-leave');
  const why = document.getElementById('ticket-why');
  const time = new Intl.DateTimeFormat(locale, {hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
  const full = new Intl.DateTimeFormat(locale, {year:'numeric', month:'short', day:'numeric'});
  meter.value = date + 'T18:40';
  sign.value = date + 'T18:15';

  function instant(input) {
    const value = input.value;
    const parsed = new Date(value);
    if (!Number.isFinite(parsed.valueOf()) ||
        value.slice(11, 16) !== pad(parsed.getHours()) + ':' + pad(parsed.getMinutes())) return NaN;
    return parsed.valueOf();
  }

  function update() {
    const paidUntil = instant(meter);
    const signUntil = sign.value ? instant(sign) : Infinity;
    if (!form.checkValidity() || !Number.isFinite(paidUntil) || Number.isNaN(signUntil)) {
      leave.textContent = '—';
      why.textContent = fr ? 'Vérifiez les heures et les durées saisies.' : 'Revisa las horas y los minutos introducidos.';
      return;
    }
    const deadline = new Date(Math.min(paidUntil, signUntil));
    const departure = new Date(deadline.valueOf() - (walking.valueAsNumber + buffer.valueAsNumber) * 60000);
    leave.textContent = time.format(departure) + ' · ' + full.format(departure);
    const source = signUntil < paidUntil ? (fr ? 'Panneau' : 'Señal') : 'Ticket';
    why.textContent = source + ' · ' + time.format(deadline) + ' · ' + full.format(deadline) +
      ' − ' + walking.value + ' min − ' + buffer.value + ' min.';
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  if (location.hash === '#ticket-times') document.getElementById('ticket-times').open = true;
  update();
})();
