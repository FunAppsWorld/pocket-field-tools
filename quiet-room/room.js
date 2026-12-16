'use strict';
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const via = new URLSearchParams(location.search).get('via');
const tag = ({pin:'fgRoomPin', group:'fgRoomGroup', feed:'fgRoomFeed', editor:'fgRoomPress', host:'fgRoomHost'})[via];
if (typeof tag==='string') all('a[data-store]').forEach(a=>{
  const u = new URL(a.href);
  u.searchParams.set('ct',tag);
  a.href=u.href;
});
if(one('#openall')){
  const b=one('#openall');
  b.onclick=()=>{
    const open=all('.qa').some(el=>!el.open);
    all('.qa').forEach(el=>el.open=open);
    b.textContent=open?'Hide answer key':'Show answer key';
  };
}
const copy=async(s,node)=>{
  try {await navigator.clipboard.writeText(s);node.textContent='Copied.'}
  catch(e){node.textContent='Select and copy the text below.';const a=document.createElement('textarea');a.value=s;a.readOnly=true;node.appendChild(a);a.select()}
};
all('[data-share]').forEach(b=>b.onclick=async()=>{
 const u=new URL(one('link[rel="canonical"]').href);
 u.searchParams.set('via','group');
 const data={url:u.href,text:b.dataset.share};
 if(navigator.share){try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}}
 copy(data.text+' '+data.url,b.parentElement.nextElementSibling);
});
if(one('#maker')){
 const input=one('#link'),status=one('#status');
 function update(){
  const raw=input.value.trim();
  let valid=false;
  try{
   const u=new URL(raw);
   valid=u.origin==='https://influ.to' && /^\/forged\/[a-zA-Z0-9_-]{2,90}\/?$/.test(u.pathname) && !u.username && !u.password && !u.search && !u.hash && !/YOURCODE|EXAMPLE|TESTCODE/i.test(raw);
  }catch(e){}
  status.textContent=valid?'Link format accepted. Check your personal code with InfluTo before publishing.':raw?'Use your public https://influ.to/forged/… link as issued, without tracking parameters.':'Paste your issued link to enable copying.';
  all('.kit').forEach(k=>{
    const area=k.querySelector('textarea'),btn=k.querySelector('button'),msg=k.querySelector('.out');
    area.value=area.defaultValue.replace('[your issued link]',valid?raw:'[your issued link]');
    btn.disabled=!valid;btn.style.opacity=valid?'1':'.48';msg.textContent='';
    btn.onclick=()=>{if(valid)copy(area.value,msg)};
  });
 }
 input.oninput=update;update();
 const deep=()=>{const k=document.getElementById(location.hash.slice(1));if(k?.classList.contains('kit')){k.open=true;k.scrollIntoView()}};
 deep();window.addEventListener('hashchange',deep);
}
