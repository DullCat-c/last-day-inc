import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fresh,act,advance} from '../src/sim.js'
const recording=process.argv.includes('--film')
const folder=recording?'deal-film':'deal-check'
mkdirSync(folder,{recursive:true})
const s=fresh()
s.soc.salt=365
s.seed=375
for(const [op,x,y] of [
 ['found',{boss:'宋小雨',company:'橘子汽水社',path:1,look:-1}],['start',16],['tick',210],['hire',0,1],['lease',9],['hire',0,1]
]){
 if(op==='tick')advance(s,x)
 else assert.ok(act(s,op,x,y).ok,op)
}
s.seed=9;s.guide=false
const b=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1440,height:900}})
const errors=[]
p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
try{
 await p.addInitScript(s=>{
  let t=0,queue=[],seed=8795
  localStorage.setItem('doomed-company-v1:1',JSON.stringify({s,stamp:Date.now(),speed:2,layout:{}}))
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  performance.now=()=>t
  window.requestAnimationFrame=f=>queue.push(f)
  window.step=n=>{for(let i=0;i<n;i++){let a=queue;queue=[];t+=50;a.forEach(f=>f(t))}}
 },s)
 const go=k=>p.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),k)
 const click=k=>p.evaluate(k=>{
  const el=[...document.querySelectorAll('#inner button')].find(b=>b.textContent.includes(k)&&!b.disabled)
  if(!el)throw Error('Missing button '+k+' in '+document.querySelector('#inner').textContent.slice(0,250))
  el.click()
 },k)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')).s)
 let n=0
 const step=n=>p.evaluate(n=>window.step(n),n)
 const snap=name=>p.screenshot({path:folder+'/'+name+'.jpg',quality:95})
 const take=async(name,dur=2)=>{
  await p.waitForTimeout(255)
  const count=Math.round(20*dur)
  if(recording){
   for(let i=0;i<count;i++){await step(1);await snap(String(n++).padStart(4,'0'))}
  }else{
   const part=Math.floor(count*.6)
   await step(part);await snap(name);await step(count-part)
  }
  console.log(name,(await state()).elapsed,n)
 }
 const mobile=async name=>{
  if(recording)return
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(230)
  await snap(name+'-mobile')
  assert.ok(await p.locator('#inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name)
  await p.setViewportSize({width:1440,height:900})
 }
 await p.goto(pathToFileURL(process.argv[2]||'game.html').href)
 await take('office',1.45)
 await go('projects');await take('prospect',2.45)
 await click('行业酒会');await take('leads',2.8);await mobile('leads')
 await click('谈价格');await take('bidding',2.5)
 await click('加价 25%');await take('premium',.7)
 await click('60%');await take('deposit',.7);await click('加急');await take('urgent',1.35)
 await click('发送报价');await take('counter',2.65);await mobile('counter')
 await click('接受还价');await take('assign',2.35)
 await click('陈默');await take('compare',1.65)
 await click('陈默');await take('duo',1.55);await mobile('duo')
 await click('签约开工');await take('signed',3.25)
 assert.deepEqual((await state()).biz.active[0].ids,[1,2])
 await go('speed5');await take('progress',2.95)
 await go('projects');await take('scope',3.35);await mobile('scope')
 assert.equal((await state()).biz.active[0].issue,'scope')
 await click('补签加价单');await take('change',2.5)
 await go('close');await take('after',2.0);await step(94);await take('later',1.5)
 await go('events');await click('去项目中心');await take('delay',3.2)
 assert.equal((await state()).biz.active[0].issue,'delay')
 await click('团队救火');await take('crunch',1.5);await go('close')
 await step(126);await take('delivery',2.65)
 await go('projects');await take('invoice',2.75)
 await go('close');await take('chasing',3.5)
 await go('projects');await take('debt',3.0);await mobile('debt')
 const before=await state(),bill=before.biz.bills[0]
 assert.equal(bill.overdue,true)
 await click('委托律师');await take('settled',3.2)
 const after=await state()
 assert.equal(after.biz.archive.length,1)
 assert.equal(after.cash-before.cash,bill.left-Math.ceil(bill.left*.05))
 await click('回访拿新单');await take('repeat',2.45)
 assert.ok((await state()).biz.leads.some(d=>d.c===bill.c))
 await go('close');await take('back',1.6)
 assert.deepEqual(errors,[])
 console.log('Negotiation, counteroffer, crew, change, delay, collection and repeat business passed',n)
}catch(e){await p.screenshot({path:'deal-error.jpg'});throw e}finally{await b.close()}
