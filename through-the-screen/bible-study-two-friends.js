(()=>{"use strict";
const q=document.querySelector("#talk-query"), status=document.querySelector("#talk-count"), pick=document.querySelector("#talk-pick"), cards=[...document.querySelectorAll("[data-talk-card]")];
let results=cards;
const norm=s=>s.toLowerCase().replace(/[–—]/g,"-").normalize("NFKD").replace(/[\u0300-\u036f]/g,"");
if(q&&status&&pick){
q.disabled=false;pick.hidden=false;
q.addEventListener("input",()=>{const words=norm(q.value).trim().split(/\s+/).filter(Boolean);results=cards.filter(c=>{const hit=words.every(w=>norm(c.querySelector(".talk-content").textContent).includes(w));c.hidden=!hit;return hit;});status.textContent=results.length+" of "+cards.length+" guides";pick.disabled=!results.length;});
pick.addEventListener("click",()=>{if(!results.length)return;const pool=results.filter(c=>"#"+c.id!==location.hash);const next=(pool.length?pool:results)[Math.floor(Math.random()*(pool.length||results.length))];location.hash=next.id;next.focus({preventScroll:true});next.scrollIntoView({block:"start"});});
}
document.querySelectorAll("[data-talk-invite-button]").forEach(btn=>{btn.hidden=false;btn.addEventListener("click",()=>{const shell=btn.closest("[data-talk-card]"), panel=shell.querySelector(".talk-invite"), ta=panel.querySelector("textarea"), link=shell.querySelector("[data-talk-link]").href.split("?")[0], title=shell.querySelector("h2").textContent.trim(), ref=shell.querySelector("[data-talk-ref]").textContent.replace(/\s*↗$/,"");ta.value="Want to try a 12-minute Bible study together this week? "+title+" ("+ref+"). No prep or app needed. "+link;panel.hidden=false;btn.setAttribute("aria-expanded","true");ta.focus();ta.select();});});
document.querySelectorAll("[data-talk-copy]").forEach(b=>b.addEventListener("click",async()=>{const panel=b.closest(".talk-invite"),ta=panel.querySelector("textarea"),status=panel.querySelector("[role=status]");try{await navigator.clipboard.writeText(ta.value);status.textContent="Invitation copied. Nothing was sent.";}catch(_){ta.focus();ta.select();status.textContent="Invitation selected. Use Copy on your device.";}}));
})();