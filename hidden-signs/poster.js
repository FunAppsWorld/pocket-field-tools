(()=>{
const id=x=>document.getElementById(x),canonical=document.querySelector('link[rel=canonical]').href;
let referral=new URLSearchParams(location.hash.slice(1)).get('creator')||'';
let partner=/^[A-Za-z0-9_-]{2,60}$/.test(referral)&&referral!=='YOURCODE';
let page=canonical+(partner?'#creator='+referral:'');
const info=partner?'Ad · The creator earns a commission on qualifying FORGED purchases.':'From Honest Little Apps, makers of FORGED.';
if(location.search==='?embed=1'){
let style=document.createElement('style');style.textContent='header,#send,#sheet,nav,footer,.controls button[onclick],main section{display:none!important}main{padding:10px!important;margin:0 auto!important}h1{font-size:1.35rem!important;margin:6px 0!important}.grid{max-width:370px!important;margin:12px auto!important}';document.head.append(style);
let card=document.createElement('div');card.className='center';card.innerHTML='<p><a target="_blank" rel="noopener" href="'+page+'">Open full puzzle and reading ↗</a></p><small>'+info+'</small><p><a target="_blank" rel="noopener'+(partner?' sponsored':'')+'" class="btn" href="'+(partner?'https://influ.to/forged/'+referral:'https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgEmbed'+canonical.split('/').pop().split('-')[0]+'&mt=8')+'">Try FORGED Day 1 free ↗</a></p><small>Daily Bible for Men · iPhone and iPad · Days 2–90 require Premium.</small>';id('note').after(card);id('won').querySelector('a').hidden=true;card.before(id('won'));
}
if(partner){
 document.querySelectorAll('nav a[href*="-bible-nonogram.html"]').forEach(a=>a.hash='creator='+referral);const direct='https://influ.to/forged/'+referral;
 document.querySelectorAll('a[href*="apps.apple.com"]').forEach(a=>{a.href=direct;a.target='_blank';a.rel='sponsored noopener';a.insertAdjacentElement('beforebegin',Object.assign(document.createElement('small'),{textContent:info,style:'display:block'}))});
}
id('credit').textContent=info;
id('scan').href=page;
id('sheet').hidden=!partner;
let qr=qrcode(0,'M');qr.addData(page);qr.make();
id('qr').innerHTML=qr.createSvgTag(3,12);
const d=id('save');
function makeCard(){
 let el=document.createElement('canvas');el.width=1080;el.height=1500;
 const c=el.getContext('2d'),ink='#143e39',paper='#fcf7ed',gold='#ffd487';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const write=(s,x,y,size,color=ink,align='center',face='Arial')=>{c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px '+face;c.fillStyle=color;c.fillText(s,x,y)};
 rect(0,0,1080,1500,paper);rect(0,0,1080,248,ink);
 write('H I D D E N   S I G N S     /     '+document.querySelector('main small').textContent,540,63,27,gold);
 write('Can you find the picture?',540,157,72,paper,'center','Georgia');
 write('Fill each run. Leave a gap between runs. A zero means blank.',540,301,31);
 const hints=Array.from(document.querySelectorAll('.grid span')).slice(1).map(n=>n.innerHTML.replace(/<br\s*\/?>/gi,' ').trim());
 const size=98,left=246,top=505;
 for(let i=0;i<7;i++){
  hints[i].split(' ').reverse().forEach((v,j)=>write(v,left+i*size+49,top-37-j*46,37));
  write(hints[i+7],left-32,top+i*size+49,37,ink,'right');
  for(let j=0;j<7;j++)rect(left+i*size+2,top+j*size+2,94,94,'#fff');
 }
 for(let i=0;i<8;i++){rect(left+i*size-2,top-2,4,690,ink);rect(left-2,top+i*size-2,690,4,ink)}
 rect(0,1240,1080,260,ink);
 let n=qr.getModuleCount(),k=Math.floor(228/(n+8)),h=(n+8)*k,x=60,y=1370-Math.floor(h/2);
 rect(x,y,h,h,'#fff');for(let r=0;r<n;r++)for(let l=0;l<n;l++)if(qr.isDark(r,l))rect(x+(l+4)*k,y+(r+4)*k,k,k,'#000');
 write('Scan to solve or get a hint',314,1301,41,gold,'left');
 write('FORGED · Daily Bible for Men',314,1364,36,paper,'left');
 write('Day 1 free. Premium required for days 2–90.',314,1413,28,paper,'left');
 write(info,314,1463,partner?19:24,gold,'left');
 return el;
}
d.textContent='Preview & save PNG';
d.onclick=()=>{
 let box=id('cardpreview');
 if(!box){
  box=document.createElement('div');box.id='cardpreview';
  const a=document.createElement('a'),img=new Image();
  img.alt='Blank seven by seven picture puzzle with row and column clues and QR code';
  img.style.cssText='display:block;max-width:100%;width:420px;height:auto;margin:14px auto';
  a.href=img.src=makeCard().toDataURL('image/png');
  a.download='Hidden-Signs-'+canonical.split('/').pop().split('-')[0]+'.png';
  a.className='btn';a.textContent='Download PNG';
  const info=document.createElement('p');info.textContent='On a phone, you can also press and hold the image to save it.';
  const close=document.createElement('button');close.textContent='Close preview';close.onclick=()=>{box.hidden=true;d.focus()};
  box.append(img,a,close,info);d.parentElement.append(box);
 }
 box.hidden=false;box.scrollIntoView({block:'center'});
};
id('invite').onclick=async()=>{let msg=(partner?info+' ':'')+document.querySelector('h1').innerText+' Try this free 7×7 Bible picture puzzle.';try{if(navigator.share)await navigator.share({text:msg,url:page});else {await navigator.clipboard.writeText(msg+' '+page);id('invite').textContent='Copied'}}catch(e){if(e.name!=='AbortError')prompt('Copy the invitation',msg+' '+page)}};
})();