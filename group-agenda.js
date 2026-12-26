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
document.querySelector("#copy-guide").addEventListener("click",async()=>{
  const link=nextLeader();
  const agenda=items.map(li=>{
    const time=li.querySelector("time").textContent;
    return time+" | "+li.innerText.replace(time,"").trim();
  });
  const text="Who carries the mat on the way out? · Mark 2:1–12 · "+minutes.value+" minutes\n\n"+agenda.join("\n\n")+"\n\n"+link;
  manual.value=text;
  manual.readOnly=true;
  manual.hidden=false;
  manual.onfocus=()=>manual.select();
  statusLine.textContent="Your agenda is ready below. Check the link before sending.";
  try{
    await navigator.clipboard.writeText(text);
    if(link===nextLeader())statusLine.textContent="Check your paste before sending. You can also select and copy the full agenda below.";
  }catch{
    if(link!==nextLeader())return;
    statusLine.textContent="Select and copy the agenda below.";
    manual.focus();
    manual.select();
  }
});
updateAgenda();
