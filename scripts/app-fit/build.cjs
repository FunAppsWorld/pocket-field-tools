const fs = require('node:fs');
const path = require('node:path');
const src = __dirname;
const snapshot = require('./store-snapshot.json');
const listings = require('./metadata.json').apps;
const catalog = require('./catalog.json');
const origin = 'https://funappsworld.github.io/pocket-field-tools/app-fit/';
const out = path.join(src,'dist');
fs.mkdirSync(out,{recursive:true});
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const groups = {
 admin:['Work, pay and everyday admin','Quote a job, book a client or check a pay stub','What landed in your inbox? ScopeBid turns an estimate into an invoice. BookingSolved handles a client asking for a time. EarnCheck is for the worker comparing shifts with a pay statement.','#2859be'],
 focus:['Focus and screen time','Choose a focus app for the moment you get stuck','Starting a task, keeping a distracting app closed and practising attention are different jobs. Pick the moment you want to change, then try the exercise beside the listing.','#08756b'],
 learning:['Learning and number puzzles','Choose a maths, listening or history activity','Can you name the parts of a circle with the labels covered? Try a diagram from Quiz My Page. For another kind of practice, make change from a coin drawer or listen for a corrected time.','#763a9d'],
 games:['Games and music','Find a puzzle or music game for your next break','Pick by the move you enjoy repeating. Trace a route, listen for a change in pitch or work out the order that makes a gate open. Try a round before choosing a game.','#9d4459'],
 reflect:['Bible study and reflection','Pick a Bible app for the next group meeting','Leading a chapter discussion? Wayfold includes guided studies of Ruth and Jonah. Following a journey? VerseInView connects places to passages. Building a daily devotional habit? FORGED starts with a free first day and Bible Basics.','#8c521a'],
 home:['Home, outings and relationships','Choose a tool for dinner, a walk or a conversation','Start with the next decision. A dinner idea helps when the pantry is open. A hiking trip note belongs with the person expecting you back. A sunset planner helps when the time to leave matters.','#087153'],
 routine:['Personal routines','Compare iPhone apps for daily routines','A medication reminder, a record to bring to an appointment and a water reminder serve different routines. Check the device, price and practice activity for the one you need.','#7e538e']
};
const utilities = [
 ['pack-or-loose-materials-calculator','Buy materials in packs or singles','Get the lowest purchase cost for the quantity a quote needs.','6796729890','admin','Calculate a material order'],
 ['small-group-discussion-time-planner','Small-group discussion time planner','Budget time for reading, pairs and a full-group closing round.','6794772046','reflect','Plan a discussion'],
 ['exact-change-coin-drawer','Can you make exact change from this drawer?','Practise with the coins actually available in a Canadian or U.S. till.','6788619891','learning','Try the coin drawer'],
 ['three-city-family-call-overlap','Find a call time across three cities','Compare chosen local calling windows for three households on one date.','6830901901','admin','Find a call time']
];
const appRows = catalog.map(c=>{
 const m=listings.find(v=>v.id===c.id),u=snapshot.us.find(v=>v[0]===c.id),k=snapshot.ca.find(v=>v[0]===c.id);
 if(!m||!u||!k)throw Error('Missing listing '+c.id);
 return {...c,...m,usPrice:u[5],caPrice:k[5],note:snapshot.notes[c.id]};
});
const appCount = appRows.length;
if (!appCount || new Set(appRows.map(a => a.id)).size !== appCount) throw Error('Empty or duplicate app catalog');
const money=(n,market)=>n===0?'Free upfront':(market==='ca'?'CA$':'US$')+n.toFixed(2);
const link=(a,market,source)=>a[market]+'?pt=129123876&ct=fit-'+a.id+'-'+source+'&mt=8';
const btn=(a,market,source)=>'<a class="'+(market==='us'?'cta':'')+'" data-store="'+market+'" data-id="'+a.id+'" href="'+esc(link(a,market,source))+'">'+(market==='us'?'U.S. App Store':'Canadian App Store')+'</a>';
function tile(h,t,desc,color){return '<a class="pick" href="'+esc(h)+'" style="--accent:'+color+'"><b>'+esc(t)+'</b><span>'+esc(desc)+'</span></a>';}
function toolsFor(g){return utilities.filter(t=>!g||t[4]===g).map(t=>tile(t[0]+'.html',t[5],t[2],groups[t[4]][3])).join('');}
function frame(file,title,desc,body,scripts=''){
 const canonical=origin+(file==='index.html'?'':file);
 fs.writeFileSync(path.join(out,file),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | Honest Little Apps</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="fit.css">'+scripts+'</head><body><header><a href="./">Before You Install</a><a href="../">Pocket Field Tools</a></header><main>'+body+'</main><footer><span>Honest Little Apps</span><a href="../apps.html">Full app directory</a></footer></body></html>');
}
function facts(a){const ds=[['iPhone','iOS '+a.minIOS+'+'],['iPad',a.minIPadOS?'iPadOS '+a.minIPadOS+'+':'Unlisted'],['Apple Watch',a.minWatchOS?'watchOS '+a.minWatchOS+'+':'Unlisted'],['Listed size',a.sizeMB+' MB'],['Languages',a.languages.join(', ')],['U.S. / Canada',money(a.usPrice,'us')+' / '+money(a.caPrice,'ca')]];return ds;}
function entry(a,g){
 const activity = a.activityPath || '../practice-calendar/'+a.g+'.html?via=fit#a'+a.id;
 const label = a.activityLabel || 'Try an activity';
 return '<article class="app" id="a'+a.id+'" data-app="'+a.id+'" data-name="'+esc(a.name)+'" data-text="'+esc((a.name+' '+a.note).toLowerCase())+'" data-ios="'+a.minIOS+'" data-ipad="'+(a.minIPadOS||'')+'" data-watch="'+(a.minWatchOS||'')+'" data-size="'+a.sizeMB+'" data-free="'+(a.usPrice===0&&a.caPrice===0)+'" data-languages="'+esc(a.languages.join('|'))+'"><h3>'+esc(a.name)+'</h3><p>'+esc(a.note)+'</p><dl>'+facts(a).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><p><a href="'+esc(activity)+'">'+esc(label)+'</a></p><div class="links">'+btn(a,'us',g?'topic':'all')+btn(a,'ca',g?'topic':'all')+'</div><label class="choose" hidden><input type="checkbox" value="'+a.id+'">Compare this app</label></article>';}
const options=(items)=>items.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
const filter=(id,title,items)=>'<label>'+title+'<select id="'+id+'">'+options(items)+'</select></label>';
function chooser(g){
 const rows=appRows.filter(a=>!g||g===a.g);
 const choices='<section class="panel" id="filters" hidden><div class="filters"><label>App or task<input type="search" id="query" placeholder="Search these apps"></label>'+filter('device','Listed device',[['','Any device'],['ipad','iPad'],['watch','Apple Watch']])+filter('ios','My iPhone runs',[['','Any iOS'],['17','iOS 17'],['18','iOS 18 or later']])+filter('size','Listed size',[['','Any size'],['10','Up to 10 MB'],['25','Up to 25 MB'],['50','Up to 50 MB'],['100','Up to 100 MB']])+filter('price','Download price',[['','Any price'],['free','Free upfront'],['paid','Paid upfront']])+filter('language','App language',[['','Any language'],['French','French'],['Spanish','Spanish'],['English','English']])+'</div><div class="bar"><button type="button" id="reset" class="secondary">Reset filters</button><button type="button" id="share" class="secondary">Copy this view</button><span id="count" role="status"></span></div><div id="share-msg" role="status"></div><input readonly hidden aria-label="Shareable link" id="share-url"></section><section id="comparison" class="panel selected" aria-label="Selected apps" hidden><h2>Side by side</h2><div id="compare-grid"></div></section>';
 return choices+'<div class="grid app-list">'+rows.map(a=>entry(a,g)).join('')+'</div><p id="empty" class="empty" hidden>No apps in this collection match those settings. <a href="./#find">Search all '+appCount+' apps</a> or reset the filters.</p>';
}
const source='<p class="foot">U.S. and Canadian download prices checked December 6, 2026. Apps may offer in-app purchases. Sizes are Apple’s listed download sizes. “Unlisted” means the U.S. listing did not name that device. Open the local App Store listing for current prices and full hardware requirements. <a href="https://github.com/FunAppsWorld/pocket-field-tools/actions/runs/47732019947">Storefront check</a>.</p>';
const scripts='<script defer src="fit.js"></script>';
function headline(t,d){return '<div class="hero"><h1>'+esc(t)+'</h1><p>'+esc(d)+'</p></div>';}
const guides=Object.entries(groups).map(([g,v])=>tile(g+'.html',v[0],v[1]+'.',v[3])).join('');
frame('index.html','Compare '+appCount+' iPhone apps by price, size and device','Check upfront Canadian and US prices, iPad and Apple Watch listings, download size and minimum iOS. Compare up to three apps.',headline('Before you install','Which app fits the job and the device you already own? Compare '+appCount+' listings, check the upfront cost and try a real task before choosing.')+'<div class="bar"><a class="cta" href="#find">Compare apps</a><a href="?device=watch#find">Apple Watch listings</a><a href="?ios=17#find">Apps for iOS 17</a><a href="?size=10#find">10 MB or smaller</a></div><h2>What are you trying to do?</h2><div class="grid">'+guides+'</div><h2>Try a tool first</h2><div class="grid">'+toolsFor()+'</div><h2 id="find">Compare the listings</h2>'+source+chooser(null)+'<aside style="margin:1.5rem 0;padding:1rem 0;border-top:1px solid currentColor"><p><strong><a href="../app-fieldnotes/">Check the App Store privacy label</a></strong></p><p>Look up what the developer reports collecting for the apps in the privacy guide.</p></aside>',scripts);
for(const [g,v] of Object.entries(groups)){const complimentary=toolsFor(g);frame(g+'.html',v[1],v[2],headline(v[1],v[2])+(complimentary?'<div class="grid">'+complimentary+'</div>':'')+'<h2 id="find">'+esc(v[0])+' apps</h2>'+source+chooser(g),scripts);}
module.exports={out,src,appRows,utilities,frame,headline,esc,btn};
