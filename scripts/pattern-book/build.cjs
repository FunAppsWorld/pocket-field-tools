'use strict';
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const out = path.resolve(process.argv[2] || path.join(here,'dist'));
const room = process.argv[3] && path.resolve(process.argv[3]);
const read = file => JSON.parse(fs.readFileSync(path.join(here,file),'utf8').replace(/^\uFEFF/,''));
const apps = read('apps.json');
const items = ['business','games','groups','home'].flatMap(n=>read(n+'.json'));
const site = 'https://funappsworld.github.io/pocket-field-tools/pattern-book/';
const live = site+'live/';
const groupNames = {admin:'Work & logistics',focus:'Focus & attention',learning:'Learning & logic',games:'Games & music',reflect:'Faith & reflection',home:'Home & relationships',routine:'Everyday routines'};
const kindNames = {pick:'Choose an answer',order:'Put in order',match:'Match the pairs',write:'Make a draft'};
const getApp = id=>apps.find(a=>a.id===id);
const file = (dir,name,body)=>{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,name),body);};
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline = v=>JSON.stringify(v).replace(/</g,'\\u003c');
const route = t=>t.slug+'.html';
const appFile = a=>'app-'+a.slug+'.html';
const market = (a,region,campaign)=>a[region]+'?pt=129123876&ct='+campaign+'&mt=8';
const appLink = (a,region,tag,text,cls='')=>'<a data-market="'+region+'" class="'+cls+'" href="'+esc(market(a,region,tag))+'">'+esc(text)+'</a>';
const groups = Object.keys(groupNames);
const gClass = g=>'g-'+g;
const appItems = a=>items.filter(x=>x.id===a.id);
function validate() {
  if(items.length!==200 || apps.length!==49 || new Set(items.map(x=>x.slug)).size!==items.length)throw Error('Unexpected catalog size or duplicate route');
  for(const t of items){
    if(!getApp(t.id)||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.slug)||!kindNames[t.kind]||['title','hook','task','note','cta'].some(k=>!t[k]?.trim()))throw Error('Invalid activity '+t.slug);
    if(t.kind==='write'){if(t.data.fields?.length!==3||!t.data.fields.every((f,i)=>f.length===2&&t.data.template.includes('{'+i+'}')))throw Error('Draft fields '+t.slug);}
    else if(t.kind==='match'){if(t.data.length<3||new Set(t.data.map(v=>v[1])).size!==t.data.length)throw Error('Match '+t.slug);}
    else if(t.data.length<3||new Set(t.data).size!==t.data.length)throw Error('Choices '+t.slug);
  }
  for(const a of apps)if(appItems(a).length<4||!a.us.startsWith('https://apps.apple.com/us/')||!a.ca.startsWith('https://apps.apple.com/ca/'))throw Error('Incomplete app '+a.id);
}
function layout({title,desc,url,image,group='admin',main,schema,mode='book',script='',assets='./'}) {
  const start=mode==='room'?live:site;
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+esc(url)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url)+'"><meta property="og:type" content="website">'+(image?'<meta property="og:image" content="'+esc(image)+'"><meta name="twitter:card" content="summary_large_image">':'')+'<meta name="theme-color" content="#18252c"><link rel="stylesheet" href="'+assets+'pattern.css">'+(schema?'<script type="application/ld+json">'+inline(schema)+'</script>':'')+'</head><body class="'+gClass(group)+'"><a class="skip" href="#main">Skip to content</a><header><nav aria-label="Main"><a class="brand" href="'+start+'"><b aria-hidden="true">▦</b> Pattern Book'+(mode==='room'?' Live':'')+'</a><div><a href="'+site+'index.html#topics">Topics</a><a href="'+site+'apps.html">All apps</a></div></nav></header><main id="main">'+main+'</main><footer><div>Honest Little Apps</div><a href="'+site+'apps.html">App Store directory</a><a href="'+site+'">All activities</a></footer>'+script+'</body></html>';
}
function crumb(label,url){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Pattern Book',item:site},{'@type':'ListItem',position:2,name:label,item:url}]};}
function screen(a,n=0) {const shots=a.screens.filter(x=>x.startsWith('https://'));return shots.length?shots[n%shots.length]:null;}
function tiles(list) {return '<ul class="tiles">'+list.map(t=>{const a=getApp(t.id);return '<li class="'+gClass(a.g)+'"><a href="'+route(t)+'"><span>'+esc(kindNames[t.kind])+'</span><strong>'+esc(t.title)+'</strong><small>'+esc(a.name.split(':')[0])+'</small></a></li>';}).join('')+'</ul>';}
function example(t){const data=t.data;if(t.kind==='write')return '<p class="sample">'+esc(data.template.replace(/\{(\d)\}/g,(s,i)=>data.fields[i][1]))+'</p>';if(t.kind==='order')return '<ol>'+data.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol>';if(t.kind==='match')return '<dl>'+data.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>';return '<p><strong>'+esc(data[0])+'</strong></p>';}
function activity(t){
  const a=getApp(t.id),props=appItems(a),n=props.indexOf(t),pic=screen(a,n),url=site+route(t);
  const main='<div class="crumb"><a href="index.html">Activities</a> / <a href="'+a.g+'.html">'+esc(groupNames[a.g])+'</a></div><div class="spread"><article><div class="sectiontag">'+esc(kindNames[t.kind])+'</div><h1>'+esc(t.title)+'</h1><p class="lead">'+esc(t.hook)+'</p><section class="bench" aria-labelledby="prompt"><h2 id="prompt">Try it</h2><p class="question">'+esc(t.task)+'</p><div id="exercise"></div><noscript><p>The worked example below is available without JavaScript.</p></noscript></section><details class="solution"><summary>'+(t.kind==='write'?'Read a sample draft':'See the answer and reasoning')+'</summary>'+example(t)+'<p>'+esc(t.note)+'</p></details><div id="share" hidden><button type="button" class="quiet" id="share-link">Copy activity link</button> <span id="share-status" role="status"></span></div></article><aside class="app-panel"><p class="sectiontag">On iPhone</p>'+(pic?'<figure><img src="'+esc(pic)+'" alt="Official App Store screenshot for '+esc(a.name)+'" width="600" height="1300"></figure>':'')+'<h2>'+esc(a.name)+'</h2><p>'+esc(t.cta)+'</p>'+appLink(a,'us','pb-web','View on the U.S. App Store','primary')+appLink(a,'ca','pb-web','Canadian App Store','canada')+'</aside></div><section class="lower"><h2>More with '+esc(a.name.split(':')[0])+'</h2>'+tiles(props.filter(x=>x!==t))+'<p><a href="'+appFile(a)+'">All '+esc(a.name.split(':')[0])+' activities and store links</a></p></section>';
  return layout({title:t.title+' | Pattern Book',desc:t.hook,url,image:pic,group:a.g,main,schema:crumb(t.title,url),script:'<script id="model" type="application/json">'+inline(t)+'</script><script src="activity.js" defer></script>'});
}
function listPage(title,desc,url,main,pic,g='admin'){return layout({title:title+' | Pattern Book',desc,url,main,image:pic,group:g,schema:crumb(title,url)});}
function writePages() {
  const head=apps.slice(0,12);
  for(const t of items)file(out,route(t),activity(t));
  for(const g of groups){
    const group=items.filter(t=>getApp(t.id).g===g);
    const intro='Choose a '+groupNames[g].toLowerCase()+' activity. Each opens with a specific task, an example and a related iPhone app.';
    file(out,g+'.html',listPage(groupNames[g]+' activities',intro,site+g+'.html','<div class="crumb"><a href="index.html">Pattern Book</a> / Topics</div><h1>'+esc(groupNames[g])+'</h1><p class="lead">'+esc(intro)+'</p>'+tiles(group),screen(getApp(group[0].id)),g));
  }
  for(const a of apps){
    const list=appItems(a);const name=esc(a.name);const store=appLink(a,'us','pb-shelf','U.S. App Store','primary')+appLink(a,'ca','pb-shelf','Canadian App Store','canada');
    file(out,appFile(a),listPage(a.name+' activities and App Store links',a.job,site+appFile(a),'<div class="crumb"><a href="apps.html">App directory</a> / '+esc(groupNames[a.g])+'</div><h1>'+name+'</h1><p class="lead">'+esc(a.job)+'</p>'+store+'<h2>Try an activity</h2>'+tiles(list),screen(a),a.g));
  }
  const appMenu = segment=>'<ul class="app-list">'+segment.map(a=>'<li><a href="'+appFile(a)+'">'+esc(a.name)+'</a><small>First released '+esc(a.date.slice(0,10))+'</small><div>'+appLink(a,'us','pb-shelf','US')+' · '+appLink(a,'ca','pb-shelf','Canada')+'</div></li>').join('')+'</ul>';
  const directory='<div class="crumb"><a href="index.html">Pattern Book</a> / Directory</div><h1>49 iPhone apps</h1><p class="lead">Open an activity or go straight to the App Store in your country.</p><p><a href="app-store-links.csv">Download all 49 U.S. and Canadian store links</a></p><h2>Newer releases</h2>'+appMenu(head)+'<h2>Earlier releases</h2>'+appMenu(apps.slice(12));
  file(out,'apps.html',listPage('49 iPhone apps and their U.S. and Canadian App Store links','Browse verified storefront links and dates, starting with the 12 newest additions.',site+'apps.html',directory,screen(apps[0])));
  const featured=head.slice(0,3);const sample=featured.map(a=>appItems(a)[0]);
  const montage='<div class="covers" aria-label="From the App Store">'+featured.map((a,i)=>'<a href="'+appFile(a)+'" title="'+esc(a.name)+'"><img src="'+esc(screen(a))+'" alt="'+esc(a.name)+' App Store screenshot" width="600" height="1300"></a>').join('')+'</div>';
  const options=groups.map(g=>'<a class="topic '+gClass(g)+'" href="'+g+'.html"><strong>'+esc(groupNames[g])+'</strong><small>'+items.filter(t=>getApp(t.id).g===g).length+' activities</small></a>').join('');
  const front='<div class="hero"><div><p class="sectiontag">Honest Little Apps</p><h1>The Pattern Book</h1><p class="lead">Solve a puzzle, untangle a schedule or write the message you keep putting off. Pick one task and try it here.</p><a class="primary" href="#topics">Choose a topic</a> <a class="minor" href="apps.html">Find an app</a></div>'+montage+'</div><section class="lower"><h2>From the newest apps</h2>'+tiles(sample)+'</section><section class="lower" id="topics"><h2>Browse by topic</h2><div class="topics">'+options+'</div></section><section class="lower"><h2>Search all 200 activities</h2><label class="filter" hidden>Search by task or app<input type="search" id="find" placeholder="Try parking, chords or dinner"></label><p id="found" role="status"></p>'+tiles(items)+'</section>';
  const roomPanel='<section class="lower"><h2>Playing together?</h2><p>Pick a subject and take turns solving three challenges on one screen.</p><a class="primary" href="'+live+'">Start a group round</a> <a class="minor" href="https://github.com/FunAppsWorld/pocket-field-tools/releases/tag/pattern-book-2026-11-29">Download for offline play</a></section>';
  file(out,'index.html',layout({title:'The Pattern Book | 200 free interactive activities for work, home and play',desc:'200 short interactive activities. Build a useful message, solve a puzzle or rehearse an everyday task, then open the related iPhone app.',url:site,image:screen(getApp('6832183767')),main:front.replace('<section class="lower"><h2>Search all',roomPanel+'<section class="lower"><h2>Search all'),script:'<script src="activity.js" defer></script>'}));
  const paths=['', 'apps.html','live/', ...groups.map(g=>g+'.html'),...apps.map(appFile),...items.map(route)];
  file(out,'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+esc(site+p)+'</loc></url>').join('')+'</urlset>');
  const csv=v=>'"'+String(v).replace(/"/g,'""')+'"';
  file(out,'app-store-links.csv','\uFEFF'+[['App','Apple ID','First release (UTC)','Cohort','U.S. App Store','Canadian App Store','Activities'],...apps.map((a,i)=>[a.name,a.id,a.date.slice(0,10),i<12?'Added since 37':'Earlier',a.us,a.ca,site+appFile(a)])].map(row=>row.map(csv).join(',')).join('\r\n'));
  for(const name of ['activity.js','pattern.css','display.woff2','Archivo-OFL.txt'])fs.copyFileSync(path.join(here,name),path.join(out,name));
  if(room){
    const deck=items.filter(t=>t.kind!=='write').map(t=>({...t,app:getApp(t.id).name,g:getApp(t.id).g,us:getApp(t.id).us,ca:getApp(t.id).ca}));
    file(room,'deck.js','window.newApps='+inline(head.map(a=>a.id))+';window.roundDeck='+inline(deck)+';');
    fs.copyFileSync(path.join(here,'room.js'),path.join(room,'room.js'));
    for(const name of ['activity.js','pattern.css','display.woff2','Archivo-OFL.txt'])fs.copyFileSync(path.join(here,name),path.join(room,name));
    const main='<div class="crumb"><a href="'+site+'">Pattern Book</a> / Group play</div><h1>One screen. Three challenges.</h1><p class="lead">Choose a subject. Take turns answering out loud, then check each answer together.</p><section class="bench"><label>Round topic<select id="subject"><option value="new">Newest apps</option>'+groups.map(g=>'<option value="'+g+'">'+esc(groupNames[g])+'</option>').join('')+'<option value="all">All topics</option></select></label><button class="primary" id="begin">Start a round</button><div id="stage" aria-live="polite"></div></section><p><a href="'+site+'">Browse the 200 individual activities</a></p>';
    file(room,'index.html',layout({title:'Pattern Book Live | Free three-challenge group rounds',desc:'Play three browser challenges on one screen. Choose music, logic, work or everyday topics and check each answer together.',url:live,image:screen(getApp('6832183767')),mode:'room',main,script:'<script src="deck.js" defer></script><script src="activity.js" defer></script><script src="room.js" defer></script>'}));
    file(room,'robots.txt','User-agent: *\nAllow: /\nSitemap: '+live+'sitemap.xml\n');
    file(room,'sitemap.xml','<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+live+'</loc></url></urlset>');
  }
  console.log(JSON.stringify({activities:items.length,apps:apps.length,urls:paths.length,types:Object.fromEntries(Object.keys(kindNames).map(k=>[k,items.filter(t=>t.kind===k).length]))}));
}
validate();writePages();

