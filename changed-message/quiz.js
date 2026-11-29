"use strict";
(() => {
  const board = document.getElementById("practice");
  const items = JSON.parse(document.getElementById("messages").textContent);
  const params = new URLSearchParams(location.search);
  const course = document.body.dataset.course === "yes";
  const origin = ["game","blog","catalog","social","teacher","github","launchpad","ignlab","podcast"].includes(params.get("via")) ? params.get("via") : "web";
  const storeLink = new URL("https://apps.apple.com/app/id6824098747");
  storeLink.search = new URLSearchParams({pt:"129123876",ct:"ec-change-"+(course?"course":origin),mt:"8"});
  document.querySelectorAll("[data-store]").forEach(a => { a.href=storeLink.href; });
  function nextCase(label, placement, style) {
    const url = new URL(storeLink);
    url.searchParams.set("ct",url.searchParams.get("ct")+"-"+placement);
    const link=el("a",label,style);
    link.href=url.href;link.target="_blank";link.rel="noopener";
    return link;
  }
  const answers = Array(items.length).fill(null);
  const requested = Number(params.get("message"));
  let current = Number.isInteger(requested) && requested >= 1 && requested <= items.length ? requested-1 : 0;
  let api, active = false;
  if (course) {
    try {
      let w=window;
      for(let i=0;i<12;i++) {
        if(w.API) {api=w.API; break;}
        if(w.parent === w) { if (w.opener && w.opener !== w) w=w.opener; else break; }
        else w=w.parent;
      }
      if(api) {
        active=String(api.LMSInitialize(""))==="true";
        if(active) {
          const resumed=api.LMSGetValue("cmi.suspend_data");
          if(resumed) {
            const record=JSON.parse(resumed);
            if(Array.isArray(record.answers) && record.answers.length===items.length && record.answers.every(x=>x===null||[0,1,2].includes(x))) {
              record.answers.forEach((x,i)=>answers[i]=x);
              if(Number.isInteger(record.current) && record.current>=0 && record.current<items.length) current=record.current;
            }
          }
          if(!answers.some(x=>x!==null)) api.LMSSetValue("cmi.core.lesson_status","incomplete");
        }
      }
    } catch {}
  }
  const el = (tag,text,cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cls)n.className=cls; return n; };
  function button(label, fn, cls) { const b=el("button",label,cls); b.type="button"; b.addEventListener("click",fn); return b; }
  function save() {
    if(!active) return;
    try {
      const done=answers.every(x=>x!==null);
      const right=answers.filter((x,i)=>x===items[i].answer).length;
      api.LMSSetValue("cmi.suspend_data",JSON.stringify({answers,current}));
      api.LMSSetValue("cmi.core.lesson_location",String(current+1));
      api.LMSSetValue("cmi.core.lesson_status",done?"completed":"incomplete");
      if(done) {
        api.LMSSetValue("cmi.core.score.min","0"); api.LMSSetValue("cmi.core.score.max","100");
        api.LMSSetValue("cmi.core.score.raw",String(Math.round(right*100/items.length)));
      }
      api.LMSSetValue("cmi.core.exit",done?"":"suspend"); api.LMSCommit("");
    } catch {}
  }
  window.addEventListener("pagehide",()=>{if(active){save();try{api.LMSFinish("");}catch{} active=false;}});
  function show(i,moveFocus=true) {
    current=i;
    const item=items[i], given=answers[i];
    const head=el("h2",item.title);head.tabIndex=-1;
    board.replaceChildren(el("div","Message "+(i+1)+" of "+items.length,"kicker"),head);
    const player=el("audio"); player.controls=true;player.preload="metadata";player.src="audio/message-"+(i+1)+".m4a";
    player.setAttribute("aria-label","Play "+item.title);
    board.append(player);
    const speed=button("Play at 0.8×",()=>{player.playbackRate=.8;player.play().catch(()=>{speed.textContent="Use the audio play button";});},"minor");
    const normal=button("Normal speed",()=>{player.playbackRate=1;},"minor");
    const controls=el("div",undefined,"speed");controls.append(speed,normal);board.append(controls);
    const transcript=el("details");transcript.append(el("summary","Read the transcript"),el("p",item.spoken));board.append(transcript);
    board.append(el("h3",item.question));
    const choices=el("div",undefined,"options");
    item.options.forEach((option,j)=>{
      const b=button(option,()=>{answers[i]=j;save();show(i,false);const n=board.querySelector(".feedback");if(n)n.focus({preventScroll:true});},"option");
      if(given!==null){b.disabled=true; if(j===item.answer)b.textContent="Correct answer · "+option;else if(j===given)b.textContent="Your choice · "+option;}
      choices.append(b);
    });
    board.append(choices);
    if(given!==null){
      const feedback=el("div",undefined,"feedback");feedback.tabIndex=-1;feedback.append(el("strong",given===item.answer?"You caught the change.":"Listen for the correction."),el("p",item.why),el("p",item.discuss));
      board.append(feedback);
      const next=answers.findIndex((x,j)=>x===null && j>i);
      const first=answers.indexOf(null);
      if(first!==-1) {
        board.append(button("Next unanswered message",()=>show(next===-1?first:next),"primary"));
        if(i===0) board.append(nextCase("Try the free Noon Bell case on iPhone","round","minor"));
      }
      else {
        const right=answers.filter((x,j)=>x===items[j].answer).length;
        board.append(el("p","Finished · "+right+" of "+items.length+" changes caught.","score"));
        board.append(el("p","All nine casebook mysteries are free in EchoMallow. For longer scenes with several speakers, EchoMallow Plus includes Conversation Labs."));
        board.append(nextCase("Solve The Noon Bell on iPhone","end","primary"));
        if(!course)board.append(button("Start a fresh attempt",()=>{answers.fill(null);show(0);},"minor"));
      }
    }
    document.querySelectorAll("[data-message]").forEach(a=>{const idx=Number(a.dataset.message)-1;if(idx===i)a.setAttribute("aria-current","step");else a.removeAttribute("aria-current");});
    if(moveFocus)head.focus({preventScroll:true});
    save();
  }
  document.querySelectorAll("[data-message]").forEach(link=>{link.addEventListener("click",e=>{e.preventDefault();show(Number(link.dataset.message)-1);board.scrollIntoView({block:"start"});});});
  show(current,false);
})();
