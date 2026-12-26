import {chromium} from 'playwright-core'
import {fresh} from './legacy.js'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import {rhythm} from '../src/temper.js'
const folder=process.argv[3]||'episodes',preview=process.argv.includes('--preview')
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
const s=fresh()
s.soc.salt=365
s.seed=33542
s.tour=null
const fps=20
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 await p.addInitScript(s=>{
  let q=[],t=0,seed=122676
  localStorage.setItem('doomed-company-v1:1',JSON.stringify({s,stamp:Date.now(),speed:2,layout:{}}))
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  performance.now=()=>t
  window.requestAnimationFrame=f=>q.push(f)
  window.next=()=>{const a=q;q=[];t+=50;a.forEach(f=>f(t))}
 },s)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(pathToFileURL(process.argv[2]||'game.html').href)
 await p.waitForTimeout(340)
 const go=k=>p.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),k)
 const press=t=>p.evaluate(t=>[...document.querySelectorAll('#inner button')].find(b=>b.textContent.includes(t)).click(),t)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')).s)
 let count=0,t=0,seq=0
 const snap=async ()=>p.screenshot({type:'jpeg',quality:95,path:folder+'/'+String(count++).padStart(4,'0')+'.jpg'})
 const fast=async n=>{if(n>0)await p.evaluate(n=>{for(let i=0;i<n;i++)window.next()},n)}
 const advance=async seconds=>{let n=Math.round((seconds-t)*10);await fast(n);t+=Math.max(0,n)/10}
 const take=async (seconds,menu=false)=>{
  await p.waitForTimeout(225)
  for(let i=0;i<Math.round(seconds*fps);i++){
   await fast(1)
   if(!preview||i===Math.round(seconds*fps*.63))await snap()
   if(!menu)t+=.1
  }
  console.log(++seq,Math.round(t*10)/10,await p.locator('#time').textContent(),await p.locator('#scoop').textContent(),await p.locator('#caption').textContent())
 }
 const choice=()=>p.locator('button.p-choice').first().evaluate(b=>b.click())
 const day1=rhythm(s)
 await advance(day1.first+1.5);await take(4.65)
 await go('social');await take(3,true)
 await press('等你拍板');await take(3,true);await choice();await go('close')
 await advance(day1.noon+2.8);await take(4.8)
 await go('social');await take(3.2,true);await go('close')
 await advance(day1.last-4)
 await go('rules');await take(1.6,true);await press('开启');await take(1.1,true);await go('close')
 await take(1.9)
 await advance(day1.last+2);await take(4.55)
 await go('patrol');await take(1.7)
 const day2=rhythm({...s,day:2,rules:[0]})
 await advance(120+day2.first+2.2);await take(4.25)
 await go('social');await press('等你拍板');await take(2.95,true)
 console.log('cases',(await state()).soc.cases)
 await choice();await go('close')
 await advance(120+day2.noon+2.4);await take(4.6)
 await advance(120+day2.last+2.8);await take(4.95)
 await go('social');await take(3.65,true)
 console.log('filmed',count,(await state()).soc.recent.slice(0,12).map(x=>x.text))
}finally{await b.close()}
