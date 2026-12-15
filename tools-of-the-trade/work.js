const params=new URLSearchParams(location.search),via=params.get('via'),allowed=['partner','friend','desk','outlet','feed','card','clip','web'],channel=allowed.includes(via)?via:'web';
const app=document.querySelector('#store'),qr=document.querySelector('#qr');
if(app){app.href=app.href.replace('fwork26web','fwork26'+channel);qr.src=channel+'.svg'}
if(channel!=='web')document.querySelectorAll('[data-hop]').forEach(el=>{const u=new URL(el.href);u.searchParams.set('via',channel);el.href=u.href})
function choices(id,act){let box=document.querySelector('#'+id);if(!box)return;let buttons=box.querySelectorAll('button');buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'));act(i,b)})}
choices('quiz',(i,b)=>{document.querySelector('#answer').open=true;document.querySelector('#verdict').textContent=b.dataset.good==='1'?'You spotted it.':'Look again at the passage.';document.querySelector('#answer').scrollIntoView({block:'nearest'})});
choices('decision',(i,b)=>{document.querySelector('#response').textContent=b.dataset.note;document.querySelector('#response').scrollIntoView({block:'nearest'})})
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const t=b.parentNode.querySelector('textarea');t.focus();t.select();try{await navigator.clipboard.writeText(t.value);b.textContent='Copied ✓'}catch{b.textContent='Copy the selected text'}})
const share=document.querySelector('#share');if(share)share.onclick=async()=>{let url=document.querySelector('#invite').value;if(navigator.share){try{await navigator.share({text:url})}catch(e){if(e.name!=='AbortError')document.querySelector('#sharing').open=true}}else document.querySelector('#sharing').open=true}
