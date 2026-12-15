import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root="https://funappsworld.github.io/pocket-field-tools/men-of-the-bible/", stories=["jethro-advice-to-moses.html","bezalel-and-oholiab.html","caleb-report-promised-land.html","barak-asks-deborah.html","boaz-leaves-grain-for-ruth.html","samuel-hears-god-eli.html","david-mephibosheth-table.html","naaman-servants-question.html","nehemiah-night-inspection.html","daniel-ten-day-test.html","joseph-before-the-dream.html","zacchaeus-fourfold-repayment.html","thomas-eight-days-later.html","barnabas-introduces-saul.html","apollos-priscilla-aquila.html","epaphroditus-distressed.html","onesiphorus-finds-paul.html","gaius-hospitality-strangers.html"];
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:375,height:813},acceptDownloads:true});
const page=await ctx.newPage();page.setDefaultTimeout(8000)
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const mobile=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow on '+page.url());
const checkStore=async code=>{const u=new URL(await page.locator('aside .store').getAttribute('href'));assert.equal(u.origin,'https://apps.apple.com');assert.equal(u.pathname,'/app/id6794772046');assert.equal(u.searchParams.get('pt'),'129123876');assert.equal(u.searchParams.get('ct'),'mb'+code)};
try{
const all=fs.readdirSync('men-of-the-bible');
let sitemap='';for(let i=0;i<10;i++){const res=await ctx.request.get(new URL('../sitemap.xml?build='+Date.now(),root).href);sitemap=await res.text();console.log('Sitemap',res.status(),sitemap.length,sitemap.split('men-of-the-bible/').length-1);if(sitemap.includes('men-of-the-bible/share.html'))break;await page.waitForTimeout(10000)}
for(let i=0;i<all.length;i+=5){
await Promise.all(all.slice(i,i+5).map(async f=>{
const url=root+(f==='index.html'?'':f);
let resp=await ctx.request.get(url,{timeout:30000});
for(let attempt=0;attempt<6&&(!(await resp.body()).equals(fs.readFileSync('men-of-the-bible/'+f)));attempt++){await page.waitForTimeout(11000);resp=await ctx.request.get(url+'?check='+Date.now())}
assert.equal(resp.status(),200,f);assert.ok((await resp.body()).equals(fs.readFileSync('men-of-the-bible/'+f)),f);
if(f.endsWith('.html')){
const s=await resp.text();assert.ok(s.includes('rel="canonical" href="'+url+'"'),f);assert.ok(sitemap.includes('<loc>'+url+'</loc>'),f);
assert.ok(s.includes('id6794772046?pt=129123876&amp;ct=mb'),f);
assert.ok(!/noindex/i.test(s+(resp.headers()['x-robots-tag']||'')),f);
}
}))
}
console.log('PASS',all.length,'public files byte-for-byte, live sitemap, canonicals, indexability and Apple links');
for(const f of ['','reading-desk/','reading-desk/feed.xml'])assert.ok((await (await ctx.request.get(new URL('../'+f+'?build='+Date.now(),root).href)).text()).includes('men-of-the-bible/'),f);
console.log('PASS links from homepage, reading desk and RSS');
for(const [i,f] of stories.entries()){
let via='p'+String(i+1).padStart(2,'0');
await page.goto(root+f+'?via='+via);await mobile();await checkStore(via);
assert.equal(await page.locator('.choice').count(),3);
const correct=await page.evaluate(i=>JSON.parse(document.querySelector('#data').textContent)[i][7],i);
await page.locator('.choice').filter({hasText:correct}).first().click({timeout:4000});
assert.match(await page.locator('#result').innerText(),/You got it/);
assert.equal(await page.locator('.good').count(),1);
await page.locator('#save').click();assert.match(await page.locator('#save').textContent(),/Undo/);
assert.ok(await page.locator('#follow').isVisible());assert.equal(new URL(await page.locator('#follow .store').getAttribute('href')).searchParams.get('ct'),'mb'+via);
await mobile();let pending=page.waitForEvent('download',{timeout:6000});await page.locator('#image').click();let png=await pending;
assert.equal(png.suggestedFilename(),f.replace('.html','.png'));
const img=fs.readFileSync(await png.path());assert.equal(img.readUInt32BE(16),1080);assert.equal(img.readUInt32BE(20),1350);
}
console.log('PASS all 18 mobile quizzes, correct answers, action marks, 18 PNG cards and partner tags');
for(const [mode,count] of [['daily',3],['teams',6],['practice',18]]){
await page.goto(root+'?mode='+mode);await checkStore(mode);await mobile();assert.match(await page.locator('#counter').textContent(),/18 of 18/);
const seen=new Set();
for(let i=0;i<count;i++){seen.add(await page.locator('#game h2').innerText());await page.locator('.choice').first().click();await page.locator('#next').click()}
assert.equal(seen.size,count);assert.ok(await page.locator('#score').isVisible());await mobile();
console.log('PASS',mode,count,'unique questions to score')
}
await page.goto(root+'?embed=1');await checkStore('embed');assert.ok(!await page.locator('header').isVisible());
await page.goto(root+'calendar.html');await mobile();await page.locator('#begin').fill('2028-02-28');const when=page.waitForEvent('download');await page.locator('form button').click();const cal=fs.readFileSync(await (await when).path(),'utf8');assert.equal(cal.match(/BEGIN:VEVENT/g).length,18);assert.ok(cal.includes('20280229')&&cal.includes('20280317'));
await page.goto(root+'leaders.html');await mobile();await page.goto(root+'cards.html');await mobile();
await page.goto(root+'share.html?check='+Date.now());await mobile();
assert.equal(await page.locator('canvas').count(),18);
await page.addScriptTag({path:'node_modules/jsqr/dist/jsQR.js'});
const decoded=await page.locator('canvas').evaluateAll(cs=>cs.map(c=>{
const pixels=c.getContext('2d').getImageData(510,740,570,520);
return window.jsQR(pixels.data,pixels.width,pixels.height)?.data
}));
for(const [i,f] of stories.entries())assert.equal(decoded[i],root+f+'?via=p'+String(i+1).padStart(2,'0'),f);
console.log('PASS 18 independently decoded QR codes matching canonical story paths and campaign labels');
const down=page.waitForEvent('download');await page.locator('.download').first().click();const sample=await down;assert.match(sample.suggestedFilename(),/vote.png$/);
await page.goto(root+'?via=d05');await checkStore('d05');await page.locator('[data-i="0"]').click();await checkStore('d05');assert.equal(new URL(page.url()).searchParams.get('via'),'d05');console.log('PASS QR download and referral passthrough');
assert.deepEqual(errors,[]);console.log('PASS embedded mode, leap-day calendar, leaders, print deck, no JS errors');
}finally{await browser.close()}