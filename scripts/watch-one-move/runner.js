(()=>{const canvas=document.querySelector('#run');if(!canvas)return;const ctx=canvas.getContext('2d'),start=document.querySelector('#start'),flip=document.querySelector('#flip'),message=document.querySelector('#run-status');let t=0,up=false,y=137,last=0,playing=false,timer=0;const floor=151,ceil=32,x=78;function scene(){ctx.fillStyle='#102726';ctx.fillRect(0,0,480,180);ctx.strokeStyle='#a9c8b8';ctx.lineWidth=2;for(const h of [ceil,floor]){ctx.beginPath();ctx.moveTo(12,h);ctx.lineTo(466,h);ctx.stroke()}ctx.fillStyle='#f4a875';for(const [at,high] of [[3,false],[5.8,true]])ctx.fillRect(x+(at-t)*79,high?ceil:floor-44,14,44);ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fillStyle='#8fe1ce';ctx.fill()}function end(text){clearInterval(timer);playing=false;flip.disabled=true;message.textContent=text;start.textContent='Try again';start.disabled=false}function advance(){if(!playing)return;const now=performance.now();let pending=Math.min(8,Math.max(0,(now-last)/1000));last=now;while(pending>0&&playing){const dt=Math.min(1/60,pending);pending-=dt;t+=dt;const target=up?ceil+12:floor-14;y+=Math.sign(target-y)*Math.min(Math.abs(target-y),dt*194);for(const [at,high] of [[3,false],[5.8,true]]){const bx=x+(at-t)*79;if(bx<x+9&&bx+14>x-9&&(high?y-9<ceil+44:y+9>floor-44)){scene();end(high?'The ceiling gate caught the orb. Return to the floor earlier.':'The floor gate caught the orb. Flip to the ceiling earlier.');return}}if(t>6.6){scene();end('Both gates cleared. You timed the return to the floor.');return} }scene()}function toggle(){advance();if(!playing)return;up=!up;message.textContent=up?'Moving to the ceiling.':'Moving to the floor.'}start.addEventListener('click',()=>{clearInterval(timer);t=0;y=floor-14;up=false;playing=true;start.disabled=true;flip.disabled=false;message.textContent='Running. The first gate blocks the floor.';flip.focus();last=performance.now();timer=setInterval(advance,25)});flip.addEventListener('click',toggle);canvas.addEventListener('click',toggle);document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){clearInterval(timer);end('Paused when you left the page. Start another run when ready.')}});scene()})();
(() => {
  const exercise = document.querySelector('#choose-lane');
  if (!exercise) return;
  const question = exercise.querySelector('#gate-question');
  const feedback = exercise.querySelector('#gate-result');
  let gate = 1;
  for (const option of exercise.querySelectorAll('[data-lane]')) {
    option.addEventListener('click', () => {
      const chosen = option.dataset.lane;
      const clear = gate === 1 ? 'ceiling' : 'floor';
      if (chosen !== clear) {
        feedback.textContent = 'That lane is blocked. Try the other side.';
        return;
      }
      if (gate === 1) {
        gate = 2;
        question.textContent = 'Gate two blocks the ceiling. Which lane is clear?';
        feedback.textContent = 'First gate cleared on the ceiling.';
      } else {
        gate = 1;
        question.textContent = 'To play again, choose the lane past the first floor gate.';
        feedback.textContent = 'Both gates cleared. You switched to the ceiling and back to the floor.';
      }
    });
  }
})();
