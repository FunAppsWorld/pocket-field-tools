(()=>{"use strict";
const states=new WeakMap(),articleSel="article[data-order]",all=[...document.querySelectorAll(articleSel)],input=document.querySelector("#order-find"),result=document.querySelector("#order-count");
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const search=all.map(a=>norm([...a.querySelectorAll("h2,.ref,.event-label")].map(b=>b.textContent).join(" ")));
function filter(){let n=0;const words=norm(input.value).split(" ").filter(Boolean);all.forEach((a,i)=>{a.hidden=!words.every(w=>search[i].includes(w));if(!a.hidden)n++});result.textContent=n+" of "+all.length+" scenes"}
if(input){input.addEventListener("input",filter);filter();addEventListener("hashchange",()=>{const a=all.find(t=>"#"+t.id===location.hash);if(a?.hidden){input.value="";filter();a.scrollIntoView()}})}
function region(scope){if(/-CA$/i.test(navigator.language||''))for(const c of scope.querySelectorAll(".stores")){const us=c.querySelector("[data-us]"),ca=c.querySelector("[data-ca]");c.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}}
region(document);
let dayFeature=document.querySelector("[data-day-list]");
if(dayFeature){
const via=new URLSearchParams(location.search).getAll("via"),goArcade=window.top===window.self&&via.length===1&&via[0]==="goarcade";
function tagStore(scope,selector,campaign){for(const el of scope.querySelectorAll(selector)){const u=new URL(el.href);if(u.origin==="https://apps.apple.com"&&u.pathname.endsWith("/id6794772046")){u.searchParams.set("ct",campaign);el.href=u.href}}}
if(goArcade){
 tagStore(document,".preview .stores a, #christmas-round a[href*='id6794772046']","fgGoArcadeOrder");
 for(const a of document.querySelectorAll(".preview a[href*='#day-one-preview'], #christmas-round a[href*='#day-one-preview']"))a.href="forged-first-ten-minutes.html?entry=goarcade-bible-order#try-one-minute";
}
const pool=JSON.parse(dayFeature.dataset.dayList),stamp=Math.floor(Date.now()/86400000),r=pool[(stamp*73)%pool.length];
const start=document.querySelector("#daily-start");start.href=r.url;document.querySelector("#daily-title").textContent=r.title;document.querySelector("#daily-reference").textContent=r.ref;
const board=document.querySelector("#daily-board");if(board){
const target=new URL(r.url);
if(target.origin===location.origin)fetch(target.pathname).then(resp=>{if(!resp.ok)throw Error("Daily puzzle unavailable");return resp.text()}).then(markup=>{
 const source=new DOMParser().parseFromString(markup,"text/html").getElementById(r.id);if(!source)throw Error("No puzzle today");
 tagStore(source,".stores a",goArcade?"fgGoArcadeOrder":"fgOrderDaily");
 const node=document.importNode(source,true);board.append(node);region(board);start.textContent="Jump to today’s events";start.href="#"+r.id;
 }).catch(()=>{});
}
document.querySelector("#daily-share").addEventListener("click",()=>share("Today’s Bible story order puzzle: "+r.title,r.url,document.querySelector("#daily-status")));
}
async function share(title,url,status){try{if(navigator.share){await navigator.share({title,text:"Three events. Can you put them in order?",url});return}await navigator.clipboard.writeText(title+"\n"+url);status.textContent="Puzzle link copied. No spoilers."}catch(err){if(err.name!=="AbortError")status.textContent="Copy the link on the puzzle title."}}
function draw(a,s){for(const b of a.querySelectorAll("button[data-event]")){const pos=s.picked.indexOf(b.dataset.event);b.setAttribute("aria-pressed",String(pos!==-1));b.disabled=s.solved;b.querySelector(".rank").textContent=pos<0?"":String(pos+1);const label=b.querySelector(".event-label").textContent;b.setAttribute("aria-label",(pos<0?"":(pos+1)+". ")+label)}a.querySelector("[data-action=check]").disabled=s.solved||s.picked.length<3;a.querySelector("[data-action=reset]").disabled=s.picked.length===0}
document.addEventListener("click",e=>{
const b=e.target.closest("button[data-event],button[data-action]");if(!b)return;const a=b.closest(articleSel),status=a.querySelector(".status");
let s=states.get(a);if(!s){s={picked:[],solved:false};states.set(a,s)}
if(b.hasAttribute("data-event")){const n=b.dataset.event,i=s.picked.indexOf(n);if(i>=0)s.picked.splice(i,1);else if(s.picked.length<3)s.picked.push(n);status.textContent=s.picked.length+" of 3 placed.";draw(a,s);return}
const action=b.dataset.action;
if(action==="check"){if(s.picked.length!==3)return;s.solved=s.picked.join("")==="012";status.textContent=s.solved?"Correct. The passage and explanation are below.":"Not quite. Change the order and try again.";if(s.solved)a.querySelector(".solution").open=true;draw(a,s);return}
if(action==="reset"){s.picked=[];s.solved=false;status.textContent="Order cleared.";draw(a,s);return}
if(action==="share"){const h=a.querySelector("h2 a");share((s.solved?"I put this Bible story in order: ":"What happened first? ")+h.textContent,h.href,status)}
});
})();