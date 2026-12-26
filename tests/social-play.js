import {fresh} from './legacy.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {rhythm} from '../src/temper.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:1440,height:900}})
const messages=[]
page.on('pageerror',e=>{console.log(e);messages.push(e.message)})
const caption=async()=>await page.textContent('#caption')
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')).s)
const photo=async n=>{await page.waitForTimeout(200);await page.screenshot({path:'social-'+n+'.jpg',quality:93})}
const step=async n=>page.evaluate(n=>{while(n-->0)window.next()},n)
page.setDefaultTimeout(4500)
try{
 await page.addInitScript(()=>{
  let q=[],t=0,seed=123456
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  performance.now=()=>t
  window.requestAnimationFrame=f=>q.push(f)
  window.next=()=>{const a=q;q=[];t+=100;a.forEach(f=>f(t))}
 })
 await page.addInitScript(s=>{const key='doomed-company-v1:1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({s,stamp:Date.now(),layout:{}}))},fresh())
 await page.goto(pathToFileURL(process.argv[2]||'game.html').href)
 // RAF is user controlled here. DOM clicks avoid Playwright actionability polling on frozen frames.
 const go=async k=>page.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),k)
 const q=async t=>page.evaluate(t=>[...document.querySelectorAll('#inner button')].find(b=>b.textContent.includes(t)).click(),t)
 await go('speed5')
 let d=rhythm(await state())
 await step((d.first+7)*2);await photo('first');await go('social')
 await photo('map')
 console.log('Opening',d,JSON.stringify((await state()).soc.plots[0]))
 assert.match(await caption(),/人际/)
 assert.equal(await page.locator('.peg').count(),6)
 await page.locator('.peg button').last().evaluate(b=>b.click())
 await q('办公室小报');await photo('news')
 await q('秘密群聊');await photo('chat')
 await q('等你拍板');await photo('cases')
 const old=await state()
 assert.ok(old.soc.cases.length)
 await page.locator('button.p-choice').first().evaluate(b=>b.click())
 const newer=await state()
 assert.equal(newer.soc.handled,1)
 assert.ok(newer.soc.requests.length)
 await go('close')
 await step((d.noon-d.first)*2)
 await photo('response');await go('social')
 const replied=await state()
 assert.ok(replied.soc.plots[0].reason)
 console.log('response',JSON.stringify(replied.soc.plots[0]))
 await page.setViewportSize({width:390,height:844});await photo('mobile')
 assert.ok(await page.locator('#inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await page.setViewportSize({width:1440,height:900})
 await go('close');await go('rules');await q('开启');await go('close')
 await step((d.last-d.noon)*2)
 await photo('996');await go('social')
 assert.equal((await state()).soc.plots[0].kind,'rant')
 await photo('trust')
 await go('close');await go('patrol');await step(4);await go('social')
 assert.ok((await state()).soc.plots[0].interrupted)
 await q('安排结对').catch(async()=>q('私下调解'))
 assert.equal((await state()).soc.coached,1)
 await go('close')
 await step((120-d.last+32)*2)
 await go('social');await photo('day2')
 assert.equal((await state()).day,2)
 assert.deepEqual(messages,[])
 console.log('Relationship web, news, private chat, named event, follow-up, boss policy, patrol, pair action and next day passed')
} catch(e){await photo('failure');console.error(await page.locator('body').innerText().then(t=>t.slice(-450)));throw e}finally{await b.close()}
