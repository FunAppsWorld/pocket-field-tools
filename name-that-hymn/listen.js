(()=>{
const q=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)];
function say(el,t){el.textContent=t}
const search=new URLSearchParams(location.search);
let channel=search.get("via");if(channel&&/^fgTune(0[1-9]|1[0-8]|Film|Play|Pin)$/.test(channel)){
for(let a of all("[data-app]"))a.href=a.href.replace("fgTuneWeb",channel)
for(let a of all("a[data-next]")){let u=new URL(a.href);u.searchParams.set("via",channel);a.href=u.href}}
let ctx=null,voices=[],clocks=[];
function stop(){for(let v of voices){try{v.stop()}catch{}}voices=[];clocks.forEach(clearTimeout);clocks=[];all(".lit").forEach(d=>d.classList.remove("lit"))}
addEventListener("pagehide",stop);
async function play(n,d,id,info,even=false){stop();let sound=true;
try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=="running")await ctx.resume()}catch{sound=false}
let dots=all("#"+id+" .dot");let at=.08;say(info,sound?"Listening…":"Follow the gold dots. Sound is unavailable here.");
n.forEach((m,i)=>{let len=even ? .47 : d[i]*.185;if(sound){let f=440*Math.pow(2,(m-69)/12),t=ctx.currentTime+at;
for(let [k,v] of [[1,.22],[2.002,.047],[4.01,.013]]){let osc=ctx.createOscillator(),vol=ctx.createGain();osc.frequency.value=f*k;vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(v,t+.012);vol.gain.exponentialRampToValueAtTime(.0001,t+.4+len);osc.connect(vol);vol.connect(ctx.destination);osc.start(t);osc.stop(t+len+.44);voices.push(osc)}}
clocks.push(setTimeout(()=>{dots.forEach(v=>v.classList.remove("lit"));if(dots[i])dots[i].classList.add("lit")},at*1000));at+=len});
clocks.push(setTimeout(()=>{dots.forEach(v=>v.classList.remove("lit"));say(info,n.length+" notes • "+(even?"equal timing":"study rhythm"))},at*1000+80))}
for(let b of all("[data-play]"))b.onclick=()=>{let p=JSON.parse(b.dataset.play);play(p[0],p[1],b.dataset.graph,q(b.dataset.msg),b.dataset.even==="1")};
for(let b of all("[data-stop]"))b.onclick=()=>{stop();say(q(b.dataset.stop),"Stopped.")};
for(let b of all("[data-copy]"))b.onclick=async()=>{let s=b.dataset.copy,old=b.textContent;try{await navigator.clipboard.writeText(s);b.textContent="Copied";setTimeout(()=>b.textContent=old,2100)}catch{window.prompt("Copy this text",s)}};
for(let b of all("[data-print]"))b.onclick=()=>window.print();
if(q("filter")){q("filter").onchange=()=>{let k=0;for(let v of all("[data-season]")){v.hidden=q("filter").value!=="All"&&q("filter").value!==v.dataset.season;if(!v.hidden)k++}say(q("total"),k+" listening rounds")};q("filter").onchange()}
if(q("round")){
let index=Number(q("round").dataset.index),sol=Number(q("choices").dataset.solution),tried=false;let state=[];
try{state=JSON.parse(localStorage.getItem("hla-tunes-v1")||"[]");if(!Array.isArray(state))state=[];state=[...new Set(state.filter(i=>Number.isInteger(i)&&i>=0&&i<18))]}catch{}
function report(){say(q("progress"),state.length+" of 18 rounds explored on this browser")}
function reveal(choice){if(tried)return;tried=true;
let buttons=all("[data-answer]");buttons.forEach((b,k)=>{b.disabled=true;if(k===sol)b.classList.add("right");if(k===choice&&k!==sol)b.classList.add("out")});
say(q("feedback"),(choice===sol?"You got it. ":choice<0?"Here’s the answer. ":"Listen for the difference. ")+buttons[sol].textContent);
q("reveal").hidden=false;q("skip").hidden=true;if(!state.includes(index))state.push(index);
try{localStorage.setItem("hla-tunes-v1",JSON.stringify(state))}catch{}report()}
all("[data-answer]").forEach((b,k)=>b.onclick=()=>reveal(k));q("skip").onclick=()=>reveal(-1);report();
q("again").onclick=()=>{stop();tried=false;q("reveal").hidden=true;q("skip").hidden=false;say(q("feedback"),"");all("[data-answer]").forEach(b=>{b.disabled=false;b.classList.remove("right","out")});q("first").focus()};
q("forget").onclick=()=>{state=[];try{localStorage.removeItem("hla-tunes-v1")}catch{}report()}
}
})();
