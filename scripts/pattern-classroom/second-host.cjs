'use strict';
const fs=require('node:fs'),path=require('node:path');
const source=path.resolve(process.argv[2]),target=path.resolve(process.argv[3]),liveSource=path.resolve(process.argv[4]);
const base='https://funappsworld.github.io/pocket-field-tools/pattern-book/';
const second='https://pattern-book-classroom.simpletonfacts.workers.dev/';const out=(p,s)=>fs.writeFileSync(path.join(target,p),s);
fs.cpSync(source,target,{recursive:true});fs.cpSync(liveSource,path.join(target,'live'),{recursive:true});
for(const dir of [target,path.join(target,'live')])for(const name of fs.readdirSync(dir)){
 const p=path.join(dir,name);if(!fs.statSync(p).isFile())continue;
 if(name.endsWith('.html')){
   let s=fs.readFileSync(p,'utf8').replace(/<a\b[^>]*>/g,a=>a.replace(base,second).replace('index.html#topics','browse.html#topics')).replaceAll('ct=pb-web','ct=pb-cf').replaceAll('ct=pb-shelf','ct=pb-cf');
   fs.writeFileSync(p,s);
 }
 if(name==='room.js'){let s=fs.readFileSync(p,'utf8').replaceAll(base,second).replace("'pb-room'","'pb-cfroom'");fs.writeFileSync(p,s);}
}
const browse=fs.readFileSync(path.join(target,'index.html'),'utf8');out('browse.html',browse);
const catalogDir=path.join(__dirname,'..','pattern-book');
const apps=require(path.join(catalogDir,'apps.json'));
const all=['games','business','groups','home'].flatMap(name=>require(path.join(catalogDir,name+'.json')));
const groups=[['English listening','english-listening-platform-change','Catch the platform correction'],['Number bonds','missing-bond-to-fifteen','Find the pair that makes fifteen'],['Music','melody-contour-shape-match','Listen for the change in direction'],['Logic','maze-gate-two-exits-logic','Choose the gate that opens'],['Reading','short-vowel-word-ladder','Change one letter at a time'],['History','museum-label-claim-evidence','Match the museum label to its evidence']];
const replace=(s,a,b)=>s.replace(a,()=>b);
let front=browse.replace(/<title>.*?<\/title>/,'<title>Pick a classroom warm-up | Pattern Book Classroom</title>').replace(/<meta name="description" content="[^"]+">/,'<meta name="description" content="Try a free music, English, maths or logic warm-up in a browser. Pick one for your class or play a three-part round on one screen.">').replace(/<meta property="og:title" content="[^"]+">/,'<meta property="og:title" content="Pick a classroom warm-up">').replace(/<meta property="og:description" content="[^"]+">/,'<meta property="og:description" content="Six ways to start class. Play one activity or a three-part round with the group.">').replace(base+'"',second+'"').replace(/<meta property="og:url" content="[^"]+">/,'<meta property="og:url" content="'+second+'">');
const cards=groups.map(([subject,slug,label])=>{const a=all.find(x=>x.slug===slug);if(!a)throw Error(slug);return '<li><a href="'+slug+'.html"><span>'+subject+'</span><strong>'+label+'</strong><small>'+apps.find(x=>x.id===a.id).name.split(':')[0]+'</small></a></li>';}).join('');
const imageBlock=browse.match(/<div class="covers"[\s\S]*?<\/div>/)[0];
const main='<main id="main"><div class="hero"><div><p class="sectiontag">Pattern Book Classroom</p><h1>Pick a warm-up.</h1><p class="lead">A station announcement changes. A melody turns. One gate opens. Put a question on the screen and let the room decide.</p><a href="live/" class="primary">Play a three-part round</a> <a class="minor" href="browse.html">Browse all 200</a></div>'+imageBlock+'</div><section class="lower"><h2>Start with one question</h2><ul class="tiles">'+cards+'</ul></section><section class="lower"><h2>Try it aloud</h2><p class="lead">The coach leaves from bay nine today. Yesterday it left from bay five. What number goes on your travel note?</p><details class="solution"><summary>Reveal the answer</summary><p><strong>Bay nine.</strong> “Today” tells you which number still applies. Ask the group which word they listened for.</p></details></section></main>';
front=replace(front,/<main id="main">[\s\S]*?<\/main>/,main).replaceAll('index.html#topics','browse.html#topics');out('index.html',front);
out('sitemap.xml','<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+second+'</loc></url></urlset>');out('robots.txt','User-agent: *\nAllow: /\nSitemap: '+second+'sitemap.xml\n');
console.log('Built independent Classroom edition and all '+all.length+' practice pages');

