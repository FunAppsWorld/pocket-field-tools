(() => {
  const source = new URLSearchParams(location.search).get('via');
  if (['wix','pin','blog','social'].includes(source)) {
    for (const a of document.querySelectorAll('[data-store]')) {
      const url = new URL(a.href);
      url.searchParams.set('ct', 'hla-oficina-br-' + source);
      a.href = url.href;
    }
  }
  const form = document.querySelector('form[data-mode]');
  const output = document.querySelector('#resultado');
  const brl = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function report(heading, line) {
    output.hidden = false;
    const title = document.createElement('strong');
    title.textContent = heading;
    const text = document.createElement('p');
    text.textContent = line;
    output.replaceChildren(title,text);
  }
  function cents(value) {
    const trimmed = String(value).trim();
    if (!/^\d{1,6}(?:[.,]\d{1,2})?$/.test(trimmed)) throw Error('Confira o valor em reais. Use até duas casas decimais.');
    return Math.round(Number(trimmed.replace(',', '.')) * 100);
  }
  function duration(min) {
    return Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2,'0') + ' min';
  }
  if(form) form.addEventListener('submit', e => {
    e.preventDefault();
    const read = name => form.elements.namedItem(name).value;
    try {
      if(form.dataset.mode === 'parking'){
        const minutes = Number(read('minutes'));
        const covered = Number(read('covered'));
        const period = Number(read('period'));
        const base = cents(read('base'));
        const additional = cents(read('additional'));
        const daily = cents(read('daily'));
        const units = Math.ceil(Math.max(0, minutes - covered) / period);
        const total = minutes === 0 ? 0 : base + units * additional;
        const difference = total - daily;
        report(difference === 0 ? 'Empate: ' + brl.format(total / 100) : difference < 0 ? 'Por fração sai ' + brl.format(-difference / 100) + ' mais barato.' : 'A diária sai ' + brl.format(difference / 100) + ' mais barata.',
          'Tempo: ' + duration(minutes) + ' · Frações extras: ' + (minutes === 0 ? 0 : units) + ' · Por fração: ' + brl.format(total/100) + ' · Diária: ' + brl.format(daily/100) + '.');
      } else {
        const minutes = key => {
          const [h,m] = read(key).split(':').map(Number);
          return h*60+m;
        };
        const start = minutes('start'), end = minutes('end');
        const elapsed = (end - start + 1440) % 1440;
        const pause = Number(read('pause'));
        if(pause > elapsed) throw Error('O intervalo é maior do que o horário total do turno.');
        const worked = elapsed - pause;
        const rate = read('rate').trim();
        const estimate = rate ? ' · Estimativa bruta: ' + brl.format(Math.round(cents(rate) * worked / 60) / 100) : '';
        report('Tempo trabalhado: ' + duration(worked), 'Duração do turno: ' + duration(elapsed) + ' · Intervalo: ' + duration(pause) + estimate + '.');
      }
    } catch(e){ report('Confira os valores',e.message); }
  });
  const quiz = document.querySelector('[data-quiz]');
  if (!quiz) return;
  const cases = JSON.parse(document.querySelector('#banco-casos').textContent);
  const picker = quiz.querySelector('select');
  const question = quiz.querySelector('#pergunta');
  const options = quiz.querySelector('.picker-buttons');
  const play = quiz.querySelector('[data-play]');
  const reveal = quiz.querySelector('[data-show-text]');
  const transcript = quiz.querySelector('#transcricao');
  const chart = quiz.querySelector('.sound-curve');
  let audio;
  let playback = [];
  function asHash(i) { return 'caso-' + String(i + 1).padStart(2,'0'); }
  function caseIndex() {
    const match = location.hash.match(/^#caso-(\d{2})$/);
    const i = match ? Number(match[1]) - 1 : 0;
    return i >= 0 && i < cases.length ? i : 0;
  }
  function stopAudio() {
    for (const tone of playback) { try { tone.stop(); } catch {} }
    playback = [];
    if (quiz.dataset.quiz === 'listen' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }
  function draw(i,replace) {
    stopAudio();
    picker.value = String(i);
    const entry=cases[i];
    question.textContent=entry.question;
    output.hidden=true;
    if(transcript){transcript.textContent=entry.text??'';transcript.hidden=true;reveal.setAttribute('aria-expanded','false');}
    if(chart){chart.replaceChildren();chart.hidden=true;}
    options.replaceChildren(...entry.options.map((value,j)=>{
      const button=document.createElement('button');
      button.type='button';button.className='answer';button.setAttribute('aria-pressed','false');button.textContent=value;
      button.addEventListener('click',()=>{
        for(const choice of options.children) choice.setAttribute('aria-pressed',String(choice===button));
        report(j===entry.answer?'Você acertou.':'A resposta é '+entry.options[entry.answer]+'.',entry.explain);
        if(chart){
          const low=Math.min(...entry.notes);
          chart.hidden=false;
          chart.setAttribute('aria-label','A nota mais aguda é a número '+String(entry.answer+1)+'.');
          chart.replaceChildren(...entry.notes.map((note,k)=>{
            const bar=document.createElement('span');
            bar.style.height=(26+(note-low)*3)+'px';
            bar.textContent=String(k+1);
            if(k===entry.answer)bar.className='peak';
            return bar;
          }));
        }
      });
      return button;
    }));
    if(replace)history.replaceState(null,'','#'+asHash(i));
  }
  if(reveal) reveal.addEventListener('click',()=>{
    transcript.hidden=!transcript.hidden;
    reveal.setAttribute('aria-expanded',String(!transcript.hidden));
  });
  if(play)play.addEventListener('click',async()=>{
    stopAudio();
    const entry=cases[Number(picker.value)];
    if(quiz.dataset.quiz==='listen'){
      if(!('speechSynthesis' in window)){transcript.hidden=false;reveal.setAttribute('aria-expanded','true');return;}
      const speech=new SpeechSynthesisUtterance(entry.text);
      speech.lang='en-US';speech.rate=.8;
      speech.onerror=event=>{if(['canceled','interrupted'].includes(event.error))return;transcript.hidden=false;reveal.setAttribute('aria-expanded','true');};
      window.speechSynthesis.speak(speech);
      return;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){report('O áudio não está disponível','Escolha uma nota para abrir o gráfico e conferir o exercício.');return;}
    audio??=new Audio();
    try { if(audio.state!=='running')await audio.resume(); }
    catch { report('O áudio não está disponível','Confira o volume ou abra o gráfico escolhendo uma resposta.');return; }
    const start=audio.currentTime+.05;
    entry.notes.forEach((note,i)=>{
      const node=audio.createOscillator(),gain=audio.createGain(),at=start+i*.41;
      node.type='sine';node.frequency.value=440*Math.pow(2,(note-69)/12);
      gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.14,at+.04);
      gain.gain.linearRampToValueAtTime(0,at+.33);
      node.connect(gain).connect(audio.destination);node.start(at);node.stop(at+.34);
      playback.push(node);
    });
  });
  picker.addEventListener('change',()=>draw(Number(picker.value),true));
  window.addEventListener('hashchange',()=>draw(caseIndex(),false));
  draw(caseIndex(),false);
})();
