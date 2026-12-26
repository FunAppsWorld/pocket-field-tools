const params=new URLSearchParams(location.search),via=params.get("via")||"",partner=/^r(0[1-9]|1[0-8])$/.test(via),tag=partner?"Partner":({lesson:"Lesson",friend:"Friend",feed:"Feed",hub:"Hub"})[via]||"Web";
const one=s=>document.querySelector(s);
if(params.get("mini")==="1")document.documentElement.dataset.mini="";
if(["Partner","Lesson","Friend","Feed","Hub"].includes(tag)){
 document.querySelectorAll("[data-route]").forEach(a=>{let u=new URL(a.href);u.searchParams.set("via",via);a.href=u.href});
 document.querySelectorAll("[data-apple]").forEach(a=>{let u=new URL(a.href);u.searchParams.set("ct","fgScale"+tag);a.href=u.href});
}
const calc=one("#model");
if(calc){
 const render=()=>{let inches=+one("#unit").value,scale=+one("#scale").value,fmt=v=>Number(v.toFixed(3)),a=+calc.dataset.a,b=+calc.dataset.b;
 one("#real").textContent=fmt(a*inches/12)+" × "+fmt(b*inches/12)+" ft  /  "+fmt(a*inches*.0254)+" × "+fmt(b*inches*.0254)+" m";
 calc.textContent="Model at 1:"+scale+" — "+fmt(a*inches*2.54/scale)+" × "+fmt(b*inches*2.54/scale)+" cm";
 };
 document.querySelectorAll("select").forEach(s=>s.onchange=render);render();
 document.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{document.querySelectorAll(".choice").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));one("#mark").textContent=b.dataset.ok==="1"?"Exactly.":"Look again.";one("#answer").open=true});
 document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=async()=>{let el=one("#"+b.dataset.copy);try{await navigator.clipboard.writeText(el.textContent);b.textContent="Copied"}catch{let r=document.createRange();r.selectNodeContents(el);window.getSelection().removeAllRanges();window.getSelection().addRange(r);b.textContent="Select and copy below"}});
 if(navigator.share){let s=one("#share");s.hidden=false;s.style.display="inline-block";s.onclick=async()=>{try{await navigator.share({title:document.title,text:one("h1").textContent,url:one("#friend").textContent})}catch{}}}
}