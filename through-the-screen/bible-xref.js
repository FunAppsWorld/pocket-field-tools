(()=>{"use strict";
const cards=[...document.querySelectorAll("article[data-xref]")],input=document.querySelector("#xref-find"),count=document.querySelector("#xref-count");
const normalize=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const source=cards.map(x=>normalize([...x.querySelectorAll("h2,.connection,.passages,.prompt")].map(e=>e.textContent).join(" ")));
function filter(){let n=0;const terms=normalize(input.value).split(" ").filter(Boolean);cards.forEach((a,i)=>{a.hidden=!terms.every(w=>source[i].includes(w));if(!a.hidden)n++});count.textContent=n+" of "+cards.length+" reading pairs"}
if(input){input.addEventListener("input",filter);filter();addEventListener("hashchange",()=>{const a=cards.find(a=>"#"+a.id===location.hash);if(a?.hidden){input.value="";filter();a.scrollIntoView()}})}
if(/-CA$/i.test(navigator.language||''))for(const x of document.querySelectorAll(".stores")){const a=x.querySelector("[data-us]"),b=x.querySelector("[data-ca]");x.prepend(b);b.classList.add("cta");a.classList.remove("cta")}
function check(a){const yes=[...a.querySelectorAll("[data-read]")].every(x=>x.checked);a.querySelector(".read-done").hidden=!yes}
document.addEventListener("change",e=>{if(e.target.matches("input[data-read]"))check(e.target.closest("article"))});addEventListener("pageshow",()=>cards.forEach(check));
document.addEventListener("click",async e=>{const b=e.target.closest("button[data-share]");if(!b)return;const a=b.closest("article"),h=a.querySelector("h2 a"),title=h.textContent,url=h.href,st=a.querySelector(".status");
 const refs=[...a.querySelectorAll(".passages h3")].map(x=>x.textContent.replace(/^(Read first|Then read):\s*/,"")).join(" and ");
 const text="Read "+refs+" side by side.";
 try{if(navigator.share){await navigator.share({title,text,url});return}await navigator.clipboard.writeText(title+"\n"+text+"\n"+url);st.textContent="Reading pair copied."}catch(err){if(err.name!=="AbortError")st.textContent="Use the title link to share the reading pair."}
});
})();