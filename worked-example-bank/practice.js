
document.documentElement.classList.add('js');
for(const card of document.querySelectorAll('[data-question]')){
 const check=card.querySelector('[data-check]'), note=card.querySelector('[role=status]'), solution=card.querySelector('details');
 check.addEventListener('click',()=>{
  const chosen=card.querySelector('input:checked');
  if(!chosen){note.textContent='Choose an answer first.';return;}
  const success=chosen.value===card.dataset.correct;
  note.textContent=success?'Correct. Here is how the numbers fit.':'Check the calculation below, then try it again.';
  solution.open=true;
 });
 card.querySelector('[data-copy]').addEventListener('click',async()=>{
  const address=new URL(location.href);address.hash=card.id;
  try{await navigator.clipboard.writeText(address.href);note.textContent='Problem link copied.';}
  catch{location.hash=card.id;note.textContent='Copy the link from your address bar.';}
 });
}
