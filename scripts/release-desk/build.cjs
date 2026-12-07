'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const folder = path.join(root, 'release-desk');
const base = 'https://funappsworld.github.io/pocket-field-tools/';
const page = base + 'release-desk/';
const topics = { admin:'Work, money & planning', focus:'Focus & attention', learning:'Learning & logic', games:'Games & music', reflect:'Faith & reflection', home:'Home & relationships', routine:'Personal routines', other:'Other releases' };
const genreTopics = { Education: 'learning', Games: 'games', Music: 'games' };
const xml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = name => JSON.parse(fs.readFileSync(name,'utf8'));
const output = (name, content) => fs.writeFileSync(path.join(folder,name),content);
const niceDate = iso => new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(iso));
const campaign = (id,code) => 'https://apps.apple.com/us/app/id'+id+'?pt=129123876&ct='+code+'&mt=8';
function timestamp(value) {
  const t = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(t) && t <= Date.now()+86400000 ? new Date(t).toISOString() : null;
}
function collect(rows, catalog, previous, demos) {
  const listed = new Map(catalog.map(x=>[String(x.id),x]));
  const artists = new Set(rows.filter(x=>listed.has(String(x.trackId))).map(x=>x.artistId).filter(Boolean));
  if(artists.size!==1) throw Error('Cannot establish one publisher from the known app IDs');
  const publisher = [...artists][0];
  const events = new Map(previous.map(x=>[x.key,x]));
  const present = new Map();
  for(const r of rows){
    const id = String(r.trackId);
    if(!r.trackName || !/^\d+$/.test(id) || r.artistId!==publisher || r.wrapperType!=='software') continue;
    const launched = timestamp(r.releaseDate), revised = timestamp(r.currentVersionReleaseDate);
    if(!launched) continue;
    const meta = { id, name:r.trackName, group:listed.get(id)?.g || genreTopics[r.primaryGenreName] || 'other', task:demos[id]?.task || '', path:demos[id]?.path || '' };
    present.set(id, meta);
    const first = { ...meta, key:'first-'+id, kind:'First release', date:launched, version:'', notes:'' };
    events.set(first.key,first);
    if(revised && r.version && (new Date(revised)-new Date(launched)>86400000 || (revised>launched && !/^1(?:\.0)*$/.test(r.version)))){
      const item = {...meta, key:'v-'+id+'-'+String(r.version).replace(/[^a-zA-Z0-9.-]/g,'-'), kind:'Version update', date:revised, version:String(r.version),notes:String(r.releaseNotes || '').trim()};
      events.set(item.key,item);
    }
  }
  const missing = catalog.filter(r=>!present.has(String(r.id)));
  if(missing.length) throw Error('Incomplete official response for '+missing.map(x=>x.name).join(', '));
  return [...events.values()].filter(e=>present.has(e.id)).map(e=>({...e,...present.get(e.id)})).sort((a,b)=>b.date.localeCompare(a.date)||a.key.localeCompare(b.key));
}
function action(e,origin){
  const trial=e.path?'<a href="'+xml(base+e.path+'?via=release')+'">'+xml(e.task)+'</a>':'';
  return [trial,'<a href="'+xml(campaign(e.id,origin))+'">View '+xml(e.name.split(':')[0])+' on the U.S. App Store</a>'].filter(Boolean).join(' <span aria-hidden="true">·</span> ');
}
function content(e){
  return e.kind==='First release' ? 'First listed on the U.S. App Store.' : (e.notes || 'The publisher did not supply a description for this version.');
}
function feed(events,key,title){
  const url=page+(key==='all'?'feed.xml':key+'.xml');
  const lines=events.map(e=>{
    const label=e.name+' — '+(e.version?'version '+e.version:'first release');
    const description='<p>'+xml(content(e)).replace(/\n/g,'<br>')+'</p><p>'+action(e,'rd-feed')+'</p>';
    return '<item><title>'+xml(label)+'</title><link>'+page+'#'+e.key+'</link><guid isPermaLink="false">honestlittleapps-release-'+e.key+'</guid><pubDate>'+new Date(e.date).toUTCString()+'</pubDate><category>'+xml(topics[e.group])+'</category><description>'+xml(description)+'</description></item>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+xml('Honest Little Apps · '+title)+'</title><link>'+page+'</link><description>'+xml('iPhone app launches and publisher version notes. '+title+'.')+'</description><language>en-us</language><atom:link href="'+xml(url)+'" rel="self" type="application/rss+xml"/>'+lines.join('\n')+'</channel></rss>\n';
}
function render(events){
  fs.mkdirSync(folder,{recursive:true});
  const groups=Object.keys(topics).filter(g=>events.some(e=>e.group===g));
  const distinct=new Set(events.map(e=>e.id)).size;
  const menu=[['all','Every topic'],...groups.map(g=>[g,topics[g]])];
  const rssFile=g=>g==='all'?'feed.xml':g+'.xml';
  const options=menu.map(([g,n])=>'<option value="'+g+'">'+xml(n)+'</option>').join('');
  const cards=events.map(e=>'<article id="'+e.key+'" data-group="'+e.group+'" data-kind="'+(e.version?'update':'first')+'"><div class="stamp"><time datetime="'+e.date+'">'+niceDate(e.date)+'</time><span>'+xml(topics[e.group])+'</span></div><div><p class="kind">'+(e.version?'Version '+xml(e.version):'First release')+'</p><h2>'+xml(e.name)+'</h2><p class="notes">'+xml(content(e))+'</p><p class="actions">'+action(e,'rd-board')+' <span aria-hidden="true">·</span> <a href="apps/'+e.id+'.xml" type="application/rss+xml">Follow this app via RSS</a></p></div></article>').join('\n');
  const appFeeds=new Map();
  for(const event of events){const history=appFeeds.get(event.id)||[];history.push(event);appFeeds.set(event.id,history);}
  fs.mkdirSync(path.join(folder,'apps'),{recursive:true});
  for(const [id,history] of appFeeds)output('apps/'+id+'.xml',feed(history,'apps/'+id,history[0].name));
  const feeds=menu.map(([g,n])=>'<li><a type="application/rss+xml" href="'+rssFile(g)+'">'+xml(n)+'</a></li>').join('');
  const title='iPhone app releases and version notes | Honest Little Apps';
  output('index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><meta name="description" content="See when Honest Little Apps launched on iPhone, read what changed and follow only the app releases you care about."><link rel="canonical" href="'+page+'"><link rel="alternate" type="application/rss+xml" title="Honest Little Apps releases" href="'+page+'feed.xml"><link rel="stylesheet" href="desk.css"><script src="desk.js" defer></script></head><body><header><a href="../">Pocket Field Tools</a><a href="../apps.html">App directory</a></header><main><section class="intro"><div><p class="eyebrow">Honest Little Apps</p><h1>Release desk</h1><p>See what changed before you install. Browse publisher notes and first release dates for '+distinct+' iPhone apps, or follow a single topic.</p></div><aside><h2>Follow releases</h2><p>Paste a feed into your RSS reader. Choose your topics individually or <a href="subscriptions.opml" download>import the topic feeds together</a>.</p><details><summary>Choose a feed</summary><ul>'+feeds+'</ul></details></aside></section><form id="filters" hidden><label>Topic<select id="topic">'+options+'</select></label><label>Show<select id="kind"><option value="all">All releases</option><option value="first">First releases</option><option value="update">Version updates</option></select></label><p><a id="active-feed" href="feed.xml">Follow every topic via RSS</a></p></form><p id="count" role="status"></p><div id="timeline">'+cards+'</div><p id="empty" hidden>No entries match this combination. Choose another topic or release type.</p></main><footer><p>Dates and version notes come from Apple’s U.S. listing. The archive begins with each app’s first release and the latest version Apple supplied when monitoring began. It adds later versions as they are observed.</p><a href="feed.xml">All releases RSS</a></footer></body></html>');
  for(const [g,n] of [['all','Every topic'],...Object.entries(topics)])output(rssFile(g),feed(g==='all'?events:events.filter(e=>e.group===g),g,n));
  output('subscriptions.opml','<?xml version="1.0" encoding="UTF-8"?><opml version="2.0"><head><title>Honest Little Apps topic feeds</title></head><body>'+menu.filter(([g])=>g!=='all').map(([g,n])=>'<outline text="'+xml(n)+'" title="'+xml(n)+'" type="rss" xmlUrl="'+page+rssFile(g)+'" htmlUrl="'+page+'?topic='+g+'"/>').join('')+'</body></opml>\n');
  output('archive.json',JSON.stringify(events,null,2)+'\n');
}
async function lookup(params){
  const url = new URL('https://itunes.apple.com/lookup');
  for(const [k,v] of Object.entries({...params,country:'us'}))url.searchParams.set(k,v);
  for(let n=0;n<3;n++){
    try{const r=await fetch(url,{headers:{Accept:'application/json','User-Agent':'HonestLittleAppsReleaseDesk/1.0'},signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(!Array.isArray(j.results))throw Error('Missing Apple results');return j.results;}
    catch(e){if(n===2)throw e;await new Promise(done=>setTimeout(done,2000*(n+1)));}
  }
}
async function main(){
  const catalog=json('scripts/app-fit/catalog.json'),demos=json('scripts/release-desk/demos.json');
  const rows=[];
  for(let i=0;i<catalog.length;i+=20)rows.push(...await lookup({id:catalog.slice(i,i+20).map(x=>x.id).join(',')}));
  const known=new Set(catalog.map(x=>String(x.id)));const artists=new Set(rows.filter(x=>known.has(String(x.trackId))).map(x=>x.artistId).filter(Boolean));
  if(artists.size===1)rows.push(...await lookup({id:[...artists][0],entity:'software',limit:'200'}));
  const prev=fs.existsSync(path.join(folder,'archive.json'))?json(path.join(folder,'archive.json')):[];
  const result=collect(rows,catalog,prev,demos);
  if(!result.length)throw Error('Empty release desk');
  render(result);
  console.log('Verified '+new Set(result.map(e=>e.id)).size+' public app listings; '+result.length+' release records.');
}
module.exports={collect,render,feed};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
