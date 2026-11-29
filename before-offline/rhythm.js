(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const beats=[...document.querySelectorAll("[data-beat]")],lamps=[...document.querySelectorAll(".lamp")];
 const patterns=["10011010","10100101","11001010","10010110","10110010","01011001","11010010","10101100","01101010","10001101","10100110","01100101","11001001","10010101","01001101","10110100"];
 const ord=["1","1 and","2","2 and","3","3 and","4","4 and"];
 const param=new URLSearchParams(location.search).get("bar");
 let round=param&&/^[0-9]+$/.test(param)&&Number(param)<patterns.length?Number(param):Math.floor(Math.random()*patterns.length);
 let answer=Array(8).fill(false), timers=[],ctx=null,playing=false;
 function resetLights(){lamps.forEach(l=>l.classList.remove("on"));}
 function stop(){timers.forEach(clearTimeout);timers=[];if(ctx){ctx.close().catch(()=>{});ctx=null;}playing=false;resetLights();$("play-pattern").disabled=false;$("stop").disabled=true;}
 function draw(){beats.forEach((b,i)=>{b.setAttribute("aria-pressed",String(answer[i]));b.classList.toggle("on",answer[i]);b.querySelector("span").textContent=answer[i]?"Hit":"Rest";});}
 function setRound(n){stop();round=n;answer=Array(8).fill(false);draw();$("status").textContent="Ready. Two count-in beats come before the pattern.";$("feedback").textContent="";$("copied").textContent="";$("sharevalue").hidden=true;}
 function at(ms,fn){timers.push(setTimeout(fn,ms));}
 function tone(t,hz,length=0.085){const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(hz,t);gain.gain.setValueAtTime(.002,t);gain.gain.exponentialRampToValueAtTime(.23,t+.009);gain.gain.exponentialRampToValueAtTime(.001,t+length);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+length+.01);}
 async function play(own){
   stop();playing=true;$("play-pattern").disabled=true;$("stop").disabled=false;
   const mode=$("mode").value, step=30000/Number($("tempo").value), plan=(own?answer:patterns[round].split("").map(c=>c==="1"));
   let audioStart=0;
   if(mode!=="visual"){
     try{const Ac=window.AudioContext||window.webkitAudioContext;if(!Ac)throw Error();ctx=new Ac();const current=ctx;await current.resume();if(!playing||ctx!==current)return;audioStart=current.currentTime+.07;
       tone(audioStart,260,.08);tone(audioStart+step*2/1000,260,.08);plan.forEach((hit,i)=>{if(hit)tone(audioStart+(4+i)*step/1000,640,.10);});
     }catch{stop();$("status").textContent="Audio is unavailable here. Select visual pulse to play the round.";return;}
   }
   $("status").textContent="Count in · one, two";
   if(mode!=="sound"){[0,2].forEach(offset=>{at(70+offset*step,()=>{lamps.forEach(l=>l.classList.add("on"));});at(70+offset*step+step*.45,resetLights);});}
   at(70+4*step,()=>{$("status").textContent=own?"Playing your bar.":"Playing the mystery bar.";});
   plan.forEach((hit,i)=>{if(mode!=="sound"&&hit){at(70+(4+i)*step,()=>lamps[i].classList.add("on"));at(70+(4+i)*step+step*.55,()=>lamps[i].classList.remove("on"));}});
   at(100+12*step,()=>{stop();$("status").textContent="Playback finished. Mark the positions where you heard or saw a hit.";});
 }
 beats.forEach((b,i)=>b.addEventListener("click",()=>{answer[i]=!answer[i];draw();$("feedback").textContent="";}));
 $("play-pattern").onclick=()=>play(false);$("play-own").onclick=()=>play(true);$("stop").onclick=()=>{stop();$("status").textContent="Stopped.";};
 $("check").onclick=()=>{
  const missing=[],extra=[];patterns[round].split("").forEach((val,i)=>{if(val==="1"&&!answer[i])missing.push(ord[i]);if(val==="0"&&answer[i])extra.push(ord[i]);});
  $("feedback").textContent=missing.length+extra.length===0?"Exact match. You caught every hit and rest.":[missing.length?"Missing hits at "+missing.join(", ")+".":"",extra.length?"Extra hits at "+extra.join(", ")+".":""].filter(Boolean).join(" ");
 };
 $("next").onclick=()=>setRound((round+1)%patterns.length);
 $("share").onclick=async()=>{const u=new URL(document.querySelector('[rel="canonical"]').href);u.searchParams.set("bar",round);u.searchParams.set("via","challenge");
  try{await navigator.clipboard.writeText(u.href);$("copied").textContent="Challenge link copied.";}catch{$("sharevalue").value=u.href;$("sharevalue").hidden=false;$("sharevalue").select();}};
 const via=new URLSearchParams(location.search).get("via");
 if(via==="challenge"||via==="arcade")for(const link of document.querySelectorAll("[data-game-store]")){const url=new URL(link.href);url.searchParams.set("ct",via==="challenge"?"bp-rhythm-share":"bp-rhythm-arcade");link.href=url.href;}
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing){stop();$("status").textContent="Playback paused. Replay when ready.";}});setRound(round);
})();
