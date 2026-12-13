"use strict";
const minutes=document.querySelector("#minutes"), items=[...document.querySelectorAll(".agenda li")], manual=document.querySelector("#manual"),statusLine=document.querySelector("#copied");
const invite=document.getElementById("relayLink");
const incoming=new URLSearchParams(location.search);
const selected=incoming.get("minutes");
if(["8","12","20"].includes(selected))minutes.value=selected;
if(incoming.get("via")==="leader"&&invite){
  const welcome=document.getElementById("received");
  welcome.textContent="You’re leading. Start by asking who made a hard day easier this week.";
  welcome.hidden=false;
  for(const a of document.querySelectorAll(".forge-links a[href^='https://apps.apple.com/']")){
    const u=new URL(a.href);
    if(u.searchParams.get("ct")==="fw-mark2-host"){u.searchParams.set("ct","fgMatLead");a.href=u.href;}
  }
}
function nextLeader(){
  const u=new URL(location.pathname,location.origin);
  u.searchParams.set("via","leader");
  u.searchParams.set("minutes",minutes.value);
  u.hash="agenda";
  return u.href;
}
function updateAgenda(){const stops={8:[0,1,3,6,8],12:[0,2,5,10,12],20:[0,3,8,16,20]}[minutes.value];items.forEach((li,i)=>{li.querySelector("time").textContent=stops[i]+"–"+stops[i+1]+" min";});if(invite){
    invite.href=nextLeader();
    invite.textContent="the "+minutes.value+"-minute leader link";
    document.getElementById("relay").hidden=false;
  }
  manual.hidden=true;statusLine.textContent="";}
minutes.addEventListener("change",updateAgenda);
document.querySelector("#copy-guide").addEventListener("click",async()=>{const text="Who carries the mat on the way out? · Mark 2:1–12 · "+minutes.value+" minutes\n\n"+items.map(li=>li.querySelector("time").textContent+" | "+li.innerText.split("min").slice(1).join("min").trim()).join("\n\n")+"\n\n"+nextLeader();try{await navigator.clipboard.writeText(text);statusLine.textContent="Agenda copied.";}catch{manual.value=text;manual.hidden=false;manual.focus();manual.select();statusLine.textContent="Select and copy the agenda below.";}});
updateAgenda();
