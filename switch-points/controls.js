(() => {
  'use strict';
  const data = document.querySelector('#config');
  if (!data) return;
  const config = JSON.parse(data.textContent);
  const params = new URLSearchParams(location.search);
  const valid = /^\d+$/.test(params.get('v') || '');
  let value = valid ? Math.max(config.lo, Math.min(config.hi, Number(params.get('v')))) : config.initial;
  const get = id => document.getElementById(id);
  const dial = get('dial');
  const output = document.querySelector('output');
  const choices = Array.from(document.querySelectorAll('.choice'));
  const embedded = params.get('mode') === 'embed';
  const campaign = embedded ? 'switch-embed' : params.get('via') === 'peer' ? 'switch-peer' : params.get('via') === 'class' ? 'switch-class' : params.get('via') === 'b3' && location.pathname.endsWith('/which-note-changes-a-c-major-chord-to-minor.html') ? 'grime-b3' : 'switch-web';
  document.body.classList.toggle('embedded', embedded);
  document.querySelectorAll('[data-store]').forEach(a => {
    const u = new URL(a.href);
    u.searchParams.set('ct', campaign);
    a.href = u.href;
  });
  function link(kind) {
    const u = new URL(location.pathname, location.origin);
    u.searchParams.set('v', value);
    if (kind === 'embed') u.searchParams.set('mode','embed');
    else u.searchParams.set('via', kind);
    return u.href;
  }
  function term(x) { return x === 'v' ? value : Number(x); }
  function calc(expression) {
    if (expression === 'delta') return Math.abs(value - config.cuts[0]);
    if (expression === 'compass') return ['east','south','west','north','east'][value];
    if (expression === 'arrow') return ['up','right','down','left','up'][value];
    // A sum of signed integer products. Expressions come only from the authored case.
    return (expression.match(/[+-]?[^+-]+/g) || []).reduce((total, block) => {
      const sign = block[0] === '-' ? -1 : 1;
      const parts = block.replace(/^[+-]/,'').split('*');
      return total + sign * parts.reduce((product, x) => product * term(x), 1);
    }, 0);
  }
  function paint() {
    const [a,b] = config.cuts;
    const hit = {ge:value>=a, le:value<=a, eq:value===a, in:value>=a && value<=b}[config.op];
    get('answer').textContent = (hit ? config.hit : config.miss).replace(/\{([^}]+)\}/g, (_, x) => calc(x));
    if (dial) { dial.value = value; output.textContent = value; }
    choices.forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.value) === value ? 'true' : 'false'));
    document.querySelector('.full').href = link(embedded ? 'embedview' : 'peer');
    get('copybox').hidden = true; get('message').textContent = '';
  }
  if (dial) dial.addEventListener('input', () => {value = Number(dial.value);paint();});
  choices.forEach(btn => btn.addEventListener('click', () => {value = Number(btn.dataset.value);paint();}));
  const full = document.querySelector('.full'); full.hidden = !embedded;
  if (params.get('via') === 'embedview') document.querySelectorAll('[data-store]').forEach(a => {const u=new URL(a.href);u.searchParams.set('ct','switch-embed');a.href=u.href;});
  async function copy(text, success) {
    try {
      if (!navigator.clipboard) throw Error();
      await navigator.clipboard.writeText(text);get('message').textContent = success;
    } catch (_) {
      get('copybox').hidden=false;get('copytext').value=text;get('copytext').focus();get('copytext').select();
    }
  }
  get('share').hidden=false;
  get('share').addEventListener('click', async () => {
    if (navigator.share) {
      try {await navigator.share({title:document.querySelector('h1').textContent,url:link('peer')});return;}
      catch(e) {if(e.name==='AbortError')return;}
    }
    await copy(link('peer'),'Link copied.');
  });
  get('embed').hidden=embedded;
  get('embed').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src=link('embed');frame.title=document.querySelector('h1').textContent;
    frame.width='640';frame.height='730';frame.loading='lazy';frame.style.maxWidth='100%';
    return copy(frame.outerHTML,'Embed code copied.');
  });
  if (get('word') && 'speechSynthesis' in window) {
    get('word').hidden=false;get('word').onclick=()=>{
      const msg=new SpeechSynthesisUtterance('fifteen');msg.lang='en-US';msg.rate=.85;
      speechSynthesis.cancel();speechSynthesis.speak(msg);
    };
  }
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (get('chord') && Audio) {
    let context;
    get('chord').hidden=false; get('chord').onclick=async()=>{
      context ||= new Audio(); await context.resume();
      const t=context.currentTime;
      for(const tone of [261.63, value===0?329.63:311.13,392]) {
        const osc=context.createOscillator(), gain=context.createGain();
        gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.075,t+.024);gain.gain.exponentialRampToValueAtTime(.0001,t+1.25);
        osc.frequency.value=tone;osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+1.3);
      }
    };
  }
  paint();
})();
