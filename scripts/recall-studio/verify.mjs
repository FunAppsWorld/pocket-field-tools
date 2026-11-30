import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'recall-studio');
const source=JSON.parse(fs.readFileSync(new URL('./decks.json',import.meta.url)));
const read=p=>fs.readFileSync(path.join(root,p));
function unzip(raw){const files={};let pos=0;while(raw.readUInt32LE(pos)===0x04034b50){const len=raw.readUInt32LE(pos+18),n=raw.readUInt16LE(pos+26),extra=raw.readUInt16LE(pos+28),begin=pos+30+n+extra;const name=raw.subarray(pos+30,pos+30+n).toString();files[name]=JSON.parse(raw.subarray(begin,begin+len).toString());pos=begin+len}assert.equal(raw.readUInt32LE(pos),0x02014b50);return files}
const files=fs.readdirSync(root), decks=files.filter(f=>f.endsWith('.h5p')), urls=read('sitemap.xml').toString().match(/<loc>/g);
assert.equal(decks.length,57);assert.equal(urls.length,59);assert.equal(source.length,49);
const ids=new Set(),questions=new Set();let groupCards=0;
for(const filename of decks){const slug=filename.slice(0,-4);const files=unzip(read(filename));assert.equal(files['h5p.json'].mainLibrary,'H5P.Dialogcards');const contents=files['content/content.json'];const html=read(slug+'.html').toString(),cards=JSON.parse(html.match(/id="practice-data">([^<]+)<\/script>/)[1]).cards;assert.equal(contents.dialogs.length,cards.length);assert.equal(read(slug+'.tsv').toString().trim().split('\n').length,cards.length);assert.equal(new Set(cards.map(c=>c.key)).size,cards.length);
for(let i=0;i<cards.length;i++){assert.ok(contents.dialogs[i].answer.length>10);assert.ok(html.includes('<summary>'));assert.ok(cards[i].url.includes('pt=129123876'))}if(slug.endsWith('-deck')){groupCards+=cards.length;const offline=read(slug+'-offline.html').toString();assert.ok(!offline.includes('<script defer src="reader.js"'));assert.ok(offline.includes('id="practice-data"'));continue}for(const c of cards){assert.ok(!questions.has(c.q));questions.add(c.q)}const sourceId=cards[0].key.split('-')[0];ids.add(sourceId);const links=[...html.matchAll(/data-market="(us|ca)" href="([^"]+)"/g)];assert.equal(links.length,2);for(const [,market,href] of links){const url=new URL(href.replaceAll('&amp;','&'));assert.ok(url.pathname.startsWith('/'+market+'/'));assert.ok(url.pathname.endsWith('/id'+sourceId));assert.equal(url.searchParams.get('pt'),'129123876')} }
assert.equal(ids.size,49);assert.equal(questions.size,200);assert.equal(groupCards,200);console.log('Verified all 200 cards, 57 H5P archives and text imports, 8 offline rounds, 59 canonical URLs and 98 storefront destinations.');
