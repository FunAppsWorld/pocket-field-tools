(()=>{"use strict";
const q=s=>document.querySelector(s),cards=[...document.querySelectorAll("article[data-restart]")],input=q("#restart-find"),count=q("#restart-count");
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const keys=cards.map(a=>norm(a.textContent));
if(input){function filter(){let n=0;const words=norm(input.value).split(" ").filter(Boolean);cards.forEach((a,i)=>{a.hidden=!words.every(w=>keys[i].includes(w));if(!a.hidden)n++});count.textContent=n+" of "+cards.length+" restart cards"}input.addEventListener("input",filter);filter();addEventListener("hashchange",()=>{let a=cards.find(x=>"#"+x.id===location.hash);if(a?.hidden){input.value="";filter();a.scrollIntoView()}})}
if(/-CA$/i.test(navigator.language||''))for(const c of document.querySelectorAll(".stores")){const us=c.querySelector("[data-us]"),ca=c.querySelector("[data-ca]");c.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}
const dlg=q("#restart-plan");if(!dlg)return;
const date=q("#restart-date"),status=q("#restart-status");let active;
const pad=n=>String(n).padStart(2,"0"),local=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
function dateRange(s){if(!/^20\d\d-\d\d-\d\d$/.test(s))throw Error("Choose a valid date.");const dt=new Date(s+"T00:00:00Z");if(!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==s)throw Error("Choose a valid date.");if(s<local(new Date()))throw Error("Choose today or a future day.");dt.setUTCDate(dt.getUTCDate()+1);return [s.replaceAll("-",""),dt.toISOString().slice(0,10).replaceAll("-","")]}
const esc=s=>s.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
function fold(s){const e=new TextEncoder();let line="",size=0,out="";for(const ch of s){const n=e.encode(ch).length;if(size+n>73){out+=line+"\r\n";line=" ";size=1}line+=ch;size+=n}return out+line}
function read(a){const link=a.querySelector("h2 a");return {title:link.textContent,url:link.href,ref:a.dataset.passage,cue:a.querySelector(".cue").textContent,next:a.querySelector(".next span").textContent}}
function calendar(a){const r=read(a),[start,end]=dateRange(date.value),uid=location.pathname.replace(/[^a-z0-9]/gi,"-")+"-"+a.id+"-"+start+"@honestlittleapps",stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");
const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Honest Little Apps//Bible Restart//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+start,"DTEND;VALUE=DATE:"+end,"SUMMARY:"+esc("Bible reading: "+r.ref),"DESCRIPTION:"+esc(r.cue+"\n"+r.next+"\n"+r.url),"URL:"+r.url,"TRANSP:TRANSPARENT","END:VEVENT","END:VCALENDAR"];
return lines.map(fold).join("\r\n")+"\r\n"}
async function copy(s,out,yes){try{await navigator.clipboard.writeText(s);out.textContent=yes}catch{out.textContent="Copy wasn’t available in this browser. Use the link on the card title."}}
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.card){const a=b.closest("article"),r=read(a);
if(b.dataset.card==="share"){const o=a.querySelector(".status");try{if(navigator.share){await navigator.share({title:r.title,text:r.cue,url:r.url});return}}catch(err){if(err.name==="AbortError")return}await copy(r.title+"\n"+r.cue+"\n"+r.url,o,"Restart cue and link copied.");return}
active=a;const t=new Date();date.min=local(t);t.setDate(t.getDate()+1);date.value=local(t);q("#restart-title").textContent=r.title;q("#restart-note").textContent="Read "+r.ref+". "+r.next;status.textContent="";dlg.showModal();date.focus();return}
if(!active||!b.dataset.plan)return;if(b.dataset.plan==="close"){dlg.close();return}if(b.dataset.plan==="copy"){const r=read(active);await copy("Read "+r.ref+". "+r.cue+"\n"+r.url,status,"Cue copied. No message was sent.");return}
try{const detail=calendar(active),blob=new Blob([detail],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),x=document.createElement("a");x.href=url;x.download="bible-reading-restart.ics";document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);status.textContent="Calendar file ready. Open it to add the one-day reminder."}catch(err){status.textContent=err.message}
});
})();