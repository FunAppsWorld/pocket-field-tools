'use strict';
const pageURL = new URL(location.href);
const channels = ['kurs','teilen','blog','pinterest','empfehlung','profil','werkzeug'];
const incoming = pageURL.searchParams.get('via');
const source = channels.includes(incoming) ? incoming : 'web';
document.querySelectorAll('a[data-store]').forEach(link => {
  const target = new URL(link.href);
  target.searchParams.set('ct', 'deu-' + source + '-' + link.dataset.store);
  link.href = target.href;
});
document.querySelectorAll('a[data-intern]').forEach(link => {
  if(source === 'web') return;
  const target = new URL(link.href);
  target.searchParams.set('via',source);
  link.href=target.href;
});
document.querySelectorAll('.activity').forEach(article => {
  const feedback = article.querySelector('.feedback');
  const choices = article.querySelectorAll('.choice');
  choices.forEach(button => button.addEventListener('click', () => {
    choices.forEach(other => other.setAttribute('aria-pressed',String(other === button)));
    const correct = button.dataset.right === '1';
    feedback.textContent = (correct ? 'Richtig. ' : 'Die Lösung ist „' + article.querySelector('[data-right="1"]').textContent + '“. ') + article.dataset.why;
  }));
});
document.querySelectorAll('[data-say]').forEach(button => {
  if(!('speechSynthesis' in window)) { button.hidden=true;return; }
  button.hidden=false;
  button.addEventListener('click',() => {
    speechSynthesis.cancel();
    const sentence=new SpeechSynthesisUtterance(button.dataset.say);
    sentence.lang='en-GB';sentence.rate=.85;speechSynthesis.speak(sentence);
  });
});
document.querySelectorAll('button[data-share]').forEach(button => button.addEventListener('click', async() => {
  const address=new URL(location.pathname,location.origin);address.searchParams.set('via','teilen');address.hash=button.dataset.share;
  const message=button.parentElement.querySelector('output');
  try {
    if (navigator.share) { await navigator.share({title:button.dataset.title,url:address.href}); return; }
    await navigator.clipboard.writeText(address.href);message.textContent='Link kopiert.';
  } catch(error) { if(error.name!=='AbortError') message.textContent=address.href; }
}));
