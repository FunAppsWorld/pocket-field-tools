const q=s=>document.querySelector(s);
const code=q('#code');
if(code){
 q('#game').onsubmit=e=>{
 e.preventDefault();
 const v=code.value.trim();
 const n=Array.from(v).filter((v,i)=>v==='5823'[i]).length;
 q('#result').textContent=!/^\d{4}$/.test(v)?'Enter all four digits.':n===4?'Unlocked! Read the key to see where each listener appears.':n+' of 4 in the right place. Check the order, then try again.';
 if(n===4)q('#key').open=true;
 };
}
if(q('#save'))q('#save').onclick=()=>{
 const v=Array.from(document.querySelectorAll('textarea')).map(t=>t.value.trim());
 if(v.every(a=>!a)){q('#result').textContent='Add a line before saving.';return}
 const date=q('#when').value;
 const data=['Dear future me,',...v.filter(Boolean),'With love, Dad',date?'Open on '+date:'Open one year from today.'].join('\n\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));link.download='my-letter.txt';
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),5000);q('#result').textContent='Check your downloads for my-letter.txt.';
};
document.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{
 const p=b.previousElementSibling;try{await navigator.clipboard.writeText(p.textContent);b.nextElementSibling.textContent='Copied.'}catch{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);b.nextElementSibling.textContent='Select Copy on your device.'}
});
