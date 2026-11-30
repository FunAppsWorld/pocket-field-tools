'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=process.cwd(),base='https://funappsworld.github.io/pocket-field-tools/pattern-book/';
const dir=path.join(root,'pattern-book'),apps=require('./apps.json');
const routes=[...fs.readFileSync(path.join(dir,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
if(routes.length!==259)throw Error('Unexpected sitemap coverage');
const modify=(p,fn)=>{const from=fs.readFileSync(p,'utf8'),to=fn(from);if(to!==from)fs.writeFileSync(p,to);};
modify('sitemap.xml',s=>s.replace('</urlset>',routes.filter(u=>!s.includes('<loc>'+u+'</loc>')).map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>'));
modify('sitemap.txt',s=>{const old=new Set(s.split(/\s+/));return s.trimEnd()+'\n'+routes.filter(u=>!old.has(u)).map(u=>u+'\n').join('');});
modify('index.html',s=>{if(s.includes('href="pattern-book/"'))return s;const anchor=/<div class="intro">[\s\S]*?<\/p>/;if(!anchor.test(s))throw Error('Main intro changed');return s.replace(anchor,'$&<p><a href="pattern-book/">The Pattern Book</a> has 200 free puzzles, rehearsal activities and editable drafts. Browse by topic or iPhone app.</p>');});
modify('README.md',s=>s.includes('## The Pattern Book')?s:s.trimEnd()+'\n\n## The Pattern Book\n\n[Open 200 interactive activities]('+base+'?via=release) or [browse the Apple-verified app directory]('+base+'apps.html). [Download the group round](https://github.com/FunAppsWorld/pocket-field-tools/releases/tag/pattern-book-2026-11-29) to play offline.\n');
for(const app of apps){
 const guide=path.join('through-the-screen',app.slug+'.html'),href='../pattern-book/app-'+app.slug+'.html';
 modify(guide,s=>{if(s.includes(href))return s;const marker='</main>';if(s.split(marker).length!==2)throw Error('Guide layout changed '+guide);const label=app.name.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));return s.replace(marker,'<section><h2>Try a task with '+label+'</h2><p><a href="'+href+'">Open the interactive activities for '+label+'</a></p></section>'+marker);});
}

