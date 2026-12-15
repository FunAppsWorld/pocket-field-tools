import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await browser.newContext({viewport:{width:375,height:812},permissions:['clipboard-read','clipboard-write']});
const page=await ctx.newPage(),root='https://funappsworld.github.io/pocket-field-tools/worship-guitar/',f='worship-guitar/',errors=[];
page.setDefaultTimeout(7500);page.on('pageerror',e=>errors.push(e.message))
const files=fs.readdirSync(f);
const mobile=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+page.url())
const apple=async label=>{let u=new URL(await page.locator('aside a').getAttribute('href'));assert.equal(u.hostname,'apps.apple.com');assert.equal(u.pathname,'/app/id6794772046');assert.equal(u.searchParams.get('pt'),'129123876');assert.equal(u.searchParams.get('ct'),'wg'+label)}
try{
let sitemap;
for(let j=0;j<17;j++){sitemap=await (await ctx.request.get(new URL('../sitemap.xml?build='+Date.now(),root).href)).text();if(sitemap.includes('<loc>'+root+'two-takes.html</loc>'))break;await page.waitForTimeout(9000)}
for(let i=0;i<files.length;i+=4)await Promise.all(files.slice(i,i+4).map(async name=>{
const u=root+(name==='index.html'?'':name);let r=await ctx.request.get(u+'?check='+Date.now());assert.equal(r.status(),200,u);assert.ok((await r.body()).equals(fs.readFileSync(f+name)),name);if(name.endsWith('.html')){let s=await r.text();assert.ok(s.includes('rel="canonical" href="'+u+'"'));assert.ok(sitemap.includes('<loc>'+u+'</loc>'),u);assert.ok(!/noindex/i.test(s+(r.headers()['x-robots-tag']||'')));assert.ok(s.includes('id6794772046?pt=129123876&amp;ct=wg'))}
}));
console.log('PASS',files.length,'public files matched release and sitemap, Apple destination and canonical links');
await page.goto(root);await mobile();await apple('home');assert.equal(await page.locator('.tile').count(),18);
await page.goto(root+'team.html');await mobile();let links=await page.locator('article a').evaluateAll(a=>a.map(el=>el.href));
assert.equal(new Set(links).size,18);
for(let [i,u] of links.entries()){
let campaign='p'+String(i+1).padStart(2,'0');assert.equal(new URL(u).searchParams.get('via'),campaign);
await page.goto(u);await mobile();await apple(campaign);assert.equal(await page.locator('.bar').count(),4);assert.ok(await page.locator('.chord').count()>=2);
await page.locator('#play').click();await page.waitForFunction(()=>document.querySelector('#state').textContent.includes('Count'));await page.locator('#play').click();
let download=page.waitForEvent('download');await page.locator('#wav').click();let audio=fs.readFileSync(await(await download).path());assert.equal(audio.toString('ascii',0,4),'RIFF');assert.equal(audio.length,audio.readUInt32LE(4)+8);let hz=audio.readUInt32LE(24);assert.equal(hz,22050);let peak=0,sumsq=0;for(let i=44;i<audio.length;i+=2){let v=audio.readInt16LE(i);peak=Math.max(peak,Math.abs(v));sumsq+=v*v}assert.ok(peak>20000&&peak<31000);assert.ok(sumsq/audio.length>50000);
await page.selectOption('#capo','7');await page.locator('#tempo').fill('106');await mobile()
}
console.log('PASS 18 referral links, mobile layout, transport, tempo, capo, audible PCM downloads with headroom');
await page.goto(root+'ear-training.html?via=o04');await apple('o04');await mobile();await page.click('#listen');
for(let k=0;k<5;k++){await page.locator('#answers button').first().click();await page.click('#next')}
assert.ok(await page.locator('#again').isVisible());await page.click('#challenge');let score=await page.evaluate(()=>navigator.clipboard.readText());assert.ok(score.includes('ear-training.html'));await page.click('#again');await mobile();
await page.goto(root+'missed-chord-recovery.html');await page.locator('#tempo').fill('120');await page.click('#play');await page.locator('#finish').waitFor({state:'visible',timeout:24000});
console.log('PASS Five Chords game, score copy, replay and the post-play Apple handoff')
const correct=["B","A","A","B","B","A","B","A","A","B","B","A","B","A","B","A","A","B"];
for(let k=0;k<18;k++){
 const code='x'+String(k+1).padStart(2,'0'),link=root+'two-takes.html?via='+code;
 await page.goto(link);await apple(code);await mobile();assert.equal(await page.locator('article').count(),18);
 assert.equal(await page.locator('#roundno').textContent(),code.slice(1)+' / 18');
 for(const take of 'AB'){await page.click('#play'+take);assert.equal(await page.locator('#play'+take).getAttribute('aria-pressed'),'true');await page.click('#stop')}
 await page.click('#pick'+correct[k]);assert.ok((await page.locator('#status').innerText()).includes('You heard it'));await mobile();
 assert.ok((await page.locator('#chart').getAttribute('href')).endsWith('?via='+code));
 await page.click('#pass');assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).endsWith(link));
}
console.log('PASS 18 listening questions, 36 playback checks, answer reveals, mobile layout, unique shares and Apple tags')
assert.deepEqual(errors,[]);console.log('PASS no browser errors')
}finally{await browser.close()}