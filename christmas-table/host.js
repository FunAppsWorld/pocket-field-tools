'use strict';document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(document.getElementById(b.dataset.copy).value,b));const choose=document.getElementById('deck');if(choose){let screenImg=document.getElementById('screen');choose.onchange=()=>{let file=choose.value+'-slide.svg';screenImg.src=file;screenImg.alt=choose.selectedOptions[0].textContent;document.getElementById('save').href=file;const option=choose.selectedOptions[0];const tip=document.getElementById('leader-tip');if(tip)tip.textContent=option.dataset.tip||'Give everyone time to scan before anyone calls out an answer.';document.getElementById('test').href=option.dataset.route||['christmas-bible-trivia.html?via=church','bible-game-night.html?via=group','james-bible-study-agenda.html?via=group'][choose.selectedIndex]};const activity=new URLSearchParams(location.search).get('activity');if(Array.from(choose.options).some(o=>o.value===activity)){choose.value=activity;choose.onchange()}
const present=document.getElementById('project');
present.onclick=()=>{
  const view=document.createElement('dialog');
  if(!view.showModal){location.href=screenImg.src;return}
  view.setAttribute('aria-label',screenImg.alt);
  view.style.cssText='position:fixed;inset:0;margin:0;border:0;padding:0;background:#111;width:100vw;height:100vh;height:100dvh;max-height:none;max-width:none;overflow:hidden';
  const slide=document.createElement('img');
  slide.src=screenImg.src;
  slide.alt=screenImg.alt;
  slide.style.cssText='display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain;margin:0;border-radius:0';
  const close=document.createElement('button');
  close.textContent='Exit ×';
  close.style.cssText='position:absolute;right:1%;top:1%;background:#000b;color:white;padding:6px 10px;font:14px system-ui;min-height:0;width:auto;margin:0;border:1px solid #ffffff55';
  close.onclick=()=>view.close();
  slide.onclick=()=>view.close();
  view.onclose=()=>{view.remove();present.focus()};
  view.append(slide,close);
  document.body.append(view);
  view.showModal();
};
}