'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=process.cwd();
const apps=require(path.join(__dirname,'../pattern-book/apps.json'));
const base='https://funappsworld.github.io/pocket-field-tools/three-sessions/';
const pages=[base,...apps.map(a=>base+a.slug+'.html')];
function edit(file,apply){const s=fs.readFileSync(path.join(root,file),'utf8'),next=apply(s);if(next!==s)fs.writeFileSync(path.join(root,file),next);}
edit('README.md',s=>s.includes(base)?s:s.replace('# Pocket Field Tools','# Pocket Field Tools\n\n[Three Sessions](https://funappsworld.github.io/pocket-field-tools/three-sessions/) lets you put a short three-part practice plan into Google Calendar, Apple Calendar or Outlook. Pick from 49 plans across work, learning, music and home.'));
edit('index.html',s=>s.includes('href="three-sessions/"')?s:s.replace(/<div class="intro">[\s\S]*?<\/p>/,'$&<p><a href="three-sessions/">Choose a three-session practice plan</a> and set dates for three small activities in your own calendar.</p>'));
edit('sitemap.xml',s=>s.replace('</urlset>',pages.filter(u=>!s.includes('<loc>'+u+'</loc>')).map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>'));
edit('sitemap.txt',s=>{const existing=new Set(s.split(/\s+/));return s.trimEnd()+'\n'+pages.filter(u=>!existing.has(u)).map(u=>u+'\n').join('');});
for(const a of apps){
 const href='../three-sessions/'+a.slug+'.html';
 edit('through-the-screen/'+a.slug+'.html',s=>s.includes(href)?s:s.replace('</main>','<section><h2>Put three short activities on your calendar</h2><p><a href="'+href+'">Choose dates for this practice plan</a> or start one session now.</p></section></main>'));
}
