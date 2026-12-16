"use strict";
(()=>{
const one=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const source=new URLSearchParams(location.search).get("via");
const formats=["counter","interview","roster","bench","retire","whistle","grain","bedtime","empty","draft","supper","mirror","chair","second","junior","restore","minutes","trial"];
const known=formats.includes(source)||/^(pair|host)(0[1-9]|1[0-8])$/.test(source)||/^o(0[1-9]|1[0-8])$/.test(source);
if(known){
  for(const a of all("a[data-app]")){let u=new URL(a.href);u.searchParams.set("ct","fgTP"+source);a.href=u.href}
  for(const a of all("a[data-next]")){let u=new URL(a.href);u.searchParams.set("via",source);a.href=u.href}
}
const copy=async(s,el)=>{
 try{await navigator.clipboard.writeText(s);el.textContent="Copied."}
 catch{el.textContent="Select and copy the text below.";let box=document.createElement("textarea");box.readOnly=true;box.value=s;el.appendChild(box);box.select()}
};
const download=(v,name,mime="text/plain")=>{
 const url=URL.createObjectURL(new Blob([v],{type:mime+";charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),12000)
};
const quiz=one(".quiz");
if(quiz) for(const b of all("button",quiz)) b.onclick=()=>{
 for(const opt of all("button",quiz))opt.setAttribute("aria-pressed",String(opt===b));
 one("output",quiz).textContent=(b.dataset.right==="1"?"Yes. ":"Read it again. ")+one("button[data-right='1']",quiz).textContent+".";
 one("#insight").open=true
};
const note=one("#takeaway");
if(note){
 const out=one(".result",note),flash=one(".flash",note),inputs=all("input",note);
 const make=()=>{out.textContent=out.dataset.frame.replace(/\{([12])\}/g,(_,n)=>inputs[n-1].value.trim()||inputs[n-1].placeholder);flash.textContent=""};
 inputs.forEach(el=>el.oninput=make);make();
 one("#copy").onclick=()=>copy(out.textContent,flash);
 one("#save").onclick=()=>{download(one("h2",note).textContent+"\n\n"+out.textContent+"\n\n"+one("#use").textContent+"\n\n"+one("link[rel=canonical]").href,"FORGED-"+note.dataset.id+".txt");flash.textContent="Text file prepared."};
 one("#clear").onclick=()=>{inputs.forEach(el=>el.value="");make();inputs[0].focus()};
}
for(const kit of all("[data-kit]")){
 const button=one("button",kit);button.onclick=()=>copy(one(".copy",kit).textContent+"\n\n"+one("a",kit).href+"\n\nFree web study from FORGED. Try Day 1 in FORGED: Daily Bible for Men on iPhone or iPad. Days 2–90 require Premium.",one(".flash",kit));
}
const pick=one("#pick");
if(pick)pick.onclick=()=>{const l=all(".row[data-next]");location.assign(l[Math.floor(Math.random()*l.length)].href)};
})();