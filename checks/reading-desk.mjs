import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root='https://funappsworld.github.io/pocket-field-tools/reading-desk/';
const tools=["new-testament-weekdays-2027.html","new-testament-in-90-days.html","shift-work-bible-reading-plan.html","finish-a-gospel-by-date.html","resume-new-testament-at-any-chapter.html","four-gospels-side-by-side.html","luke-and-acts-sunday-plan.html","short-new-testament-books.html","seven-days-of-listening.html","new-testament-custom-weekdays.html","bible-study-partner-split.html","bible-book-order-challenge.html","bible-reading-voice-relay.html","bible-study-question-ladder.html","james-five-day-challenge.html"];
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:375,height:813},acceptDownloads:true});
const page=await ctx.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try {
  // RSSAmp retains the article query but removes the URL fragment.
  const exercise=new URL('../verse-key/listen-and-repeat.html?via=reading-desk',root);
  for(const [suffix,ref] of [['','Romans 12:15'],['#v=3','James 1:19'],['&v=7','Proverbs 15:1']]){
    await page.goto(exercise.href+suffix);
    await page.waitForFunction(ref=>document.getElementById('choice')?.selectedOptions[0]?.textContent===ref,ref,{timeout:5000});
    const store=new URL(await page.locator('#install').getAttribute('href'));
    assert.equal(store.origin,'https://apps.apple.com');
    assert.equal(store.pathname,'/app/id6794772046');
    assert.equal(store.searchParams.get('ct'),'fgVerseLoop');
    assert.equal(store.searchParams.get('ppid'),'baea0fdf-c542-4dbf-8c03-fddb1ea59da4');
  }
  console.log('PASS reader without fragment, verse overrides and FORGED beginner product page');
  const all=fs.readdirSync('reading-desk');
  let count=0;
  for(let start=0;start<all.length;start+=5){
    await Promise.all(all.slice(start,start+5).map(async f=>{
      const url=root+(f==='index.html'?'':f);
      const res=await ctx.request.get(url,{timeout:20000});
      assert.equal(res.status(),200,f);
      assert.ok((await res.body()).equals(fs.readFileSync('reading-desk/'+f)),f+' must match release');
      if(f.endsWith('.html')){
        const s=await res.text();
        assert.ok(s.includes('rel="canonical" href="'+url+'"'),f);
        assert.ok(s.includes('id6794772046?pt=129123876&amp;ct=rd27'),f);
      }
      count++;
    }));
  }
  console.log('PASS',count,'public files matched, including all calendar and download bytes');
  for(const [i,f] of tools.entries()){
    await page.goto(root+f,{waitUntil:'load'});
    const result=page.locator('#result');
    assert.ok((await result.innerText()).length>15,f);
    if(i<10){
      if(i===4){assert.match(await result.innerText(),/Acts 10/);await page.locator('select[name=next]').selectOption('89');assert.equal(await result.locator('li').count(),171);await page.locator('select[name=next]').selectOption('98');}
      const n=await result.locator('li').count();
      assert.equal(n,[260,90,16,16,162,4,52,4,7,260][i],f);
      if(i===0){
        const [file]=await Promise.all([page.waitForEvent('download'),page.locator('button[data-do=ics]').click()]);
        assert.equal(fs.readFileSync(await file.path(),'utf8').split('BEGIN:VEVENT').length,261);
      }
      if(i===2){await page.locator('select[name=on]').selectOption('3');assert.equal(await result.locator('li').count(),16)}
      if(i===9){await page.locator('select[name=pace]').selectOption('2');assert.equal(await result.locator('li').count(),130)}
    }
    if(i===10){await page.locator('select[name=role]').selectOption('2');assert.equal(await result.locator('section').count(),1)}
    if(i===11){for(let j=0;j<5;j++)await result.locator('button[data-do^=pick]').first().click();assert.match(await result.innerText(),/All five|Check your order/)}
    if(i===12){await page.locator('select[name=voices]').selectOption('6');assert.equal(await result.locator('section').count(),6)}
    if(i===13){await result.locator('button').click();assert.equal(await result.locator('section').count(),2)}
    if(i===14){await page.locator('select[name=place]').selectOption('2');assert.match(await result.innerText(),/last message/)}
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,f+' horizontal scroll');
    await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(root).origin});
    await page.locator('button[data-do=copy]').click();
    const invitation=await page.evaluate(()=>navigator.clipboard.readText());
    const link=invitation.split('\n').at(-1);
    assert.ok(link.startsWith(root+f+'?'),f+' invitation');
    if([2,9,10,12,14].includes(i)){
      const before=await result.innerText();
      await page.goto(link);
      assert.equal(await result.innerText(),before,f+' shared result');
    }
    assert.equal(errors.length,0,errors.join(' | '));
    console.log('PASS mobile',f);
  }
  for(const f of ['','downloads.html','why-start-january-4.html']){
    await page.goto(root+f);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),f+' width');
    console.log('PASS mobile',f||'home');
  }
  const card=await ctx.newPage();
  await card.setViewportSize({width:320,height:465});
  await card.clock.install({time:new Date("2026-12-20T14:00:00Z")});
  for(const [date,expected,number] of [['2026-12-20','Matthew 1',1],['2027-01-04','Matthew 1',1],['2027-01-08','Matthew 5',5],['2027-01-09','Matthew 6',6],['2027-01-10','Matthew 6',6],['2027-02-11','Mark 1',29],['2027-12-31','Revelation 22',260],['2028-01-01','Revelation 22',260]]){
    await card.clock.setFixedTime(new Date(date+'T14:00:00Z'));
    await card.goto(root+'today.html?view=card');
    assert.equal(await card.locator('#book').innerText(),expected);
    assert.equal(await card.locator('#number').innerText(),'Reading '+number+' of 260');
    assert.equal(await card.locator('li[data-date]').count(),260);
    assert.ok(await card.evaluate(()=>document.documentElement.scrollWidth<=320 && document.documentElement.scrollHeight<=465),date+' card size');
    console.log('PASS date card',date,expected);
  }
  await card.goto(root+'today.html');
  assert.ok(await card.evaluate(()=>document.documentElement.scrollWidth<=320),'chapter list width');
  await card.goto(root+'../publisher-relay/bible-reading.html');
  await card.locator('iframe[title="2027 weekday Bible reading"]').scrollIntoViewIfNeeded();
  const embedded=card.frameLocator('iframe[title="2027 weekday Bible reading"]');
  await embedded.locator('#reading').waitFor({timeout:12000});
  assert.equal(await embedded.locator('#book').innerText(),'Revelation 22');
  console.log('PASS live embedded reading');
  await card.close();
  await page.goto(root);
  const links = await page.locator('main a.tile').evaluateAll(es=>es.map(e=>e.href));
  assert.equal(new Set(links).size,25);
  for(const link of links.slice(15)){
    await page.goto(link);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),link+' width');
    assert.ok(await page.locator('article > .button').isVisible());
  }
  console.log('PASS 25 unique entries and all ten field note layouts');
  await page.goto(root+'downloads.html');
  assert.equal(await page.locator('a[download]').count(),20);
  console.log('PASS all twenty file links');
  await page.setViewportSize({width:1366,height:920});
  await page.goto(root);
  assert.ok(await page.locator('.qr img').isVisible());
  assert.ok(await page.locator('.qr img').evaluate(el=>el.naturalWidth>0));
  const campaigns=['rd27plans','rd27notes','rd27circle','rd27library'];
  for(const campaign of campaigns){
    const url='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+campaign+'&mt=8';
    const result=await ctx.request.get(url,{timeout:15000});
    const content=await result.text();
    console.log('Apple',campaign,result.status(),result.url(),content.match(/<title[^>]*>([^<]+)/i)?.[1]);
    assert.ok(result.ok() && /FORGED.{0,8} Daily Bible for Men/i.test(content),campaign);
  }
  console.log('PASS all store destinations, desktop QR rendering and mobile checks');
} finally {await browser.close()}
