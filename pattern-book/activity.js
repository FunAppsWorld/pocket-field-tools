'use strict';
(() => {
  const el=(tag,value,cls)=>{const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x;};
  function shuffle(values){const copy=values.slice();for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
  function button(label,handler,cls='quiet'){const b=el('button',label,cls);b.type='button';b.addEventListener('click',handler);return b;}
  let audio;
  async function tones(notes,host){
    try{
      const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)throw Error();
      audio=audio||new Engine();await audio.resume();
      const pitch={C:261.63,D:293.66,E:329.63,F:349.23,G:392.00};
      notes.forEach((n,i)=>{const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+.04+i*.41;osc.type='sine';osc.frequency.value=pitch[n];gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.12,time+.025);gain.gain.exponentialRampToValueAtTime(.001,time+.34);osc.connect(gain);gain.connect(audio.destination);osc.start(time);osc.stop(time+.36);osc.onended=()=>{osc.disconnect();gain.disconnect();};});
    }catch{host.textContent='Sound is unavailable here. You can follow the written notes.';}
  }
  function readings(t,host){
    const spoken={'english-listening-platform-change':'The eight forty train to York was due on four. It will now leave from six. The time is unchanged.','locker-pickup-sequence':'Before typing the code, tap Collect. The door opens after you type it. Take the parcel only once the door opens.'};
    if(spoken[t.slug]&&window.speechSynthesis&&window.SpeechSynthesisUtterance)host.append(button('Listen to the message',()=>{speechSynthesis.cancel();const line=new SpeechSynthesisUtterance(spoken[t.slug]);line.lang='en-GB';line.rate=.92;speechSynthesis.speak(line);}));
    const melodies={'melody-contour-shape-match':[['C','E','G'],['G','E','C'],['C','G','E']],'melody-transposition-by-one-step':[['D','F','E']]};
    if(melodies[t.slug]){const status=el('p');status.setAttribute('role','status');melodies[t.slug].forEach(ns=>host.append(button('Play '+ns.join('–'),()=>tones(ns,status)),' '));host.append(status);}
  }
  async function clip(value,parent){
    let status=parent.querySelector('.copy-status');if(!status){status=el('span','','copy-status');status.setAttribute('role','status');parent.append(status);}
    try{await navigator.clipboard.writeText(value);status.textContent='Copied.';}
    catch{status.textContent='Select and copy the text below.';let box=parent.querySelector('.copy-backup');if(!box){box=el('textarea',undefined,'copy-backup');box.readOnly=true;box.setAttribute('aria-label','Text to copy');parent.append(box);}box.value=value;box.focus();box.select();}
  }
  function render(t,host,onSuccess){
    host.replaceChildren();readings(t,host);const form=el('div',undefined,'controls'),feedback=el('p','','feedback');feedback.setAttribute('role','status');host.append(form,feedback);
    const win=()=>{feedback.className='feedback correct';feedback.textContent='Correct. '+t.note;if(onSuccess)onSuccess();};
    const tryAgain=msg=>{feedback.className='feedback retry';feedback.textContent=msg;};
    if(t.kind==='pick'){
      const opts=shuffle(t.data);opts.forEach(option=>{const b=button(option,()=>{form.querySelectorAll('button').forEach(x=>x.removeAttribute('aria-pressed'));b.setAttribute('aria-pressed','true');if(option===t.data[0])win();else tryAgain('Try another answer. Check the details in the prompt.');},'choice');form.append(b);});
    }else if(t.kind==='match'){
      const answers=shuffle(t.data.map(pair=>pair[1])),refs=[];
      t.data.forEach(([prompt])=>{const label=el('label',prompt),s=el('select');s.add(new Option('Choose a match',''));answers.forEach(a=>s.add(new Option(a,a)));label.append(s);form.append(label);refs.push(s);});
      form.append(button('Check matches',()=>{const count=refs.filter((s,i)=>s.value===t.data[i][1]).length;if(count===refs.length)win();else tryAgain(count+' of '+refs.length+' match. '+(refs.some(s=>!s.value)?'Choose an answer for each line.':'Try the remaining pairs again.'));},'primary'));
    }else if(t.kind==='order'){
      form.append(el('p','Tap each item in order.','hint'));const choices=el('div',undefined,'choicebox'),sequence=el('ol',undefined,'sequence'),picked=[];
      const all=shuffle(t.data);
      const redraw=()=>{choices.replaceChildren();sequence.replaceChildren();all.forEach(v=>{const b=button(v,()=>{picked.push(v);feedback.textContent='';redraw();},'choice');b.disabled=picked.includes(v);choices.append(b);});picked.forEach(v=>sequence.append(el('li',v)));};
      form.append(choices,sequence,button('Undo last',()=>{picked.pop();feedback.textContent='';redraw();}),' ',button('Check order',()=>{if(picked.length!==t.data.length){tryAgain('Choose all '+t.data.length+' items first.');return;}if(t.data.every((v,i)=>picked[i]===v))win();else tryAgain('The order changes the outcome. Undo a step or start again.');},'primary'),' ',button('Start again',()=>{picked.length=0;feedback.textContent='';redraw();}));redraw();
    }else if(t.kind==='write'){
      const fields=[],draft=el('output','','draft');draft.setAttribute('aria-label','Your draft');
      const update=()=>{draft.textContent=t.data.template.replace(/\{(\d)\}/g,(_,i)=>fields[i].value.trim()||'['+t.data.fields[i][0]+']');};
      t.data.fields.forEach(([label,value])=>{const l=el('label',label),input=el('input');input.type='text';input.maxLength=600;input.value=value;input.addEventListener('input',update);fields.push(input);l.append(input);form.append(l);});
      form.append(el('h3','Your draft'),draft,button('Copy draft',()=>clip(draft.textContent,host),'primary'),' ',button('Restore example',()=>{fields.forEach((f,i)=>f.value=t.data.fields[i][1]);update();}));update();
    }
  }
  window.PatternBook={render,shuffle,el};
  const model=document.querySelector('#model');if(model){render(JSON.parse(model.textContent),document.querySelector('#exercise'));const share=document.querySelector('#share');share.hidden=false;document.querySelector('#share-link').onclick=()=>{const u=new URL(document.querySelector('link[rel=canonical]').href);u.searchParams.set('via','share');clip(u.href,share);};}
  const tags={share:'pb-share',blog:'pb-blog',release:'pb-release',room:'pb-room',directory:'pb-directory',embed:'pb-embed',feed:'pb-feed',newsletter:'pb-mail'};
  const source=new URLSearchParams(location.search).get('via');
  if(Object.hasOwn(tags,source||'')){
    document.querySelectorAll('a[data-market]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct',tags[source]);a.href=u.href;});
    document.querySelectorAll('.tiles a,.topics a,.app-list>li>a,.covers a').forEach(a=>{const u=new URL(a.href);if(u.origin===location.origin){u.searchParams.set('via',source);a.href=u.href;}});
  }
  const find=document.querySelector('#find');if(find){
    find.parentElement.hidden=false;const status=document.querySelector('#found'),rows=[...find.closest('section').querySelectorAll('li')];
    find.oninput=()=>{const words=find.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;rows.forEach(li=>{li.hidden=!words.every(w=>li.textContent.toLowerCase().includes(w));if(!li.hidden)count++;});status.textContent=count+' matching '+(count===1?'activity':'activities');};
  }
})();

