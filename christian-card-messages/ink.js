(()=>{
const q=id=>document.getElementById(id);
if(q("pick")){
const f=()=>{let n=0;for(let t of document.querySelectorAll("[data-topic]")){t.hidden=!(q("pick").value==="All"||t.dataset.topic===q("pick").value);if(!t.hidden)n++}q("count").textContent=n+" occasions"};
q("pick").onchange=f;f();return}
if(!q("draft"))return;
const draft=q("draft"),sig=q("sig"),save=q("download"),img=q("preview"),out=q("feedback"),tabs=Array.from(document.querySelectorAll("[data-style]")),versions=Array.from(document.querySelectorAll("[data-note]"),n=>n.textContent);
let now=1,last="";
const content=()=>[draft.value.trim(),sig.value.trim()].filter(Boolean).join("\n\n");
function update(){versions[now]=draft.value;q("length").textContent=(360-draft.value.length)+" characters left";out.textContent="";img.hidden=save.hidden=true;if(last){URL.revokeObjectURL(last);last=""}}
tabs.forEach((t,i)=>t.onclick=()=>{versions[now]=draft.value;now=i;draft.value=versions[i];tabs.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));update()});
const extra=q("extra"),i=Number(extra.dataset.which),field=q("answer"),status=q("extraStatus"),eBtn=q("makeExtra"),parts=q("parts").textContent.split(" / ");
function say(t){status.textContent=t}
function asDate(t){return [t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}
function getDates(dates){
let stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
let lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Honest Little Apps//Letters//EN"];
dates.forEach(([day,title,annual],n)=>{let end=new Date(day);end.setDate(end.getDate()+1);lines.push("BEGIN:VEVENT","UID:ink-"+i+"-"+asDate(day)+"-"+n+"@funappsworld.github.io","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+asDate(day),"DTEND;VALUE=DATE:"+asDate(end),"SUMMARY:"+title);if(annual)lines.push("RRULE:FREQ=YEARLY");lines.push("END:VEVENT")});
let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([lines.concat("END:VCALENDAR","").join("\r\n")],{type:"text/calendar"}));a.download="dates-to-keep.ics";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);say("Open the calendar file to add "+dates.map(t=>t[0].toLocaleDateString()).join(" and ")+".")}
let step=0;
if(location.search==="?from=pin"||location.search==="?from=friend"){for(let el of document.querySelectorAll("[data-store]"))el.href=el.href.replace("fgInkWeb",location.search==="?from=pin"?"fgInkPin":"fgInkPass")}
if(i===13){field.oninput=()=>{let words=field.value.trim().split(/\s+/).filter(Boolean).length;say(words>40?"Trim "+(words-40)+" words.":(40-words)+" words left.")};field.oninput()}
if(i===8||i===4||i===16)q("parts").textContent=parts.join("\n");
eBtn.onclick=async()=>{
if(i===0||i===10){if(!field.value||!field.checkValidity()){say("Choose a date first.");return}let d=new Date(field.value+"T12:00:00");if(i===10)d.setDate(d.getDate()+9);
getDates([[d,i===0?"Remember your baptism promise":"Ask about the first ten days at work",i===0]]);return}
if(i===17){let y=new Date().getFullYear();if(new Date()>new Date(y,0,1,23,59,59))y++;getDates([[new Date(y,0,1,12),"Read one passage and share a question"],[new Date(y,0,8,12),"Ask what stayed with your friend"]]);return}
if(i===5){let count=60;eBtn.disabled=true;say("60 seconds");let timer=setInterval(()=>{say(--count+" seconds");if(count===0){clearInterval(timer);eBtn.disabled=false;say("Read the letter once. Then give him a moment alone with it.")}},1000);return}
if(i===11||i===14){say(parts[i===11?(step++%parts.length):Math.floor(Math.random()*parts.length)]);if(i===11){eBtn.textContent=step%parts.length===0?"Start over":"Next question";if(step%parts.length===0)say(status.textContent+" Keep your next takeaway in Sermon Notes.")}return}
if(i===7||i===15||i===13||i===1){let result=i===7?"Could I "+field.value.toLowerCase()+" this week? Tell me a day that suits you. It’s fine to pass.":i===15?["Would you like coffee after church?","Could we go for a walk on Saturday?","Shall we sit together next Sunday?"][field.selectedIndex]+" No pressure at all.":i===1?q("parts").textContent:field.value.trim();
if(!result||(i===13&&result.split(/\s+/).length>40)){say("Use 1 to 40 words.");return}try{await navigator.clipboard.writeText(result);say("Copied. "+result)}catch{say(result)}return}
window.print()
};
draft.oninput=sig.oninput=update;update();
q("copy").onclick=async()=>{if(!draft.value.trim()){out.textContent="Write your message first.";return}try{await navigator.clipboard.writeText(content());out.textContent="Copied with your sign-off. Ready to paste."}catch{draft.focus();draft.select();out.textContent="Use Copy on the selected message. Add your sign-off separately."}};
function lines(ctx,s,W){let a=[];for(let part of s.split("\n")){let line="";for(let word of part.split(/\s+/)){if(ctx.measureText((line+word).trim()).width>W&&line){a.push(line.trim());line=""}for(let ch of word){if(ctx.measureText(line+ch).width>W){a.push(line);line=""}line+=ch}line+=" "}a.push(line.trim())}return a}
q("card").onclick=()=>{if(!draft.value.trim()){out.textContent="Add a few words first.";return}let c=document.createElement("canvas");c.width=1200;c.height=1500;let x=c.getContext("2d");x.fillStyle="#f7edd9";x.fillRect(0,0,1200,1500);x.strokeStyle="#a17242";for(let m of [46,58]){x.lineWidth=m===46?3:1;x.strokeRect(m,m,1200-2*m,1500-2*m)}x.lineWidth=5;x.beginPath();x.moveTo(600,123);x.lineTo(600,218);x.moveTo(566,155);x.lineTo(634,155);x.stroke();let n=75,a;let s=content().replace(/\n{3,}/g,"\n\n");do{x.font="italic "+n+"px Georgia,serif";a=lines(x,s,937);if(a.length*n*1.31<1060)break;n-=1}while(n>22);if(n<=22){out.textContent="Remove a few line breaks so the note fits.";return}x.fillStyle="#1b2a2b";x.textAlign="center";x.textBaseline="middle";a.forEach((v,i)=>x.fillText(v,600,787+(i-(a.length-1)/2)*1.31*n));x.fillStyle="#a17242";x.fillRect(538,1380,124,3);c.toBlob(blob=>{if(!blob)return; if(last)URL.revokeObjectURL(last);last=URL.createObjectURL(blob);img.src=save.href=last;save.download="a-note-for-you.png";img.hidden=save.hidden=false;out.textContent="Your card is ready. On a phone you can also press and hold the image."},"image/png")};
q("later").onclick=()=>{let d=new Date();d.setDate(d.getDate()+7);let fmt=t=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("");let a=fmt(d);d.setDate(d.getDate()+1);let t=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");let data=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Honest Little Apps//Words to Keep//EN","BEGIN:VEVENT","UID:"+t+"-ink@funappsworld.github.io","DTSTAMP:"+t,"DTSTART;VALUE=DATE:"+a,"DTEND;VALUE=DATE:"+fmt(d),"SUMMARY:Follow up on the note you wrote last week","DESCRIPTION:Make time for one call or a small act of care.","END:VEVENT","END:VCALENDAR",""].join("\r\n");let el=document.createElement("a");el.href=URL.createObjectURL(new Blob([data],{type:"text/calendar"}));el.download="follow-up.ics";el.click();setTimeout(()=>URL.revokeObjectURL(el.href),60000);q("reminded").textContent="Open the calendar file to add the reminder. It includes no personal details."}
})();