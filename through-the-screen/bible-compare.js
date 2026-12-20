(()=>{"use strict";
const all=[...document.querySelectorAll("article[data-compare]")],input=document.querySelector("#cmp-find"),pins=document.querySelector("#cmp-pins"),output=document.querySelector("#cmp-count"),key="hla-bible-comparison-pins-v1";
function normal(x){return x.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
const needles=all.map(a=>normal([...a.querySelectorAll("h2,.distinction,.compare-columns")].map(el=>el.textContent).join(" ")));
const id=a=>a.dataset.deck+":"+a.id;
let saved;try{const x=JSON.parse(localStorage.getItem(key)||"[]");saved=new Set(Array.isArray(x)?x.filter(v=>typeof v==="string"):[])}catch{saved=new Set()}
function draw(a){let b=a.querySelector('[data-cmp="pin"]'),yes=saved.has(id(a));b.setAttribute("aria-pressed",String(yes));b.textContent=yes?"Saved · remove":"Save in this browser"}
function apply(){if(!input)return;const search=normal(input.value).split(" ").filter(t=>t&&!["vs","versus","and","between","difference","the","what","is"].includes(t));let n=0;all.forEach((a,i)=>{a.hidden=(pins.checked&&!saved.has(id(a)))||!search.every(s=>needles[i].includes(s));if(!a.hidden)n++});output.textContent=n+" of "+all.length+" comparisons"}
if(input){all.forEach(draw);input.addEventListener("input",apply);pins.addEventListener("change",apply);apply();addEventListener("hashchange",()=>{const a=all.find(x=>"#"+x.id===location.hash);if(a?.hidden){input.value="";pins.checked=false;apply();a.scrollIntoView()}})}
document.addEventListener("click",async e=>{
const b=e.target.closest("button[data-cmp]");if(!b)return;const a=b.closest("article"),st=a.querySelector(".status"),k=id(a);
if(b.dataset.cmp==="pin"){const remove=saved.has(k);if(remove)saved.delete(k);else saved.add(k);try{localStorage.setItem(key,JSON.stringify([...saved]));st.textContent=remove?"Removed from saved comparisons.":"Saved on this device."}catch{st.textContent=remove?"Removed in this tab.":"Saved in this tab only."}draw(a);apply();return}
const link=a.querySelector("h2 a"),title=link.textContent,summary=a.querySelector(".distinction span").textContent;
try{if(navigator.share){await navigator.share({title,text:summary,url:link.href});return}await navigator.clipboard.writeText(title+"\n"+summary+"\n"+link.href);st.textContent="Explanation and link copied."}catch(err){if(err.name!=="AbortError")st.textContent="Use the title to copy the link."}
});
if(/-CA$/i.test(navigator.language||'')){for(const el of document.querySelectorAll(".stores")){const us=el.querySelector("[data-us]"),ca=el.querySelector("[data-ca]");el.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}
 for(const a of document.querySelectorAll(".secondary-app")){let u=new URL(a.href);u.pathname=u.pathname.replace(/^\/us\//,"/ca/");a.href=u.href}}
})();