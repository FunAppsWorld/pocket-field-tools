'use strict';
const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve(process.argv[2]||'three-sessions');
const parent=path.resolve(__dirname,'../pattern-book');
const apps=require(path.join(parent,'apps.json'));
const tracks=['a','b','c'].flatMap(part=>require('./batch-'+part+'.json'));
const eventApps=new Set(require('./apple-events.json').map(event=>String(event.id)));
const samples=['business','games','groups','home'].flatMap(key=>require(path.join(parent,key+'.json')));
const base='https://funappsworld.github.io/pocket-field-tools/three-sessions/';
const activities='https://funappsworld.github.io/pocket-field-tools/pattern-book/';
const groups={admin:'Work & logistics',games:'Music & games',home:'Home & relationships',routine:'Everyday routines',learning:'Learning & puzzles',reflect:'Faith & reflection',focus:'Focus & attention'};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escape;
const file=(f,s)=>fs.writeFileSync(path.join(out,f),s);
const store=(u,ct='plan-web')=>u+'?pt=129123876&ct='+ct+'&mt=8';
if(tracks.length!==apps.length||new Set(tracks.map(x=>x.id)).size!==apps.length)throw Error('Catalog mismatch');
fs.mkdirSync(out,{recursive:true});
for(const name of ['planner.css','planner.js'])fs.copyFileSync(path.join(__dirname,name),path.join(out,name));
function frame({title,desc,url,image,app,content}) {
 const social=base+'cards/'+image+'.png';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#10273a"><title>'+e(title)+'</title><meta name="description" content="'+e(desc)+'"><meta name="robots" content="max-image-preview:large"><link rel="canonical" href="'+url+'"><meta property="og:type" content="website"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(desc)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+social+'"><meta name="twitter:card" content="summary_large_image">'+(app?'<meta name="apple-itunes-app" content="app-id='+app.id+'">':'')+'<link rel="stylesheet" href="planner.css"><script src="planner.js" defer></script></head><body><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="./"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>Three Sessions</a><a href="./#plans">Browse plans</a></header><main id="main">'+content+'</main><footer><span>Honest Little Apps</span><a href="../pattern-book/apps.html">App Store directory</a></footer></body></html>';
}
const cards=[];
const completed=[];
for(const app of apps){
 const t=tracks.find(x=>String(x.id)===String(app.id));
 if(!t||t.sessions.length!==3||new Set(t.sessions.map(x=>x.slug)).size!==3)throw Error('Missing track '+app.name);
 const sessions=t.sessions.map(s=>{
   if(!samples.some(a=>a.slug===s.slug&&String(a.id)===String(app.id))||!Number.isInteger(s.min)||s.min<2||s.min>15)throw Error('Invalid session '+s.slug);
   return {...s,activity:activities+s.slug+'.html'};
 });
 const short=app.name.split(':')[0],page=app.slug+'.html',total=sessions.reduce((n,s)=>n+s.min,0);
 const data={id:app.id,slug:app.slug,us:app.us,ca:app.ca,sessions};
 const rows=sessions.map((s,i)=>'<li data-session><div class="slot">Session '+(i+1)+' · '+s.min+' min<time></time></div><div class="session-text"><h3>'+e(s.name)+'</h3><p>'+e(s.task)+'</p><a href="'+s.activity+'">Open activity</a><a data-google hidden target="_blank" rel="noopener">Add to Google Calendar</a></div></li>').join('');
 const tools='<section id="tools" class="planner" hidden><h2>Set your schedule</h2><form id="settings" class="controls"><label>Start date<input type="date" name="start" required></label><label>Local time<input type="time" name="time" required></label><label>Spacing<select name="spacing"><option value="1">Every day</option><option value="3" selected>Every three days</option><option value="7">Every week</option></select></label></form><div class="actions"><button id="export-plan" type="button">Save three calendar events</button><button id="share-plan" class="light" type="button">Copy schedule link</button></div><p class="small" id="zone"></p><p class="small">Open the .ics file in your calendar, or add individual sessions to Google Calendar below.</p><p role="status" class="status" id="status"></p><input id="share-manual" aria-label="Schedule link" readonly hidden></section>';
 const hero='<div class="hero"><div><span class="kicker">'+e(groups[app.g])+' · '+total+' min total</span><h1>'+e(t.title)+'</h1><p>'+e(t.hook)+'</p><div class="heroLinks"><a class="button" href="#sessions">Start the first session</a><a class="secondary" data-store href="'+e(store(app.us))+'">View '+e(short)+' for iPhone</a></div></div><div class="photo"><img src="'+e(app.screens[0])+'" alt="'+e(app.name)+' App Store preview" width="600" height="1300"></div></div>';
 const visit='<section class="visit"><h2>Continue in '+e(short)+'</h2><p>'+e(app.job)+'</p><div class="heroLinks"><a class="button" data-store href="'+e(store(app.us))+'">U.S. App Store</a><a data-store href="'+e(store(app.ca))+'">Canadian App Store</a></div></section>';
 const events=eventApps.has(String(app.id))?'<p><a href="'+e(store(app.us,'plan-events')+'#appEvents')+'">Check '+e(short)+' events on the U.S. App Store</a></p>':'';
 const content=hero+tools+'<section class="sessions" id="sessions"><h2>Your three sessions</h2><ol>'+rows+'</ol></section>'+visit.replace('</section>',events+'</section>')+'<script type="application/json" id="plan-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
 file(page,frame({title:t.title+' | '+short+' practice plan',desc:t.hook+' Three short sessions you can try in a browser or add to your calendar.',url:base+page,image:app.slug,app,content}));
 cards.push('<li data-track="'+e(app.g)+'"><small>'+e(groups[app.g])+' · '+e(short)+'</small><h3><a href="'+page+'">'+e(t.title)+'</a></h3><p>'+e(t.hook)+'</p><span>3 sessions · '+total+' minutes</span></li>');
 completed.push({app:app.name,id:app.id,page,total});
}
const intro='<div class="hero"><div><span class="kicker">Free practice plans</span><h1>Pick one thing to practise.</h1><p>Three short sessions, each with something to do. Catch a train announcement, sketch a four-beat tune or check a missing shift. Start here or put it on your calendar.</p><div class="heroLinks"><a class="button" href="#plans">Find a plan</a><a class="secondary" href="echomallow-english-listening.html">Try the listening plan</a></div></div><img class="poster" src="cards/cover.png" alt="Three short sessions laid out across a week" width="1000" height="1250"></div>';
const directory='<section class="directory" id="plans"><h2>Choose a practice plan</h2><div class="controls"><label>Search plans<input type="search" id="finder" placeholder="Try music, number bonds or parking"></label><label>Topic<select id="topic"><option value="">All topics</option>'+Object.entries(groups).map(([v,n])=>'<option value="'+v+'">'+e(n)+'</option>').join('')+'</select></label></div><p id="found" aria-live="polite" class="small">49 plans</p><ul class="tracks">'+cards.join('')+'</ul></section>';
file('index.html',frame({title:'Three Sessions | Short practice plans for learning, work and home',desc:'Choose from 49 free three-session plans and 147 hands-on tasks. Try a session, set dates, and save a schedule for your calendar.',url:base,image:'cover',content:intro+directory}));
const urls=[base,...completed.map(x=>base+x.page)];
file('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'</urlset>');
console.log(completed.length+' app plans, '+completed.length*3+' sessions, '+urls.length+' canonical URLs');
