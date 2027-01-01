(() => {
'use strict';
const form=document.querySelector('.panel'), el=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const campaigns={sheets:'oc-sheets',workbook:'oc-workbook',share:'oc-share',club:'oc-photo-club',template:'oc-template',hub:'oc-hub',github:'oc-github',guide:'oc-guide'};
const via=Object.hasOwn(campaigns,query.get('via'))?query.get('via'):null;
const privateExample=form?.hasAttribute('data-private-example');
const scopedCampaign=privateExample?form.dataset.appCampaign:null;
function tagged(raw){const u=new URL(raw,location.href);if(via)u.searchParams.set('via',via);return u.href}
if(via){
 document.querySelectorAll('[data-route]').forEach(a=>a.href=tagged(a.href));
 document.querySelectorAll('[data-store]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct',via==='share'&&scopedCampaign?scopedCampaign+'Share'+(a.dataset.region||'').toUpperCase():campaigns[via]);a.href=u.href});
}
if(via==='club')document.querySelectorAll('[data-region="gb"]').forEach(a=>a.parentElement.prepend(a));
function calculate(node,values){
 if(typeof node==='number')return values[node];
 const [op,...args]=node;
 if(op==='n')return args[0];
 if(op==='IF')return calculate(args[calculate(args[0],values)?1:2],values);
 const nums=args.map(x=>calculate(x,values)),[a,b]=nums;
 switch(op){
 case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '^':return a**b;
 case '=':return a===b;case '>=':return a>=b;case '<=':return a<=b;case '<':return a<b;case '>':return a>b;
 case 'MAX':return Math.max(...nums);case 'MIN':return Math.min(...nums);case 'ABS':return Math.abs(a);
 case 'SUM':return nums.reduce((s,n)=>s+n,0);case 'INT':return Math.floor(a);case 'MOD':return a-b*Math.floor(a/b);
 case 'ROUND':case 'ROUNDUP':case 'ROUNDDOWN':{
 const scale=10**b,positive=Math.abs(a)*scale;
 const rounded=op==='ROUND'?Math.round(positive+Number.EPSILON):op==='ROUNDUP'?Math.ceil(positive):Math.floor(positive);
 return Math.sign(a)*rounded/scale;
 }
 default:throw new Error('Unknown formula');
 }
}
if(form){
 const m=JSON.parse(el('model').textContent),fields=Array.from(form.querySelectorAll('[data-field]')),out=Array.from(form.querySelectorAll('[data-out]')),note=form.querySelector('.feedback');
 const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
 const valid=(x,f)=>Number.isInteger(x)&&x>=Number(f.min)&&x<=Number(f.max);
 const v=query.get('v');if(v&&v.length<100){const parts=v.split(',');if(parts.length===fields.length && parts.every((x,i)=>/^-?\d+$/.test(x)&&valid(Number(x),fields[i])))fields.forEach((f,i)=>f.value=parts[i]);}
 function values(){return fields.map(f=>f.value.trim()===''?NaN:f.valueAsNumber)}
 function draw(){
  const vals=values(),bad=fields.findIndex((f,i)=>!valid(vals[i],f));
  fields.forEach((f,i)=>f.setAttribute('aria-invalid',String(!valid(vals[i],f))));
  note.textContent=bad<0?'':'Enter a whole number from '+fields[bad].min+' to '+fields[bad].max+' for '+fields[bad].closest('label').firstElementChild.textContent+'.';
  out.forEach((o,i)=>o.textContent=bad<0?fmt.format(calculate(m.exprs[i],vals)):'—');
  form.querySelector('[data-share]').disabled=bad>=0&&!privateExample;return bad<0;
 }
 fields.forEach(f=>f.addEventListener('input',()=>{form.querySelector('.message').replaceChildren();draw()}));
 form.querySelector('[data-reset]').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=m.values[i]);form.querySelector('.message').replaceChildren();draw()});
 form.querySelector('[data-share]').addEventListener('click',async()=>{
  if(!draw()&&!privateExample)return;
  const url=new URL(m.slug+'.html',location.href);url.searchParams.set('via','share');if(!privateExample)url.searchParams.set('v',values().join(','));
  const msg=form.querySelector('.message');msg.replaceChildren();
  if(navigator.share){try{await navigator.share({url:url.href,title:document.title});return}catch(e){if(e.name==='AbortError'&&!privateExample)return}}
  try{await navigator.clipboard.writeText(url.href);msg.textContent=privateExample?'Copied the public example. Your job numbers were not included.':'Copied a link with these numbers.'}
  catch{const input=document.createElement('input');input.readOnly=true;input.value=url.href;input.setAttribute('aria-label',privateExample?'Copy the public example without your numbers':'Copy this example link');msg.append(input);input.select()}
 });draw();
}
if(el('search')){
 const models=JSON.parse(el('all-models').textContent),search=el('search');
 search.addEventListener('input',()=>{
 const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);el('topics').hidden=!!words.length;el('search-results').hidden=!words.length;
 const root=el('matches');root.replaceChildren();if(!words.length)return;
 const found=models.filter(m=>words.every(w=>m.join(' ').toLowerCase().includes(w)));
 el('count').textContent=found.length===0?'No matches. Try another word.':found.length+' matching '+(found.length===1?'calculator':'calculators');
 for(const [name,lead,slug] of found){const a=document.createElement('a'),s=document.createElement('strong'),p=document.createElement('span');a.href=tagged(slug+'.html');a.className='tile';s.textContent=name;p.textContent=lead;a.append(s,p);root.append(a)}
 });
}
})();
