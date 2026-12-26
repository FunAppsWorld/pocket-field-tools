(()=>{"use strict";
 const cards=[...document.querySelectorAll("article[data-listen]")], input=document.querySelector("#find-listening"), result=document.querySelector("#listen-count");
 const normalize=s=>s.normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu," ").toLowerCase().trim();
 const texts=cards.map(a=>normalize(a.dataset.reference+" "+[...a.querySelectorAll("h2,.setup,.cue,.action")].map(x=>x.textContent).join(" ")));
 function filter(){if(!input)return;const words=normalize(input.value).split(" ").filter(Boolean);let n=0;cards.forEach((a,i)=>{a.hidden=!words.every(w=>texts[i].includes(w));if(!a.hidden)n++});result.textContent=n+" of "+cards.length+" chapters"}
 if(input){input.addEventListener("input",filter);filter()}
 function hash(){const a=cards.find(x=>"#"+x.id===location.hash);if(a?.hidden&&input){input.value="";filter();a.scrollIntoView()}}
 addEventListener("hashchange",hash);hash();
 const key="hla-one-chapter-listened-v1";
 let done;try{done=new Set(JSON.parse(localStorage.getItem(key)||"[]"))}catch{done=new Set()}
 function draw(a){const yes=done.has(a.id);a.dataset.heard=String(yes);let b=a.querySelector('[data-do="done"]');b.setAttribute("aria-pressed",String(yes));b.textContent=yes?"Listened · undo":"Mark listened"}
 cards.forEach(draw);
 const picker=document.querySelector("#daily-listen");
 if(picker)picker.addEventListener("click",()=>{const paths=JSON.parse(picker.dataset.routes), day=Math.floor(Date.now()/86400000);if(paths.length)location.assign(paths[(day*73)%paths.length])});
 document.addEventListener("click",async e=>{const b=e.target.closest('button[data-do]');if(!b)return;const a=b.closest("article"),status=a.querySelector(".status"),label=a.dataset.reference+" audio Bible guide",url=a.querySelector(".eyebrow a").href;
 if(b.dataset.do==="done"){if(done.has(a.id))done.delete(a.id);else done.add(a.id);draw(a);try{localStorage.setItem(key,JSON.stringify([...done]));status.textContent=done.has(a.id)?"Saved in this browser.":"Checkmark removed."}catch{status.textContent="This browser couldn’t save the checkmark for next time."}return}
 try{if(navigator.share){await navigator.share({title:label,text:a.querySelector("h2").textContent,url});return}await navigator.clipboard.writeText(label+"\n"+url);status.textContent="Chapter link copied."}catch(e){if(e.name!=="AbortError")status.textContent="Use the chapter heading to copy the link."}
 });
 if(/-CA$/i.test(navigator.language||""))for(const n of document.querySelectorAll(".country-stores")){const us=n.querySelector('[data-region="us"]'),ca=n.querySelector('[data-region="ca"]');n.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}
})()