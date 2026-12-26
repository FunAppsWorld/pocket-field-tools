(() => {
  const data = JSON.parse(document.querySelector('#round-data').textContent);
  const el = id => document.getElementById(id);
  const squares = Array.from({length:16}, (_,i) => 'ABCD'[i % 4] + (1 + Math.floor(i / 4)));
  let scene, mode, listener, values, selected, trail;
  const words = {N:'up', S:'down', W:'left', E:'right'};
  const initialListener = () => new URLSearchParams(location.search).get('view') === 'listener';
  function choose() {
    const [key,kind] = location.hash.slice(1).split('~');
    scene = data.scenes.find(s => s.key === key) || data.scenes[0];
    mode = kind === 'trace' ? 'trace' : 'place';
    listener = initialListener();
    el('picker').value = scene.key;
    init();
  }
  function init() {
    values = [null,null,null]; selected = 0; trail = [scene.path[0]];
    el('feedback').textContent = ''; el('prize').hidden = true; el('manual').hidden=true;
    el('round-title').textContent = scene.title;
    el('prompt').textContent = mode === 'place' ? scene.setup : scene.route;
    render();
  }
  function btn(label, callback, pressed) {
    const b = document.createElement('button'); b.type='button'; b.textContent=label;
    if(pressed !== undefined) b.setAttribute('aria-pressed',String(pressed));
    b.onclick=callback; return b;
  }
  function render() {
    el('role').textContent=listener ? 'Listener’s board' : 'Speaker’s map';
    el('role-switch').textContent=listener ? 'See speaker’s map' : 'Hide map & play';
    el('place').setAttribute('aria-pressed',mode==='place'); el('trace').setAttribute('aria-pressed',mode==='trace');
    el('help').textContent=listener ? (mode==='place'?'Pick a piece, then tap its square.':'Tap each square along the route. Move one square at a time.') : (mode==='place'?'Describe the three numbered pieces to a partner.':'Call out the steps. Your partner traces them on a blank board.');
    const board=el('board'); board.replaceChildren();
    const legend=el('legend'); legend.replaceChildren();
    if(mode==='place') {
      legend.append(document.createTextNode('◆ '+scene.labels[0]+'  '));
      scene.labels.slice(1).forEach((name,i)=>{
        if(listener) legend.append(btn((i+1)+' '+name,()=>{selected=i;render()},selected===i));
        else {const s=document.createElement('span');s.textContent=(i+1)+' '+name;legend.append(s);}
      });
    } else {
      const s=document.createElement('span');
      s.textContent=listener?'Start at '+scene.path[0]+'.':'Start at '+scene.path[0]+' · '+scene.moves.map(m=>words[m[0]]+' '+m.slice(1)).join(' · ');
      legend.append(s);
    }
    squares.forEach(pos=>{
      const cell=btn('',()=>act(pos)); cell.className='cell';
      const coord=document.createElement('small');coord.textContent=pos;
      const mark=document.createElement('b'); let meaning='empty';
      if(mode==='place'){
        const shown=listener ? [scene.pos[0],...values] : scene.pos;
        const i=shown.indexOf(pos);
        if(i>=0){mark.textContent=i===0?'◆':String(i);meaning=scene.labels[i];cell.classList.add(i===0?'anchor':'ink');}
      }else{
        const shown=listener?trail:scene.path, idx=shown.indexOf(pos);
        if(idx>=0){mark.textContent=idx===0?'●':String(idx);meaning=idx===0?'start':'step '+idx;cell.classList.add(idx===0?'anchor':'ink');}
      }
      cell.append(coord,mark); cell.setAttribute('aria-label',pos+' '+meaning); cell.dataset.pos=pos;
      cell.disabled=!listener;board.append(cell);
    });
    el('actions').hidden=!listener;el('undo').hidden=mode!=='trace';
  }
  function act(pos) {
    if(!listener)return;
    el('feedback').textContent='';el('prize').hidden=true;
    if(mode==='place') {
      if(pos===scene.pos[0]){el('feedback').textContent='The fixed landmark stays here.';return;}
      const other=values.indexOf(pos);if(other>=0) values[other]=null;
      values[selected]=pos;
      const free=values.indexOf(null);if(free>=0)selected=free;
    } else {
      const last=trail[trail.length-1];
      const dist=Math.abs(pos.charCodeAt(0)-last.charCodeAt(0))+Math.abs(Number(pos[1])-Number(last[1]));
      if(dist!==1){el('feedback').textContent='Choose a square next to the last one.';return;}
      if(trail.includes(pos)){el('feedback').textContent='Use Undo to retrace a step.';return;}
      trail.push(pos);
    }
    render();
    el('board').querySelector('[data-pos="'+pos+'"]').focus({preventScroll:true});
  }
  function apple(region){
    const url=new URL(scene[region]);
    const via=new URLSearchParams(location.search).get('via');
    const tag=data.standalone?'map-offline':via==='pair'?'map-peer':via==='teacher'?'map-teacher':'map-pairs';
    url.search=new URLSearchParams({pt:'129123876',ct:tag,mt:'8'});return url.href;
  }
  function check(){
    const wrong=mode==='place' ? values.findIndex((v,i)=>v!==scene.pos[i+1]) : scene.path.findIndex((v,i)=>trail[i]!==v);
    if(wrong>=0 || (mode==='trace' && trail.length!==scene.path.length)){
      if(mode==='place'){const correct=values.filter((v,i)=>v===scene.pos[i+1]).length; el('feedback').textContent=correct+' of 3 match. Check '+scene.labels[wrong+1]+'.';}
      else el('feedback').textContent=wrong<0?'The finish was earlier. Undo the extra steps.':('Check step '+wrong+'. Ask the speaker for the turn again.');
      return;
    }
    el('feedback').textContent=mode==='place'?'All three pieces match. '+scene.end:'Exact route. You finished at '+scene.path.at(-1)+'.';
    const box=el('prize');box.hidden=false;el('appname').textContent=scene.app;el('cost').textContent=scene.price;
    const shot=el('shot'); if(scene.image){shot.src=scene.image;shot.alt=scene.app+' iPhone screenshot';shot.hidden=false;}else shot.hidden=true;
    el('apple-us').href=apple('us');el('apple-us').textContent=scene.cta+' · US';el('apple-ca').href=apple('ca');
  }
  function change(key,kind) {const next='#'+key+'~'+kind;if(location.hash===next){choose();}else location.hash=next;}
  el('picker').onchange=e=>change(e.target.value,mode);
  for(const kind of ['place','trace'])el(kind).onclick=()=>change(scene.key,kind);
  el('role-switch').onclick=()=>{listener=!listener;init()};
  el('check').onclick=check;el('undo').onclick=()=>{if(trail.length>1)trail.pop();el('prize').hidden=true;el('feedback').textContent='';render()};
  el('clear').onclick=init;
  el('share').onclick=async()=>{
    const url=new URL(scene.page);url.search='view=listener&via=pair';url.hash=scene.key+'~'+mode;
    const field=el('manual');field.hidden=false;field.value=url.href;
    try{await navigator.clipboard.writeText(url.href);el('feedback').textContent='Listener link copied.';}
    catch{const field=el('manual');field.hidden=false;field.value=url.href;field.select();}
  };
  window.addEventListener('hashchange',()=>{choose();el('picker').closest('section').scrollIntoView({block:'start'});});choose();
})();
