(()=>{"use strict";
const cards=[...document.querySelectorAll("article[data-worksheet]")],q=document.querySelector("#seek"),m=document.querySelector("#match");
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const index=cards.map(a=>norm([a.dataset.ref,...[...a.querySelectorAll("h2,.eyebrow,.prompt,.action")].map(b=>b.textContent)].join(" ")));
if(q){const scan=()=>{let passed=0;const words=norm(q.value).split(" ").filter(Boolean);cards.forEach((a,i)=>{a.hidden=!words.every(x=>index[i].includes(x));if(!a.hidden)passed++});m.textContent=passed+" of "+cards.length+" worksheets"};q.addEventListener("input",scan);scan();
addEventListener("hashchange",()=>{let a=cards.find(a=>"#"+a.id===location.hash);if(a?.hidden){q.value="";scan();a.scrollIntoView()}})}
if(/-CA$/i.test(navigator.language||''))for(const el of document.querySelectorAll('.stores')){let us=el.querySelector('[data-us]'),ca=el.querySelector('[data-ca]');el.prepend(ca);ca.classList.add('cta');us.classList.remove('cta')}
const dialog=document.querySelector("#worksheet");if(!dialog)return;
const fields=[...dialog.querySelectorAll("[data-field]")],s=dialog.querySelector("#sheet-status"), drafts=new Map();let current;
const form=dialog.querySelector('form');form.addEventListener('submit',e=>e.preventDefault());
const label=a=>a.querySelector("h2").textContent;
const values=()=>fields.map(x=>x.value);
const key=a=>"hla-sermon-sheet-v1:"+a.dataset.collection+":"+a.id;
const status=v=>s.textContent=v;
dialog.addEventListener("close",()=>{if(current)drafts.set(key(current),values());current=null});
document.addEventListener("click",async e=>{
const b=e.target.closest("button");if(!b)return;
if(b.dataset.card){
 const a=b.closest("article"),shareLink=a.querySelector(".eyebrow a").href;
 if(b.dataset.card==="share"){const out=a.querySelector(".status");try{if(navigator.share){await navigator.share({title:label(a),text:"A blank follow-through prompt for "+a.dataset.ref,url:shareLink});return}await navigator.clipboard.writeText(label(a)+" · "+a.dataset.ref+"\n"+shareLink);out.textContent="Blank prompt link copied; no notes included."}catch(err){if(err.name!=="AbortError")out.textContent="Copy the passage link to share the blank prompt."}return}
 current=a;let data=drafts.get(key(a));if(!data){try{const raw=JSON.parse(localStorage.getItem(key(a))||"null");if(Array.isArray(raw)&&raw.length===fields.length&&raw.every(x=>typeof x==="string"))data=raw}catch{}}
 fields.forEach((f,i)=>f.value=data?.[i]??"");
 dialog.querySelector("#sheet-title").textContent=label(a);
 dialog.querySelector("#sheet-ref").textContent=a.dataset.ref;
 dialog.querySelector("#sheet-prompt").textContent=a.querySelector(".prompt span").textContent;
 dialog.querySelector("#sheet-idea").textContent="One possible next step: "+a.querySelector(".action span").textContent;
 status("");dialog.showModal();fields[0].focus();return;
}
if(!current)return;if(b.hasAttribute("data-close")){dialog.close();return}
const k=key(current),vals=values();
if(b.dataset.sheet==="save"){if(!vals.some(v=>v.trim())){status("Add a note before saving.");return}try{localStorage.setItem(k,JSON.stringify(vals));status("Saved on this device only.")}catch{status("Browser storage is unavailable. Copy or download instead.")}return}
if(b.dataset.sheet==="clear"){try{localStorage.removeItem(k);status("Saved copy erased. The open draft is still here.")}catch{status("This browser did not allow that change.")}return}
if(!b.dataset.sheet)return;
if(!vals.some(v=>v.trim())){status("Add a note first.");return}
const text=[label(current),current.dataset.ref,"","What I heard",vals[0],"","What the passage says",vals[1],"","What I’ll do and when",vals[2]].join("\n");
if(b.dataset.sheet==="copy"){try{await navigator.clipboard.writeText(text);status("Your private notes were copied to this device.")}catch{status("Copy wasn’t available. Try the text download.")}return}
if(b.dataset.sheet==="download"){const blob=new Blob([text],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=current.id+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);status("Your text file is ready.")}
});
})()