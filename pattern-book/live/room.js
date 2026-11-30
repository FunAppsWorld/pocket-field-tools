'use strict';
(() => {
  const {el,render,shuffle}=window.PatternBook;
  const start=document.querySelector('#begin'),subject=document.querySelector('#subject'),stage=document.querySelector('#stage');
  const recent=new Set(window.newApps||[]);let set=[],index=0,solved=new Set();
  function show(){
    stage.replaceChildren();if(index===set.length){
      const heading=el('h2','Round complete');stage.append(heading,el('p','You solved '+solved.size+' of '+set.length+' challenges.'));
      const list=el('ul');set.forEach(t=>{const li=el('li'),a=el('a',t.title);a.href='https://funappsworld.github.io/pocket-field-tools/pattern-book/'+t.slug+'.html?via=room';li.append(a);list.append(li);});stage.append(list);start.textContent='Play another round';return;
    }
    const t=set[index];const h=el('h2',t.title);h.tabIndex=-1;const box=el('div'),proceed=el('button',index===set.length-1?'Finish round':'Next challenge','quiet');proceed.type='button';proceed.onclick=()=>{index++;show();};
    const a=el('a','See '+t.app+' on the App Store','minor');const ca=el('a','Canada','minor');const storefront=(url)=>{const u=new URL(url);u.searchParams.set('pt','129123876');u.searchParams.set('ct','pb-room');u.searchParams.set('mt','8');return u.href;};a.href=storefront(t.us);ca.href=storefront(t.ca);stage.append(el('p','Challenge '+(index+1)+' of '+set.length,'sectiontag'),h,el('p',t.task,'question'),box,proceed,' ',a,' · ',ca);render(t,box,()=>solved.add(t.slug));h.focus();
  }
  start.onclick=()=>{const g=subject.value,available=shuffle(window.roundDeck.filter(t=>g==='all'||(g==='new'?recent.has(t.id):t.g===g)));const seen=new Set();set=available.filter(t=>{if(seen.has(t.id))return false;seen.add(t.id);return true;}).slice(0,3);if(!set.length)return;index=0;solved=new Set();start.textContent='Restart round';show();};
})();

