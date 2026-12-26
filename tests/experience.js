import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {fresh} from './legacy.js'
import {FURN} from '../src/content.js'
const browser=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.argv[2]||'game.html').href
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
page.on('pageerror',err=>{console.error(err);errors.push(err.message)})
const tap=k=>page.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),k)
const press=k=>page.evaluate(k=>[...document.querySelectorAll('#inner button')].find(b=>b.textContent.includes(k)).click(),k)
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')))
const step=frames=>page.evaluate(n=>{for(let i=0;i<n;i++)window.next()},frames)
const photo=async name=>{await page.waitForTimeout(225);await page.screenshot({path:name+'.jpg',quality:93})}
await page.addInitScript(()=>{
 let queue=[],time=0,seed=26733
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 performance.now=()=>time
 window.requestAnimationFrame=f=>queue.push(f)
 window.next=()=>{const callbacks=queue;queue=[];time+=100;callbacks.forEach(f=>f(time))}
 const fixture=sessionStorage.getItem('fixture')
 if(fixture)localStorage.setItem('doomed-company-v1:1',fixture)
})
try{
 await page.goto(url)
 for(let i=0;i<40;i+=4){
  const s=fresh()
  delete s.tour
  s.furn=[i];s.elapsed=12;s.soc.salt=i===32?20:i+301
  await page.evaluate(s=>sessionStorage.setItem('fixture',JSON.stringify({s,stamp:Date.now(),layout:{},speed:5})),s)
  await page.reload()
  assert.equal(await page.isVisible('#shade'),false)
  await tap('office');await press('已拥有');await press('摆放');await tap('autoPlace')
  assert.equal(await page.isVisible('#placing'),false,'Auto fit '+FURN[i].name)
  await step(11);await photo('facility-'+FURN[i].kind)
  await step(15);await tap('office');await press('已拥有');await press('使用详情')
  const {s:record,layout}=await state()
  console.log(i,JSON.stringify(layout),JSON.stringify(record.visits))
  assert.ok(record.visits?.[FURN[i].name],FURN[i].name)
  await press('叫人使用');await step(36)
  await tap('settings')
  // A social encounter and lunch may preempt the same worker twice.
  if((await state()).s.visits[FURN[i].name].count<2){
   await tap('close');await step(76);await tap('settings')
  }
  assert.ok((await state()).s.visits[FURN[i].name].count>=2,FURN[i].name+' repeat')
 }
 assert.deepEqual(errors,[])
 console.log('All ten furniture types, auto fit, use and repeat passed')
} catch(e){await photo('experience-failed');throw e}finally{await browser.close()}
