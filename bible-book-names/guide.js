'use strict';
const byId = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const channel = params.get('via');
const route = ['partner','peer','group','outlet','deck','directory'].includes(channel) ? channel : 'lookup';
document.querySelectorAll('[data-apple]').forEach(link => {
  const target = new URL(link.href);
  target.searchParams.set('ct','fg-books-' + route);
  link.href = target.href;
});
const simple = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.'’\-]/g,'').replaceAll('ł','l').replaceAll('đ','d');
const sourceTag = /^[a-z0-9-]{1,32}$/.test(params.get('ref')||'') && channel===route && route!=='lookup' ? params.get('ref') : '';
const paramsBook = Number(params.get('book'));
const hasBook = Number.isInteger(paramsBook) && paramsBook>0 && paramsBook<=66;
const catalog = byId('languages');
if (catalog) {
  const tiles = [...catalog.querySelectorAll('a')];
  function updateLinks(){
    const book = byId('book').value;
    for(const tile of tiles){
      const u=new URL(tile.href);
      if(book)u.searchParams.set('book',book);else u.searchParams.delete('book');
      if(route!=='lookup')u.searchParams.set('via',route);
      if(sourceTag)u.searchParams.set('ref',sourceTag);
      tile.href=u.href;
      const names=JSON.parse(tile.dataset.names);
      tile.querySelector('span').textContent=book ? names[Number(book)-1] : tile.dataset.example;
    }
  }
  if(hasBook)byId('book').value=String(paramsBook);
  byId('book').onchange=updateLinks;
  byId('language').oninput=()=>{
    const query=simple(byId('language').value);
    for(const tile of tiles)tile.hidden=!simple(tile.dataset.title).includes(query);
    byId('found').textContent=tiles.some(t=>!t.hidden)?'':'Try a language name, such as Spanish or French.';
  };
  updateLinks();
}
async function copy(text, message, result){
  try{await navigator.clipboard.writeText(text);result.textContent=message}
  catch{
    result.textContent='Copy the selected text.';
    const area=document.createElement('textarea');area.value=text;area.readOnly=true;result.append(area);area.select();
  }
}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{
  const field=byId(b.dataset.copy);
  copy(field.value||field.textContent,'Copied.',b.parentElement.querySelector('[role=status]'));
});
if(byId('names')){
  const rows=[...document.querySelectorAll('#names tbody tr')];
  const data=rows.map(row=>[row.cells[0].textContent.trim(),row.cells[1].textContent.trim()]);
  const info=JSON.parse(byId('lesson').textContent);
  const root=document.querySelector('link[rel=canonical]').href;
  let current=hasBook?paramsBook:info.pick;
  const pair=n=>data[n-1].join(' · ');
  const link=(n,via)=>root+'?book='+n+'&via='+via+'#focus';
  function select(n){
    current=n;
    for(const [i,row] of rows.entries())row.classList.toggle('active',i===n-1);
    byId('titleA').textContent=data[n-1][0];
    byId('titleB').textContent=data[n-1][1];
    byId('position').textContent=(n<=39?'Old Testament':'New Testament')+' · '+(n<=39?n:n-39)+' of '+(n<=39?39:27)+' in this list';
    byId('neighbours').textContent=[n>1?'Before — '+pair(n-1):'',n<66?'After — '+pair(n+1):''].filter(Boolean).join('\n');
    byId('previous').disabled=n===1;byId('following').disabled=n===66;
    byId('other').href='./?book='+n+'&via='+route+(sourceTag?'&ref='+sourceTag:'')+'#choose';
    byId('notice').textContent='';
    byId('show').textContent=pair(n);
  }
  function filter(){
    const query=simple(byId('search').value);
    const section=byId('part').value;
    const visible=[];
    rows.forEach((row,i)=>{
      const inSection=section==='all'||(section==='old'?i<39:i>=39);
      row.hidden=!(inSection&&data[i].some(t=>simple(t).includes(query)));
      if(!row.hidden)visible.push(i+1);
    });
    byId('matches').textContent=visible.length?visible.length+' of 66 shown':'No match. Try part of a title without a chapter number.';
    if(visible.length)select(visible.find(n=>data[n-1].some(t=>simple(t)===query))||visible[0]);
  }
  byId('search').oninput=filter;byId('part').onchange=filter;
  byId('clear').onclick=()=>{byId('search').value='';byId('part').value='all';filter();select(info.pick);byId('search').focus()};
  rows.forEach((row,i)=>row.querySelector('button').onclick=()=>{select(i+1);byId('focus').focus()});
  byId('previous').onclick=()=>select(Math.max(1,current-1));
  byId('following').onclick=()=>select(Math.min(66,current+1));
  byId('share').onclick=()=>copy(pair(current)+'\n'+link(current,'peer'),'Book and link copied.',byId('notice'));
  byId('nameCopy').onclick=()=>copy(pair(current),'Both names copied.',byId('notice'));
  byId('group').onclick=()=>copy('Find '+data[current-1][0]+' in your Bible. What is it called?\n'+link(current,'group'),'Reading prompt copied.',byId('notice'));
  byId('present').onclick=()=>byId('project').showModal();
  byId('close').onclick=()=>byId('project').close();
  select(current);
  let deck=[],pos=0,wrong=[],reverse=false,locked=false;
  const shuffled=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function begin(list){deck=[...list];pos=0;wrong=[];byId('replay').hidden=true;byId('newRound').hidden=true;question()}
  function question(){
    locked=false;const id=deck[pos];
    byId('meter').textContent='Question '+(pos+1)+' of '+deck.length;
    byId('question').textContent=data[id-1][reverse?0:1];
    byId('question').lang=reverse?'en':info.lang;
    byId('answer').textContent='';byId('next').hidden=true;
    const choices=byId('answers');choices.replaceChildren();
    const distractors=shuffled(info.order.filter(n=>n!==id)).slice(0,2);
    for(const n of shuffled([id,...distractors])){
      const b=document.createElement('button');b.textContent=data[n-1][reverse?1:0];b.dir='auto';b.lang=reverse?info.lang:'en';b.dataset.correct=n===id?'yes':'no';
      b.onclick=()=>{
        if(locked)return;locked=true;if(n!==id){wrong.push(id);b.classList.add('bad')}
        for(const other of choices.children){other.disabled=true;if(other.dataset.correct==='yes')other.classList.add('good')}
        byId('answer').textContent=(n===id?'Right. ':'Look for this pair. ')+pair(id);
        byId('next').textContent=pos+1===deck.length?'See score':'Next name';byId('next').hidden=false;byId('next').focus({preventScroll:true});
      };choices.append(b);
    }
  }
  byId('next').onclick=()=>{
    if(++pos<deck.length)question();
    else{
      byId('meter').textContent='Round complete';byId('question').textContent=(deck.length-wrong.length)+' of '+deck.length+' correct';byId('question').lang='en';
      byId('answers').replaceChildren();byId('answer').textContent=wrong.length?'Review '+wrong.map(n=>pair(n)).join(' • '):'Now try it in the other direction.';
      byId('next').hidden=true;byId('replay').hidden=!wrong.length;byId('newRound').hidden=false;
    }
    byId('question').focus({preventScroll:true});
  };
  byId('swap').onclick=()=>{reverse=!reverse;byId('swap').textContent=reverse?'Guess in English':'Guess in '+info.name;begin(info.order)};
  byId('replay').onclick=()=>begin(wrong);byId('newRound').onclick=()=>begin(shuffled(info.order));
  byId('challenge').onclick=()=>copy('Can you match all five? '+info.round+'\n'+root+'?via=peer#quiz','Challenge copied.',byId('quizNote'));
  begin(info.order);
}
if(location.hash && document.querySelector('details[id]')){
 const picked=document.getElementById(location.hash.slice(1));
 if(picked && picked.tagName==='DETAILS')picked.open=true;
}
