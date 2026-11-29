(() => {
  if(new URLSearchParams(location.search).get('via')!=='bookmarks')return;
  function tag(a){
    if(!a)return;
    const u=new URL(a.href,location.href);
    if(u.hostname!=='apps.apple.com'||!u.pathname.match(/\/id\d+\/?$/)||u.searchParams.get('pt')!=='129123876')return;
    u.searchParams.set('ct','bk-tool');a.href=u.href;
  }
  function links(){document.querySelectorAll('a[href*="apps.apple.com"]').forEach(tag);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',links);else links();
  window.addEventListener('pageshow',links);
  for(const event of ['pointerdown','click','contextmenu'])document.addEventListener(event,e=>tag(e.target.closest?.('a[href]')),true);
})();
