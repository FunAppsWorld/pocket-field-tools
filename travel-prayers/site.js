"use strict";
const all = s => Array.from(document.querySelectorAll(s));
const one = s => document.querySelector(s);
const here=new URL(location.href);
const normal = here.searchParams.get("via");
const code = new URLSearchParams(here.hash.slice(1)).get("ref");
const valid = x=>typeof x==="string" && /^[A-Za-z0-9_-]{2,64}$/.test(x) && !/^(demo|test|example|yourcode|placeholder|null|undefined)$/i.test(x);
const channel = normal==="editor"?"Editor":["share","pin","rss","host"].includes(normal)?"Share":"Read";
if(one("#store")){
 const app=one("#store"), url=new URL(app.href);
 url.searchParams.set("ct","fgTravel"+channel);
 app.href=url;
 one(".qr").src=channel+".png";
 if(valid(code)){
   one("#partner").hidden=false;
   one("#partner a").href="https://influ.to/forged/"+code;
   one("#partner strong").textContent=code;
   one(".scan").hidden=true;
   one(".direct").hidden=true;
 }
}
all("[data-guide]").forEach(a=>{
 let u=new URL(a.href);
 if(channel!=="Read")u.searchParams.set("via",normal);
 if(valid(code))u.hash="ref="+code;
 a.href=u;
});
async function copy(s,out){
 try{await navigator.clipboard.writeText(s);out.textContent="Copied. Paste it into your message."}
 catch(err){let f=document.createElement("textarea");f.value=s;f.readOnly=true;f.rows=5;f.setAttribute("aria-label","Text to copy");out.replaceChildren("Select the text and copy it.",f);f.select()}
}
all("[data-copy]").forEach(b=>b.onclick=()=>copy(document.getElementById(b.dataset.copy).textContent,document.getElementById(b.dataset.copy+"s")));
if(one("#share"))one("#share").onclick=async()=>{
 const url=one('link[rel=canonical]').href+"?via=share",text=one(".prayer").textContent;
 try{if(navigator.share){await navigator.share({title:one("h1").textContent,text,url});return}}
 catch(e){if(e.name==="AbortError")return}
 await copy(text+"\n"+url,one("#notice"));
};
all("[data-filter]").forEach(b=>b.onclick=()=>{
 all("[data-filter]").forEach(t=>t.setAttribute("aria-pressed",String(b===t)));
 all("[data-group]").forEach(t=>t.hidden=b.dataset.filter!=="all" && b.dataset.filter!==t.dataset.group);
 one("#count").textContent=all("[data-group]:not([hidden])").length+" prayers";
});
if(one("#link")){
 const box=one("#link");
 function update(){
  const res=box.value.trim().match(/^https:\/\/influ\.to\/forged\/([A-Za-z0-9_-]{2,64})\/?$/i);
  const c=res&&valid(res[1])?res[1]:null;
  one("#status").textContent=c?"Format accepted. Confirm the code in your InfluTo account before sharing.":box.value?"Use your own FORGED link from InfluTo, without query parameters.":"Paste a link to create 18 invitations. Check your code before posting.";
  all(".guide").forEach(el=>{
   const display=el.querySelector(".draft"), out=el.querySelector("textarea");
   display.hidden=!c;out.value="";
   el.querySelector(".notice").textContent="";
   if(c){
    const u=new URL(el.querySelector(".try").href);u.hash="ref="+c;
    out.value="Ad · I may earn a commission if you subscribe to FORGED through my link or code.\n\n"+el.querySelector("blockquote").textContent+"\n\nFree travel prayer and two messages to share → "+u.href+"\n\nFORGED is a Bible devotional for men on iPhone and iPad. Try Day 1 with Joshua 1:9 free. Days 2–90 require Premium.\nMy referral link → https://influ.to/forged/"+c;
    el.querySelector("button").onclick=()=>copy(out.value,el.querySelector(".notice"));
   }
  })
 }
 box.addEventListener("input",update);update();
}
all("[data-js]").forEach(b=>b.hidden=false);
