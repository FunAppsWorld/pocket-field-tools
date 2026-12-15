import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base='https://funappsworld.github.io/pocket-field-tools/',root=base+'verse-key/'
const urls=["","james-1-22-cryptogram.html","rebuild-james.html","proverbs-15-1-cryptogram.html","rebuild-proverbs.html","psalm-56-3-cryptogram.html","rebuild-psalms.html","matthew-5-9-cryptogram.html","rebuild-matthew.html","1-corinthians-16-14-cryptogram.html","rebuild-1-corinthians.html","luke-6-31-cryptogram.html","rebuild-luke.html","john-13-35-cryptogram.html","rebuild-john.html","philippians-4-5-cryptogram.html","rebuild-philippians.html","ephesians-4-26-cryptogram.html","rebuild-ephesians.html","colossians-3-21-cryptogram.html","rebuild-colossians.html","1-thessalonians-5-21-cryptogram.html","rebuild-1-thessalonians.html","galatians-6-2-cryptogram.html","rebuild-galatians.html","romans-12-15-cryptogram.html","rebuild-romans.html","1-peter-4-9-cryptogram.html","rebuild-1-peter.html","hebrews-13-1-cryptogram.html","rebuild-hebrews.html","1-john-4-19-cryptogram.html","rebuild-1-john.html","2-timothy-1-7-cryptogram.html","rebuild-2-timothy.html","mark-9-24-cryptogram.html","rebuild-mark.html","pairs.html"].map(p=>root+p)
const sources=["christmas-table/james-mirror-mens-group.html","mens-bible-challenges/christian-marriage-conversation-starters.html","verse-screens/psalm-27-1-wallpaper.html","christmas-table/matthew-5-9-memory.html","verse-screens/1-corinthians-16-13-14-wallpaper.html","reading-desk/a-question-before-advice.html","men-of-the-bible/barnabas-introduces-saul.html","reading-desk/shift-work-bible-reading-plan.html","christmas-table/james-1-19-listening.html","mens-bible-challenges/bible-questions-for-dads.html","mens-bible-challenges/bible-true-or-false.html","christmas-table/two-person-service-plan.html","gospel-art/jesus-wept.html","men-of-the-bible/gaius-hospitality-strangers.html","reading-desk/bible-study-partner-split.html","mens-bible-challenges/christian-encouragement-texts.html","mens-bible-challenges/christian-work-ethics.html","men-of-the-bible/thomas-eight-days-later.html"]
const get=async url=>{
 let res=await fetch(url,{signal:AbortSignal.timeout(16000)})
 assert.equal(res.status,200,url);assert.equal(res.url,url);return res.text()
}
let map=''
for(let i=0;i<16;i++){
 map=await get(base+'sitemap.xml?publication=vk'+i)
 if(urls.every(u=>map.includes(u)))break
 await new Promise(resolve=>setTimeout(resolve,10000))
}
const local=await get(root+'sitemap.xml')
for(let u of urls){
 const html=await get(u)
 assert(map.includes(u)&&local.includes(u),u)
 assert(html.includes('rel="canonical" href="'+u+'"'),u)
 assert(html.includes('id6794772046?pt=129123876&amp;ct=vk')&&!html.includes('noindex'))
 assert.equal(html,fs.readFileSync('verse-key/'+(u.slice(root.length)||'index.html'),'utf8'))
}
for(let s of sources)assert((await get(base+s+'?publication=vk')).includes('verse-key/'),s)
console.log('38 HTTP 200 canonical pages verified in both sitemaps. 18 related links verified.')
let browser=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await browser.newPage({viewport:{width:375,height:790},isMobile:true,hasTouch:true})
p.setDefaultTimeout(6000)
const errors=[]
p.on('pageerror',e=>errors.push(String(e)))
async function visit(u,ct){
 await p.goto(u)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),u)
 let url=new URL(await p.locator('.apple').getAttribute('href'))
 assert.equal(url.pathname,'/app/id6794772046')
 assert.equal(url.searchParams.get('pt'),'129123876')
 assert.equal(url.searchParams.get('ct'),ct)
}
await visit(root,'vkDaily')
const stamp=await p.locator('#stamp').innerText()
await p.locator('#hint').click()
await p.locator('summary').first().click()
await p.locator('#reveal').click()
assert(await p.locator('#verse').isVisible())
console.log('Daily game tested',stamp)
await visit(root+'pairs.html','vkHosts')
assert.equal(await p.locator('.host').count(),18)
for(let i=0;i<18;i++){
 let u=urls[1+i*2],n=String(i+1).padStart(2,'0'),ct='vkHost'+n
 await visit(u+'?key=a',ct)
 let key=await p.locator('#givens').innerText()
 await visit(u+'?key=b',ct)
 let k2=await p.locator('#givens').innerText()
 assert(k2&&key&&!key.split('·').some(x=>k2.includes(x.trim())))
 await visit(u,'vkStudy')
 await p.evaluate(()=>{
 let x=JSON.parse(document.getElementById('data').textContent)[0]
 let answer=x.text.toUpperCase().replace(/[^A-Z]/g,'')
 let letters=[...document.querySelectorAll('.tile')]
 for(let j=0;j<letters.length;j++)if(!letters[j].disabled){
 letters[j].click()
 Array.from(document.querySelectorAll('.guess')).find(b=>b.textContent===answer[j]).click()
 }})
 assert(await p.locator('#complete').isVisible(),u)
 await visit(urls[2+i*2],'vkRecall')
 await p.evaluate(()=>{
 for(let word of document.querySelector('#model').textContent.split(' '))Array.from(document.querySelectorAll('#pile button')).find(b=>b.textContent===word).click()
 document.querySelector('[data-best=y]').click()
 })
 assert(await p.locator('#tomorrow').isVisible()&&!await p.locator('#work').isVisible())
 console.log(n,'Two keys, solved solo, memory and decision OK')
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
const key='22951b62ae5d49c39eaec1f664625328',keyLocation=base+key+'.txt'
assert.equal((await get(keyLocation)).trim(),key)
const receipt=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json','User-Agent':'FunAppsWorld-publisher'},body:JSON.stringify({host:'funappsworld.github.io',key,keyLocation,urlList:urls})})
console.log('IndexNow HTTP '+receipt.status+' for '+urls.length+' URLs')
assert([200,202].includes(receipt.status))
