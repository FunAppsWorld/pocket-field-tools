(() => {
  "use strict";
  const raw=document.querySelector("#app-data");
  if(!raw)return;
  const apps=JSON.parse(raw.textContent), byId=new Map(apps.map(a=>[a.id,a]));
  const $=id=>document.getElementById(id), query=new URLSearchParams(location.search);
  const chosen=new Set((query.get("pick")||"").split(",").filter(id=>byId.has(id)));
  const source=query.get("via");
  const mobileLink=document.createElement("a");
  mobileLink.className="mobile-plan button solid";
  mobileLink.href="#plan";
  mobileLink.onclick=()=>expand(true);
  document.body.append(mobileLink);
  const cards=[...document.querySelectorAll("article[data-id]")];
  const checks=[...document.querySelectorAll(".filters input")];
  const names=new Map(cards.map(el=>[el.dataset.id,el.querySelector("h3").textContent]));
  function campaign(url,value){
    const u=new URL(url);u.searchParams.set("pt","129123876");u.searchParams.set("ct",value);u.searchParams.set("mt","8");return u.href;
  }
  function link(text,url){const a=document.createElement("a");a.textContent=text;a.href=url;return a;}
  function expand(open){
    $("plan").classList.toggle("expanded",open);$("toggle-plan").setAttribute("aria-expanded",String(open));
    $("toggle-plan").textContent=open?"Hide details":"Show plan";
  }
  $("toggle-plan").addEventListener("click",()=>expand(!$("plan").classList.contains("expanded")));
  function browse(){
    const needle=$("find").value.toLowerCase().trim();
    const flags=checks.filter(c=>c.checked).map(c=>c.value);let n=0;
    for(const card of cards){
      const tags=byId.get(card.dataset.id).tags;
      const text=card.querySelector(".description").textContent+" "+names.get(card.dataset.id);
      const visible=flags.every(tag=>tags.includes(tag)) && (!needle||text.toLowerCase().includes(needle));
      card.hidden=!visible;if(visible)n++;
    }
    $("count").textContent=n+" of "+cards.length+" apps";$("empty").hidden=n!==0;
  }
  function elapsed(seconds){
    if(seconds<60)return Math.ceil(seconds)+" sec";
    const minutes=Math.ceil(seconds/60);
    if(minutes<60)return minutes+" min";
    return Math.floor(minutes/60)+" hr "+(minutes%60)+" min";
  }
  function render(){
    const selected=[...chosen].map(id=>byId.get(id));
    const mb=selected.reduce((n,a)=>n+a.bytes,0)/1e6;
    const market=$("market").value;
    const currency=market==="ca"?"CAD":"USD";
    const prices=selected.reduce((n,a)=>n+Math.round(a[market==="ca"?"c":"u"]*100),0)/100;
    $("selection-count").textContent=chosen.size+" selected";
    mobileLink.hidden=chosen.size===0;
    mobileLink.textContent="View plan · "+chosen.size+" selected";
    $("picks").replaceChildren();
    for(const app of selected){
      const li=document.createElement("li"), a=link(names.get(app.id),campaign(app[market],source==="share"?"bp-shared":"bp-plan"));
      const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.setAttribute("aria-label","Remove "+names.get(app.id));remove.onclick=()=>{chosen.delete(app.id);render();};
      li.append(a,remove);$("picks").append(li);
    }
    for(const card of cards){
      const on=chosen.has(card.dataset.id),b=card.querySelector("button[data-add]");b.textContent=on?"Remove from plan":"Add to plan";b.setAttribute("aria-pressed",String(on));
    }
    $("total").textContent=mb.toLocaleString("en-US",{maximumFractionDigits:1})+" MB";
    $("price").textContent=new Intl.NumberFormat("en-US",{style:"currency",currency,currencyDisplay:"code"}).format(prices);
    const inputs=[$("speed"),$("minutes"),$("allowance")];
    const valid=inputs.every(i=>i.value!==""&&i.validity.valid&&Number.isFinite(i.valueAsNumber));
    $("copy-list").disabled=!selected.length;$("copy-fallback").hidden=true;$("copied").textContent="";
    if(!selected.length){$("eta").textContent="—";$("verdict").textContent="Add an app to check its size and transfer time.";return;}
    if(!valid){$("eta").textContent="—";$("verdict").textContent="Enter a positive speed and a nonnegative time and data budget.";return;}
    const [speed,mins,allowance]=inputs.map(i=>i.valueAsNumber);
    const secs=mb*8/speed;
    $("eta").textContent=elapsed(secs);
    const difference=allowance-mb;
    const timeFit=secs<=mins*60;
    const mbLabel=Math.abs(difference).toLocaleString("en-US",{maximumFractionDigits:1});
    $("verdict").textContent=(difference>=0?mbLabel+" MB left in your budget.":mbLabel+" MB over your budget.")+" "+(timeFit?"Fits the time window at the entered speed.":"Needs more time at the entered speed.");
  }
  for(const card of cards)card.querySelector("[data-add]").addEventListener("click",()=>{const id=card.dataset.id;chosen.has(id)?chosen.delete(id):chosen.add(id);render();});
  for(const button of document.querySelectorAll("[data-example]"))button.onclick=()=>{for(const id of button.dataset.example.split(","))if(byId.has(id))chosen.add(id);expand(true);render();};
  for(const c of checks)c.onchange=browse;
  $("find").oninput=browse;
  $("reset-filters").onclick=()=>{checks.forEach(c=>c.checked=false);$("find").value="";browse();};
  for(const id of ["speed","minutes","allowance","market"])$(id).addEventListener("input",render);
  $("copy-list").onclick=async()=>{
    const target=new URL(raw.dataset.home);target.searchParams.set("pick",[...chosen].join(","));target.searchParams.set("via","share");target.hash="plan";
    try{await navigator.clipboard.writeText(target.href);$("copied").textContent="List link copied. It includes only the app choices.";}
    catch{$("copy-fallback").hidden=false;$("copy-fallback").value=target.href;$("copy-fallback").select();$("copied").textContent="Copy this link to share your app choices.";}
  };
  if(source==="share"||source==="directory"){for(const a of document.querySelectorAll("[data-store]"))a.href=campaign(a.href,source==="share"?"bp-shared":"bp-directory");}
  const focusedCard=cards.find(el=>"#"+el.id===location.hash);
  if(focusedCard)focusedCard.querySelector("details").open=true;
  if(query.get("filter"))checks.forEach(c=>c.checked=c.value===query.get("filter"));
  expand(chosen.size>0||location.hash==="#plan");render();browse();
})();
