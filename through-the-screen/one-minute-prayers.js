(()=>{"use strict";
const articles=[...document.querySelectorAll("article[data-prayer]")], input=document.querySelector("#prayer-find"), result=document.querySelector("#prayer-count");
const normalize=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim(),texts=articles.map(a=>normalize([...a.querySelectorAll("h2,.context,.prayer,.cue,.verse")].map(el=>el.textContent).join(" ")));
function find(){let n=0;const tokens=normalize(input.value).split(" ").filter(Boolean);articles.forEach((a,i)=>{a.hidden=!tokens.every(t=>texts[i].includes(t));if(!a.hidden)n++});result.textContent=n+" of "+articles.length+" prayers"}
if(input){input.addEventListener("input",find);find();addEventListener("hashchange",()=>{const a=articles.find(a=>"#"+a.id===location.hash);if(a?.hidden){input.value="";find();a.scrollIntoView()}})}
if(/-CA$/i.test(navigator.language||''))for(const x of document.querySelectorAll(".stores")){const us=x.querySelector("[data-us]"),ca=x.querySelector("[data-ca]");x.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}
const dlg=document.querySelector("#quiet-room");if(!dlg)return;
const q=x=>dlg.querySelector(x),clock=q("#quiet-clock"),status=q("#quiet-status"),done=q("#quiet-finish"),toggle=q('[data-quiet="toggle"]');
let interval=0,end=0,remaining=60000,started=false;
const total=()=>Number(q("input[name=duration]:checked").value)*1000;
function clear(){if(interval)clearInterval(interval);interval=0;end=0}
function display(){const n=Math.ceil(remaining/1000);clock.textContent=Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
function tick(){
 if(!end)return;remaining=Math.max(0,end-Date.now());display();
 if(remaining===0){clear();done.hidden=false;toggle.textContent="Start another pause";status.textContent="Quiet pause finished. You can stay here as long as you want."}
}
function reset(msg){clear();remaining=total();started=false;done.hidden=true;toggle.textContent="Start quiet pause";status.textContent=msg||"The timer doesn’t play a sound.";display()}
function startPause(){if(remaining===0){remaining=total();started=false}clear();done.hidden=true;end=Date.now()+remaining;interval=setInterval(tick,200);toggle.textContent="Pause";status.textContent=started?"Quiet pause resumed.":"Quiet pause started.";started=true;display()}
dlg.addEventListener("change",e=>{if(e.target.matches("input[name=duration]"))reset("New duration selected. Start when you’re ready.")});
dlg.addEventListener("close",()=>reset());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});
document.addEventListener("click",async e=>{
const b=e.target.closest("button");if(!b)return;
if(b.dataset.quiet){if(b.dataset.quiet==="close"){dlg.close();return}
 if(b.dataset.quiet==="reset"){reset("Timer reset.");return}
 if(b.dataset.quiet==="toggle"){if(!end){startPause();return}tick();if(end){clear();status.textContent="Paused.";toggle.textContent="Resume"}return}
}
if(!b.dataset.card)return;const a=b.closest("article"),link=a.querySelector("h2 a"),t=link.textContent,u=link.href,prayer=a.querySelector(".prayer").textContent,st=a.querySelector(".status");
if(b.dataset.card==="quiet"){q("#quiet-title").textContent=t;q("#quiet-text").textContent=prayer;q("#quiet-cue").textContent=a.querySelector(".cue").textContent;reset();dlg.showModal();q("#quiet-title").focus();return}
try{if(navigator.share){await navigator.share({title:t,text:prayer,url:u});return}await navigator.clipboard.writeText(t+"\n"+prayer+"\n"+u);st.textContent="Prayer and link copied."}catch(er){if(er.name!=="AbortError")st.textContent="Use the prayer heading to copy its link."}
});
})();