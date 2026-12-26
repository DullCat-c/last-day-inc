import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const folder=process.argv[3]||'launch',preview=process.argv.includes('--preview')
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
const fps=20
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 await p.addInitScript(()=>{
  let q=[],t=0,seed=122676
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  performance.now=()=>t
  window.requestAnimationFrame=f=>q.push(f)
  window.next=()=>{const a=q;q=[];t+=50;a.forEach(f=>f(t))}
 })
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(pathToFileURL(process.argv[2]||'game.html').href)
 await p.waitForTimeout(340)
 const go=k=>p.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),k)
 const press=t=>p.evaluate(t=>[...document.querySelectorAll('#inner button')].find(b=>b.textContent.includes(t)).click(),t)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')).s)
 let count=0,seq=0
 const snap=async ()=>p.screenshot({type:'jpeg',quality:95,path:folder+'/'+String(count++).padStart(4,'0')+'.jpg'})
 const fast=async n=>{if(n>0)await p.evaluate(n=>{for(let i=0;i<n;i++)window.next()},n)}
 const take=async (seconds,wait=215)=>{
  if(wait)await p.waitForTimeout(wait)
  const n=Math.round(seconds*fps)
  for(let i=0;i<n;i++){
    await fast(1)
    if(!preview||i===Math.floor(n*.6))await snap()
  }
  const s=await state()
  console.log(++seq,s.team.length,s.elapsed,s.cash,s.stats.jobs,await p.locator('#caption').textContent())
 }
 const type=async (field,value)=>{
  for(const letter of value){
   await p.evaluate(([field,letter])=>{const e=document.getElementById(field);e.focus();e.value+=letter;e.dispatchEvent(new Event('input',{bubbles:true}))},[field,letter])
   await take(.15,0)
  }
 }
 const click=sel=>p.locator(sel).first().evaluate(b=>b.click())
 await take(1.65);await type('bossInput','宋小雨');await type('companyInput','橘子汽水社')
 await click('[data-look="-1"]');await click('[data-path="1"]');await take(1.7)
 await click('#signUp');await take(3.15)
 await go('projects');await take(2.35);await press('接单')
 await go('speed2');await take(1.25);await go('patrol');await take(4.35)
 await go('patrol');await go('speed1');await take(2.8)
 await go('hire');await take(2.4);await press('面试');await take(2.65)
 await press('按期望签约');await take(6.45)
 await go('speed5');await take(3.1);await fast(200)
 await go('speed1');await take(1.3)
 await go('office');await take(2.35);await press('搬入 ¥1,800');await take(3.2)
 await go('hire');await press('面试');await take(1.9);await press('按期望签约')
 await take(5.4);await go('social');await take(2.8);await go('close');await take(2.55)
 console.log('filmed',count)
}finally{await b.close()}
