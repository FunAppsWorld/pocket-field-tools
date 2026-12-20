(()=>{"use strict";
 const cards=[...document.querySelectorAll("article[data-insert]")],input=document.querySelector("#bulletin-find"),out=document.querySelector("#bulletin-count");
 const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim(),texts=cards.map(x=>norm(x.querySelector(".insert-copy").textContent+" "+x.querySelector(".screen .muted").textContent));
 function apply(){const t=norm(input.value).split(" ").filter(Boolean);let n=0;cards.forEach((a,i)=>{a.hidden=!t.every(w=>texts[i].includes(w));if(!a.hidden)n++});out.textContent=n+" of "+cards.length+" inserts"}
 if(input){input.addEventListener("input",apply);apply();addEventListener("hashchange",()=>{const a=cards.find(a=>"#"+a.id===location.hash);if(a?.hidden){input.value="";apply();a.scrollIntoView()}})}
 let printable;
 function clear(){printable?.classList.remove("print-current");printable=null;document.body.classList.remove("print-one","print-include-app")}
 addEventListener("afterprint",clear);
 document.addEventListener("click",async ev=>{
 const b=ev.target.closest("button[data-act]");if(!b)return;
 const a=b.closest("article"),act=b.dataset.act,st=a.querySelector(".status"),title=a.querySelector("h2 a"),t=title.textContent,u=title.href;
 if(act==="print"||act==="qr"){clear();printable=a;a.classList.add("print-current");document.body.classList.add("print-one");if(act==="qr")document.body.classList.add("print-include-app");print();return}
 try{if(act==="share"){if(navigator.share){await navigator.share({title:t,text:"Free church bulletin devotional",url:u});return}await navigator.clipboard.writeText(t+"\n"+u);st.textContent="Insert link copied.";return}
 const plain=t+"\nRead: "+a.querySelector(".insert-passage a").textContent+"\n\n"+a.querySelector(".insert-text").textContent+"\n\nOne thing to try: "+a.querySelector(".insert-step span").textContent+"\n\nOriginal devotional insert · Honest Little Apps";
 await navigator.clipboard.writeText(plain);st.textContent="Insert text copied without the app link or QR.";
 }catch(e){if(e.name!=="AbortError")st.textContent="Select the insert text to copy it manually."}
 });
 if(/-CA$/i.test(navigator.language||''))for(const x of document.querySelectorAll(".stores")){const a=x.querySelector("[data-us]"),b=x.querySelector("[data-ca]");x.prepend(b);b.classList.add("cta");a.classList.remove("cta")}
})();