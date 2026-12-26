import {fresh} from './legacy.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const b=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 await page.addInitScript(()=>{
  let q=[],t=0,seed=4353124
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  performance.now=()=>t
  window.requestAnimationFrame=f=>q.push(f)
  window.step=n=>{t+=n;const jobs=q;q=[];jobs.forEach(f=>f(t))}
 })
 await page.addInitScript(s=>{const key='doomed-company-v1:1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({s,stamp:Date.now(),layout:{}}))},fresh())
 await page.goto(pathToFileURL(process.argv[2]||'game.html').href)

 await page.evaluate(()=>document.querySelector('[data-go=speed5]').click())
 let t=0
 for(let end of [4,12,24,33,45,62,68,83,97,109,116,119.8]){
  while(t<end-.01){
   const k=Math.min(1.5,end-t)
   await page.evaluate(k=>{for(let i=0;i<6;i++)window.step(k*200/6)},k)
   t+=k
  }
  await page.screenshot({path:'day'+end+'.jpg',quality:93})
 }
 const s=await page.evaluate(()=>{document.querySelector('[data-go=pause]').click();return JSON.parse(localStorage.getItem('doomed-company-v1:1')).s})
 console.log(s.elapsed,JSON.stringify(s.attendance))
 assert.deepEqual(errors,[])
 assert.equal(Object.keys(s.attendance.people).length,6)
 for(let r of Object.values(s.attendance.people)){assert.ok(r.in&&r.out&&r.meal)}
 const rows=Object.values(s.attendance.people)
 assert.ok(rows.filter(p=>p.meeting).length>=2)
 assert.ok(rows.filter(p=>p.wc).length>=1)
 assert.ok(rows.some(p=>p[s.soc.plots[0].kind]))
 assert.ok(s.soc.cases.length)
}finally{await b.close()}
