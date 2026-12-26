(() => {
  const chords = document.querySelector('[data-chords]');
  if (chords && (window.AudioContext || window.webkitAudioContext)) {
    let synth;
    const tones = {C:261.6256,E:329.6276,G:391.9954,A:440};
    const status = chords.querySelector('[role=status]');
    chords.querySelectorAll('button').forEach(button => button.addEventListener('click', async () => {
      try {
        synth ||= new (window.AudioContext || window.webkitAudioContext)();
        await synth.resume();
        const notes = button.dataset.notes.split('');
        const now = synth.currentTime;
        for (const note of notes) {
          const oscillator=synth.createOscillator(), envelope=synth.createGain();
          oscillator.type='triangle'; oscillator.frequency.value=tones[note];
          envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(.095,now+.035);envelope.gain.exponentialRampToValueAtTime(.001,now+1.1);
          oscillator.connect(envelope);envelope.connect(synth.destination);oscillator.start(now);oscillator.stop(now+1.15);
          oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
        }
        chords.querySelectorAll('[data-key]').forEach(key=>key.classList.toggle('on',notes.includes(key.dataset.key)));
        status.textContent=button.textContent+' · '+notes.join(' + ');
      } catch {status.textContent='Sound is unavailable on this device. The named notes are printed below.';}
    }));
    chords.hidden=false;
  }
  const clock = document.querySelector('[data-toast]');
  if (clock) {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const date=clock.querySelector('input'), select=clock.querySelector('select');
    const zoneName=tz=>tz.split('/').pop().replaceAll('_',' ');
    clock.querySelector('[data-host]').textContent=zoneName(zone)+' ('+zone+')';
    const options=['Africa/Johannesburg','America/Chicago','America/Denver','America/Los_Angeles','America/Mexico_City','America/New_York','America/Sao_Paulo','America/Toronto','America/Vancouver','Asia/Dubai','Asia/Kolkata','Asia/Manila','Asia/Singapore','Asia/Tokyo','Australia/Brisbane','Australia/Melbourne','Australia/Perth','Australia/Sydney','Europe/Berlin','Europe/Dublin','Europe/London','Europe/Madrid','Europe/Paris','Pacific/Auckland'];
    if(!options.includes(zone))options.push(zone);
    for(const tz of options.sort((a,b)=>zoneName(a).localeCompare(zoneName(b)))){
      const option=document.createElement('option');option.value=tz;option.textContent=zoneName(tz);select.append(option);
    }
    select.value=zone==='Europe/London'?'America/Toronto':'Europe/London';
    const render=(when,tz)=>new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'long',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(when);
    clock.querySelector('button').addEventListener('click',()=>{
      if(!date.reportValidity())return;
      const instant=new Date(date.value);
      const parts=date.value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
      const msg=clock.querySelector('[role=status]');
      if(!parts||Number.isNaN(+instant)||instant.getHours()!==Number(parts[4])||instant.getMinutes()!==Number(parts[5])){msg.textContent='That local time does not exist on your device’s clock. Choose another time.';return;}
      const later=new Date(+instant+3600000);
      const repeat=instant.getDate()===later.getDate() && instant.getHours()===later.getHours() && instant.getMinutes()===later.getMinutes();
      const host=render(instant,zone), guest=render(instant,select.value);
      const end=render(new Date(+instant+300000),select.value);
      document.querySelector('.note-field').value='Our toast starts '+host+' in '+zoneName(zone)+'.\nFor '+zoneName(select.value)+', join '+guest+' using [call link].\nWe’ll finish five minutes later, '+end+' in '+zoneName(select.value)+'.';
      msg.textContent=repeat?'Invitation filled using the first occurrence of the repeated local time. Check the time-zone abbreviation.':'Both local dates are in your invitation below.';
    });
    clock.hidden=false;
  }
})();
