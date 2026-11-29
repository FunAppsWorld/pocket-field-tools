"use strict";
const minutes=document.querySelector("#minutes"), items=[...document.querySelectorAll(".agenda li")], manual=document.querySelector("#manual"),statusLine=document.querySelector("#copied");
function updateAgenda(){const stops={8:[0,1,3,6,8],12:[0,2,5,10,12],20:[0,3,8,16,20]}[minutes.value];items.forEach((li,i)=>{li.querySelector("time").textContent=stops[i]+"–"+stops[i+1]+" min";});manual.hidden=true;statusLine.textContent="";}
minutes.addEventListener("change",updateAgenda);
document.querySelector("#copy-guide").addEventListener("click",async()=>{const text="Who carried the mat? · Mark 2:1–12 · "+minutes.value+" minutes\n\n"+items.map(li=>li.querySelector("time").textContent+" | "+li.innerText.split("min").slice(1).join("min").trim()).join("\n\n")+"\n\n"+location.href.split("?")[0];try{await navigator.clipboard.writeText(text);statusLine.textContent="Agenda copied.";}catch{manual.value=text;manual.hidden=false;manual.focus();manual.select();statusLine.textContent="Select and copy the agenda below.";}});
updateAgenda();
