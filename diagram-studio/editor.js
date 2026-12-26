(() => {
  "use strict";
  const $=id=>document.getElementById(id),query=new URLSearchParams(location.search);
  const allowed=["web","picture","embed","pin","blog","catalog","directory","design","profile","share","other","gallery"];
  const via=allowed.includes(query.get("via"))?query.get("via"):"web";
  for(const a of document.querySelectorAll("a[data-maker]")){if(via!=="web"){const u=new URL(a.href);u.searchParams.set("via",via);a.href=u.href;}}
  const filter=$("find");
  if(filter){
    const group=$("app-select"),kind=$("format"),cards=[...document.querySelectorAll(".tile")];
    function run(){const words=filter.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let count=0;
      for(const c of cards){c.hidden=!(words.every(s=>c.textContent.toLowerCase().includes(s))&&(!group.value||group.value===c.dataset.app)&&(!kind.value||kind.value===c.dataset.kind));if(!c.hidden)count++;}
      $("matches").textContent=count?count+" makers":"No matches. Try a shorter search or another format.";
    }
    filter.oninput=run;group.onchange=run;kind.onchange=run;
  }
  if(!$("model"))return;
  const m=JSON.parse($("model").textContent),rows=[...document.querySelectorAll(".row")],title=$("chart-title"),status=$("status");
  const fixed=m.items.map(([s])=>s),requiresValues=["bars","stack","timeline","melody"];
  const fields=[...document.querySelectorAll("#edit-area input")];
  let items=structuredClone(m.items),chartTitle=m.title,lastSvg="",valid=true;
  const actionButtons=[...document.querySelectorAll("[data-export]")];
  function setStage(stage){for(const a of document.querySelectorAll("[data-store]")){const u=new URL(a.href);u.searchParams.set("ct","ds-"+stage+"-"+via);a.href=u.href;}}
  function update(){
    valid=fields.every(f=>f.value.trim()!==""&&f.validity.valid);
    for(const b of actionButtons)b.disabled=!valid;
    $("invalid").hidden=valid;
    if(!valid)return;
    chartTitle=title.value.trim();
    items=rows.map((r,i)=>{const get=k=>r.querySelector("[data-"+k+"]");const label=get("label").value.trim()||fixed[i];
      if(requiresValues.includes(m.kind))return [label,Number(get("value").value)];
      if(m.kind==="sequence")return [label,get("note").value.trim()];
      return [label,[Number(get("x").value),Number(get("y").value)]];
    });
    lastSvg=PocketArt.render(m,items,chartTitle);
    $("drawing").innerHTML=lastSvg;
    $("example-img").hidden=true;
    $("drawing").hidden=false;
  }
  function reset(){for(const f of fields)f.value=f.defaultValue;update();status.textContent="Original example restored.";setStage("open");}
  fields.forEach(f=>f.addEventListener("input",()=>{update();status.textContent="";setStage("edit");}));$("reset").onclick=reset;
  function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
  async function png(){
    const u=URL.createObjectURL(new Blob([lastSvg],{type:"image/svg+xml;charset=utf-8"}));
    try{
      const img=new Image();img.src=u;await img.decode();
      const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=1168;canvas.getContext("2d").drawImage(img,0,0,1600,1168);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error();return blob;
    }finally{URL.revokeObjectURL(u);}
  }
  async function copy(value,confirmation){
    try{await navigator.clipboard.writeText(value);status.textContent=confirmation;}catch{const area=document.createElement("textarea");area.readOnly=true;area.value=value;area.setAttribute("aria-label","Select and copy");status.replaceChildren(area);area.select();}
  }
  $("svg").onclick=()=>{if(!valid)return;download(new Blob([lastSvg],{type:"image/svg+xml;charset=utf-8"}),m.slug+".svg");status.textContent="SVG created.";setStage("export");};
  $("png").onclick=async()=>{if(!valid)return;try{download(await png(),m.slug+".png");status.textContent="PNG created.";setStage("export");}catch{status.textContent="PNG unavailable in this browser. The SVG download is ready.";}};
  const share=$("share-image");
  if(navigator.canShare&&typeof File!=="undefined"&&navigator.canShare({files:[new File(["test"],"sample.png",{type:"image/png"})]})){
    share.hidden=false;share.onclick=async()=>{if(!valid)return;try{const file=new File([await png()],m.slug+".png",{type:"image/png"});await navigator.share({files:[file],title:chartTitle});status.textContent="Image shared.";setStage("share");}catch(e){if(e.name!=="AbortError")status.textContent="Use Download PNG to share the picture.";}};}
  $("copy-link").onclick=()=>copy(m.link.replace("via=picture","via=share"),"Link to the original maker copied.");
  $("copy-embed").onclick=()=>{const u=m.link.split("?")[0],tag='<a href="'+u+'?via=embed"><img src="'+u.slice(0,-5)+'.png" width="600" alt="'+PocketArt.esc(m.title)+'"></a>';copy(tag,"Embed code for the public example copied.");};
  if(m.kind==="melody"){
    let ctx,oscillators=[];
    $("play").onclick=async()=>{if(!valid)return;try{ctx ||= new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();oscillators.forEach(o=>{try{o.stop();}catch{}});oscillators=[];
      items.forEach((it,i)=>{const at=ctx.currentTime+.04+i*.45,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=261.625565*Math.pow(2,it[1]/12);o.type="sine";g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.16,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+.4);o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+.42);oscillators.push(o);});status.textContent="Playing your notes.";}catch{status.textContent="Audio is unavailable here. The chart shows each note.";}};
  }
  setStage("open");update();$("edits").hidden=false;
})();
