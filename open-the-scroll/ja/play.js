const el=id=>document.getElementById(id),q=new URLSearchParams(location.search),side=q.get('side'),links=document.querySelectorAll('[data-room]'),dest=el('apple');
if(dest){
const u=new URL(dest.href);u.searchParams.set('ct',side==='b'?'fgJaPair':q.get('via')==='host'?'fgJaHost':q.get('via')==='en'?'fgJaEnglish':'fgJaRoom');dest.href=u;
if(side==='b'){el('facts').hidden=true;el('pair').hidden=true;el('all').hidden=false}
el('all').onclick=()=>{el('facts').hidden=el('rule').hidden=el('all').hidden=false;el('all').hidden=true;el('pair').hidden=false};
const copy=async text=>{el('msg').hidden=false;el('msg').value=text;try{await navigator.clipboard.writeText(text);el('status').textContent='コピーしました。'}catch{el('msg').select()}};
const home=document.querySelector('link[rel=canonical]').href;
el('pair').onclick=()=>{el('rule').hidden=true;el('all').hidden=false;copy('数字の表は私が持っています。そちらのルールを教えてください。 '+home+'?side=b')};
el('host').onclick=()=>copy(el('ask').textContent+' 今日の集まりで、まずこの謎を解いてみませんか？ '+home+'?via=host');
el('game').onsubmit=e=>{e.preventDefault();const v=el('digits').value.normalize('NFKC').trim(),a=el('game').dataset.key;if(!/^\d{4}$/.test(v)){el('status').textContent='数字を4桁入力してください。';return}
if(v!==a){el('status').textContent='位置が合っている数字は'+[...v].filter((x,i)=>a[i]===x).length+'個。もう一度！';return}
el('status').textContent='正解！';el('win').hidden=false;el('win').focus();try{localStorage.setItem('ja-scroll-'+a,'1')}catch{}};
}else{let day=Math.floor(Date.now()/86400000)%18;el('today').href=links[day].href;el('today').textContent='今日の謎 → '+links[day].textContent;for(const a of links)try{if(localStorage.getItem('ja-scroll-'+a.dataset.room))a.append(' ✓')}catch{}}