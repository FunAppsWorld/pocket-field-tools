"use strict";
(()=>{
const $=(q,p=document)=>p.querySelector(q),many=(q,p=document)=>Array.from(p.querySelectorAll(q));
const d=$("#model")?JSON.parse($("#model").textContent):null;
const param=new URLSearchParams(location.search),src=param.get("via"),code=param.get("club")||"",channels=["dispatch","finish","keyring","dawn","fork","review","captain","shelf","lamp","mic","thread","rest","clock","shift","voice","trail","stack","three"];
const valid=channels.includes(src)||["pin","friend","remind","album","outlet"].includes(src),alias=channels.includes(src)&&/^[a-z0-9]{1,8}$/.test(code)?code:"";
const campaign=valid?("fgV"+src+(alias?"-"+alias:"")):"fgVWeb";
function apple(token){return "https://apps.apple.com/app/id6794772046?pt=129123876&ct="+token+"&mt=8"}
many("a[data-apple]").forEach(a=>a.href=apple(campaign));
for(const a of many("a[data-go]"))if(valid){let u=new URL(a.href);u.searchParams.set("via",src);if(alias)u.searchParams.set("club",alias);a.href=u.href}
const copy=async(t,notice)=>{try{await navigator.clipboard.writeText(t);notice.textContent="Copied."}catch{notice.textContent="Select and copy the text below.";let el=document.createElement("textarea");el.readOnly=true;el.value=t;el.className="linkfield";notice.append(el);el.select()}};
const finder=$("#find");
if(finder)finder.oninput=()=>{const q=finder.value.trim().toLowerCase();let count=0;for(const tile of many("[data-filter]")){tile.hidden=!(tile.dataset.filter+" "+tile.textContent).toLowerCase().includes(q);if(!tile.hidden)count++}$("#count").textContent=count+" of 18 screens"};
const name=$("#club");
if(name){
 const refresh=()=>{
  let custom=name.value.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8);name.value=custom;
  for(const card of many("[data-card]")){
   let a=$(".target",card),url=new URL(a.href);if(custom)url.searchParams.set('club',custom);else url.searchParams.delete('club');a.href=url.href;
   let token="fgV"+url.searchParams.get("via")+(custom?"-"+custom:"");$(".token",card).textContent=token;$(".direct",card).href=apple(token);
   $(".linkfield",card).value=a.href;
   $(".copy",card).onclick=()=>copy($(".line",card).textContent+"\n"+a.href+"\nA free Lock Screen from FORGED. Day 1 in the separate iPhone and iPad app is free. Days 2–90 require Premium.",$(".notice",card));
  }
 };name.oninput=refresh;refresh()
}
if(!d)return;
const pic=$("#view"),save=$("#save"),initial=pic.src,open=$("#open"),status=$("#status"),tone=$("#tone"),kind=$("#kind"),height=$("#height");
const page=$('link[rel="canonical"]').href;
const setImage=(url)=>{pic.src=url;save.href=url;open.href=url};
function update(){
 const p=tone.value,ref=kind.value,o=Number(height.value);status.textContent="";
 if(p===d.palette&&ref==='verse'&&!o){setImage(initial);pic.alt=d.ref+" • "+d.line.replaceAll("/"," ");return}
 try{let canvas=verseScreen(document.createElement("canvas"),d,ref,p,o);setImage(canvas.toDataURL("image/jpeg",.93));pic.alt=d.ref+" · "+p+(ref==='verse'?" · "+d.line.replaceAll("/"," "):" · reference only")}
 catch{setImage(initial);status.textContent="This browser can save the original design. Custom rendering is unavailable here."}
}
for(const el of [tone,kind,height])el.onchange=update;
$("#clock").onchange=e=>$(".clock").hidden=!e.target.checked;
save.onclick=()=>{$("#after").hidden=false;status.textContent="If your phone opens the image, touch and hold it to save to Photos."};
$("#friend").onclick=()=>copy(d.hook+"\nChoose a free "+d.ref+" Lock Screen from FORGED.\n"+page+"?via=friend",status);
const cal=$("#cal");
const fold=s=>s.match(/.{1,59}/gu).join("\r\n ");
const value=s=>s.replaceAll(",","\\,").replaceAll(";","\\;");
cal.onclick=()=>{
 const now=new Date(),dt=x=>x.toISOString().replace(/[-:]/g,'').slice(0,15)+"Z",date=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("");
 let lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Honest Little Apps//FORGED Verse Screens//EN","CALSCALE:GREGORIAN"];
 for(const [i,prompt] of [d.act,d.b,d.c].entries()){
 let t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1+i),end=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);
 lines.push("BEGIN:VEVENT","UID:fgvs-"+d.num+"-"+date(t)+"-"+i+"@funappsworld.github.io","DTSTAMP:"+dt(now),"DTSTART;VALUE=DATE:"+date(t),"DTEND;VALUE=DATE:"+date(end),"TRANSP:TRANSPARENT","SUMMARY:"+value(d.plan+" · "+(i+1)+"/3"),"DESCRIPTION:"+value(d.ref+" · "+prompt)+"\\n"+page+"?via=remind#plan","URL:"+page+"?via=remind#plan","END:VEVENT")
 }
 lines.push("END:VCALENDAR");let file=lines.map(fold).join("\r\n")+"\r\n",blob=URL.createObjectURL(new Blob([file],{type:"text/calendar;charset=utf-8"}));
 let a=document.createElement("a");a.href=blob;a.download="FORGED-"+d.slug+".ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(blob),90000);$("#calstatus").textContent="Open the .ics file in a compatible calendar to add the three all-day entries. No alerts are set."
}
})();