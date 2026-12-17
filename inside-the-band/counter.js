const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const clearNotice=()=>setTimeout(()=>{if($('#status'))$('#status').textContent=''},4200)
const query=new URLSearchParams(location.search)
const route=query.get('via')
const camp=({pin:'Social',sub:'Social',post:'Social',link:'Social',feed:'Web',maker:'Partner',card:'Note',message:'Note'})[route]
if(camp)all('[data-app]').forEach(a=>{let url=new URL(a.href);url.searchParams.set('ct','fgGift'+camp);a.href=url})
async function copy(button,value){
 try{await navigator.clipboard.writeText(value);$('#status').textContent='Copied. '+button.dataset.done;button.focus();clearNotice()
  const panel=$('#after-copy')
  if(button.id==='copy'&&panel&&$('#words').value===value&&!button.disabled)panel.hidden=false}
 catch{let field=$('#fallback');field.hidden=false;field.value=value;field.focus();field.select();$('#status').textContent='Select and copy the text below.'}
}
if($('#words')){
 const words=$('#words'),limit=$('#limit'),rows=$('#lines'),preview=$('#proof'),check=$('#check')
 const len=s=>Array.from(s.normalize('NFC')).length
 function render(){
  let list=words.value.split('\n'),width=limit.valueAsNumber,height=rows.valueAsNumber
  let okay=list.every(s=>s.trim()&&len(s)<=width)&&list.length<=height&&limit.validity.valid&&rows.validity.valid
  if($('#after-copy'))$('#after-copy').hidden=true
  preview.textContent=words.value||'—'
  let hints=[]
  if(!limit.validity.valid||!rows.validity.valid)hints.push('Enter a limit of 1–100 and 1–8 lines.')
  else{
   if(list.length>height)hints.push('Remove '+(list.length-height)+' extra line(s).')
   list.forEach((s,i)=>{let diff=width-len(s);hints.push('Line '+(i+1)+' · '+len(s)+' of '+width+' · '+(!s.trim()?'empty':diff<0?'cut '+(-diff):diff+' left'))})
   if(list.some(s=>s.trim()!==s))hints.push('Check spaces at the start or end.')
   if(/[^\x20-\x7E\n]/.test(words.value))hints.push('Confirm special characters with the maker.')
  }
  check.textContent=(okay?'Within the count. ':'Check the limits. ')+hints.join('  /  ')
  check.className=okay?'yes':'no';$('#copy').disabled=!okay;$('#status').textContent=''
 }
 all('#words,#lines,#limit').forEach(e=>e.oninput=render)
 all('[data-try]').forEach(b=>b.onclick=()=>{words.value=b.dataset.try.replaceAll('~','\n');render()})
 $('#copy').onclick=e=>copy(e.currentTarget,words.value);render()
}
if($('#format')){
 const selector=$('#format'),code=$('#code')
 if([...selector.options].some(x=>x.value===query.get('kit')))selector.value=query.get('kit')
 function adapt(){
  let kit=selector.selectedOptions[0],c=code.value.trim(),valid=/^[a-zA-Z0-9_-]{1,60}$/.test(c)
  $('#directions').textContent=kit.dataset.tip
  $('#preview').href=kit.dataset.path+'?via=maker'
  $('#draft').value=(valid?'Ad · I earn a commission if you subscribe to FORGED through my link or code.\n\n':'')+kit.dataset.hook+'\n\nFree inscription checker and gift reading → '+$('#preview').href+'\n\nTry the first day of FORGED for men free on iPhone or iPad. No account needed. Days 2–90 require Premium. '+(valid?'Use my link https://influ.to/forged/'+c+' or enter '+c+' in FORGED before your first purchase.':'https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgGiftPartner&mt=8')
  $('#take').disabled=!!c&&!valid
  $('#explain').textContent=valid?'Compare the generated link with the exact one issued by InfluTo before sharing.':c?'Use the code alone, not a URL.':'No affiliate credit on the Apple link. Add an issued code above for affiliate copy.'
 }
 selector.onchange=code.oninput=adapt;adapt()
 $('#take').onclick=e=>copy(e.currentTarget,$('#draft').value)
}
all('[data-note]').forEach(b=>b.onclick=async()=>{let value=b.dataset.note
 if(navigator.share){try{await navigator.share({url:value});return}catch(e){if(e.name==='AbortError')return}}
 copy(b,value)
})
if($('#filter')){
 $('#filter').oninput=e=>{let n=0;all('.tiles a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim());if(!a.hidden)n++});$('#hits').textContent=n?n+' ideas':'Try “ring”, “dad” or “watch”.'}
}
