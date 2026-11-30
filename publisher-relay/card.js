
(() => {
 const appId=new URLSearchParams(location.search).get('app');
 const source=/^\d{10}$/.test(appId??'') ? window.RELAY_APPS[appId] : undefined;
 const root=document.querySelector('main');
 if(!source){root.textContent='Choose an app from the App Preview Relay catalog.';return;}
 const make=(tag,t,cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e;};
 const link=(url,t,cls='app-link')=>{const a=make('a',t,cls);a.href=url;a.target='_blank';a.rel='noopener';return a;};
 const wrap=make('article','','app'),row=make('div','','row');
 const us=new URL(source.us),ca=new URL(source.ca);
 us.searchParams.set('ct','fw-rly-embed-us');ca.searchParams.set('ct','fw-rly-embed-ca');
 row.append(link(source.trialUrl,'Try the browser preview'),link(us.href,'U.S. App Store','button'),link(ca.href,'Canada'));
 wrap.append(make('p',source.question,'question'),make('h3',source.name),make('p',source.desc),row);
 root.replaceChildren(wrap);
})();
