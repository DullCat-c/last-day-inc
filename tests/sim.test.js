import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from './legacy.js'
import {advance, act, view, metrics, inspect, social, goals } from '../src/sim.js'
import { EVENTS, RULES, PERKS, TRAITS, JOBS, LEASES, FURN, PROJECTS, PROMISES } from '../src/content.js'
import { panel } from '../src/panels.js'
const ok=(s,...args)=>{const r=act(s,...args);assert.ok(r.ok, args+' '+r.msg)}
test('content coverage and unique labels',()=>{
 for(const [list,count] of [[EVENTS,100],[RULES,30],[PERKS,25],[TRAITS,60],[JOBS,10],[LEASES,8],[FURN,40],[goals(fresh()),60]]){
  assert.ok(list.length>=count)
  assert.equal(new Set(list.map(o=>o.name)).size,list.length)
 }
})
test('opening view, exact clock, whole days and sustainable offline cap',()=>{
 const s=fresh(), v=view(s)
 assert.equal(v.cash,100000)
 assert.equal(v.time,'09:00')
 assert.equal(v.cap,8)
 assert.equal(v.team.length,6)
 assert.equal(v.pending,1)
 assert.equal(v.project.pct,24)
 advance(s,12)
 assert.equal(view(s).time,'10:00')
 advance(s,108)
 assert.equal(view(s).day,2)
 advance(s,1e9,true)
 assert.equal(view(s).day,362)
 assert.ok(s.cash>100000)
 assert.ok(s.team.length>=6)
 assert.ok(view(s).pending<=5)
 assert.ok(JSON.stringify(s).length<85000)
})
test('deterministic frame steps under save and reload',()=>{
 let a=fresh(), b=structuredClone(a)
 advance(a,1000)
 for(let i=0;i<10000;i++)advance(b,.1)
 assert.deepEqual(view(a),view(b))
 advance(a,NaN)
 advance(a,-1)
 advance(a,Infinity)
 assert.deepEqual(view(a),view(b))
})
test('patrol and relationship cooldowns',()=>{
 const s=fresh()
 inspect(s);let c=s.cash
 inspect(s);assert.equal(c,s.cash)
 social(s,1,2,'chat')
 let t=JSON.stringify(s)
 social(s,2,1,'chat')
 assert.equal(JSON.stringify(s),t)
})
test('personnel, office, rules, role cap, insufficient funds',()=>{
 const s=fresh()
 ok(s,'hire',0,1)
 ok(s,'hire',0,1)
 assert.equal(s.team.length,8)
 assert.equal(act(s,'hire',0,1).ok,false)
 ok(s,'raise',1);ok(s,'train',1);ok(s,'promote',1)
 ok(s,'fire',1)
 assert.equal(s.team.length,7)
 ok(s,'buy',0)
 assert.equal(view(s).furniture[0],FURN[0].name)
 assert.equal(act(s,'buy',0).ok,false)
 let val=metrics(s).rate
 ok(s,'rule',0)
 assert.notEqual(metrics(s).rate,val)
 s.cash=0
 assert.equal(act(s,'buy',1).ok,false)
 assert.equal(s.cash,0)
})
test('cat transfer, promises kept and broken, income from launched products',()=>{
 const s=fresh()
 ok(s,'decide',0,0)
 assert.equal(s.cat,true)
 ok(s,'promise',0);ok(s,'fulfill')
 assert.equal(s.stats.kept,1)
 advance(s,120)
 ok(s,'promise',0)
 let old=s.credit
 advance(s,120*(PROMISES[0].days+1))
 assert.equal(s.stats.broken,1)
 assert.ok(s.credit<old)
 let product=PROJECTS.findIndex(p=>p.daily)
 ok(s,'start',product)
 advance(s,120*12)
 assert.ok(metrics(s).passive>0)
})
test('every event option is resolvable, including negative effects',()=>{
 EVENTS.forEach((e,i)=>{
  for(let j=0;j<2;j++){
   let s=fresh()
   s.events=[i]
   ok(s,'decide',i,j)
   assert.ok(Number.isFinite(s.cash)&&s.cash>=0)
   assert.ok(s.team.every(t=>Number.isFinite(t.mood)&&Number.isFinite(t.energy)))
  }
 })
})
test('guest cat stays in the office and renews its application after seven days',()=>{
 const s=fresh()
 for(let n=0;n<2;n++){
  ok(s,'decide',0,1)
  assert.equal(s.adopted,false)
  assert.equal(view(s).cat,true)
  advance(s,6*120)
  assert.ok(!s.events.includes(0))
  const other=s.events.slice()
  advance(s,120)
  assert.equal(s.events[0],0)
  assert.ok(other.every(i=>s.events.includes(i)))
  advance(s,120*10)
  assert.equal(s.events.filter(i=>i===0).length,1)
 }
 ok(s,'decide',0,0)
 assert.equal(s.adopted,true)
 assert.equal(view(s).cat,true)
 advance(s,120*14)
 assert.ok(s.events.includes(1))
 assert.ok(!s.events.includes(0))
 assert.ok(s.events.length<=5)
})
test('panels render safe escaped HTML',()=>{
 const s=fresh()
 const ui={avatar:()=>'',icon:()=>''}
 s.company='<img src=x>'
 for(const k of ['hire','staff','projects','invest','office','rules','boss','finance','events','logs','awards']){
  const p=panel(s,k,undefined,ui)
  assert.ok(p.title&&p.html&&p.bind)
  assert.doesNotMatch(p.html,/<img|undefined|NaN|\[object Object\]/)
 }
})
test('bankruptcy aid, payroll, venture settlement and accounting reconcile',()=>{
 const s=fresh()
 ok(s,'auto');ok(s,'perk',0);ok(s,'invest',0)
 s.cash=0
 s.current=null
 advance(s,120)
 assert.equal(s.stats.rescued,1)
 assert.equal(s.cash,0)
 assert.equal(s.auto,true)
 assert.equal(s.perks.length,0)
 assert.equal(s.funds[0].due,3)
 advance(s,120)
 assert.equal(s.stats.wins+s.stats.losses,1)
 assert.equal(s.funds.length,0)
 assert.equal(s.today.投资回款,s.stats.wins?7500:900)
 advance(s,1200)
 for(const [i,t] of s.history.entries()){
  const prior=s.history[i+1]
  if(prior)assert.equal(prior.close+t.net,t.close)
 }
})
test('996 and surveillance incur attrition while protected staff recover',()=>{
 const s=fresh()
 ok(s,'rule',0);ok(s,'rule',1)
 const safe=structuredClone(s)
 ok(safe,'autoRest')
 advance(s,3600)
 advance(safe,3600)
 assert.ok(s.stats.quit>0)
 assert.ok(s.team.length>=1)
 assert.equal(safe.stats.quit,0)
 ok(safe,'rule',10)
 assert.ok(!safe.rules.includes(0))
 ok(safe,'rule',7)
 assert.ok(!safe.rules.includes(1))
})
test('continuity, deal cooldown and permanent redemption',()=>{
 const s=fresh()
 ok(s,'decide',0,0)
 assert.equal(act(s,'decide',0,0).ok,false)
 advance(s,120)
 assert.ok(!s.events.includes(1))
 advance(s,120)
 assert.ok(s.events.includes(1))
 ok(s,'decide',1,1)
 assert.equal(s.stats.arcs,1)
 ok(s,'promise',0)
 assert.equal(act(s,'promise',0).ok,false)
 ok(s,'fulfill')
 assert.equal(act(s,'promise',0).ok,false)
 ok(s,'start',8)
 const before=s.cash
 ok(s,'start',0);ok(s,'start',8)
 assert.equal(s.cash,before)
 advance(s,1200)
 assert.equal(act(s,'start',8).ok,false)
 assert.equal(s.products.length,1)
})
test('late game with all items, full team and a year of simulation',()=>{
 const s=fresh()
 s.cash=20000000
 ok(s,'lease',7)
 while(s.team.length<36){
  if(!s.pool.length)ok(s,'search',3)
  ok(s,'hire',0,1)
 }
 assert.equal(act(s,'lease',0).ok,false)
 FURN.forEach((x,i)=>ok(s,'buy',i))
 PERKS.forEach((x,i)=>ok(s,'perk',i))
 for(let i=0;i<8;i++){
  ok(s,'skill',i);ok(s,'lux',i)
 }
 advance(s,43200,true)
 assert.equal(s.team.length,36)
 assert.equal(view(s).cap,36)
 assert.equal(s.history.length,30)
 assert.equal(s.furn.length,40)
 assert.ok(s.cash>0&&Number.isFinite(s.cash))
 assert.ok(s.team.every(t=>t.mood>=0&&t.mood<=100&&t.energy>=0&&t.energy<=100))
})
test('all panels, tabs and bound handlers are reachable',()=>{
 const keys={hire:1,staff:1,projects:2,invest:1,office:3,rules:2,boss:4,finance:3,events:1,logs:1,awards:3}
 const s=fresh()
 ok(s,'buy',0);ok(s,'promise',0);advance(s,120)
 const ui={avatar:()=>'',icon:()=>'',open:()=>{},toast:()=>{},place:()=>{},focus:()=>{},action:()=>{}}
 function check(key,arg){
  const {html,bind,title}=panel(s,key,arg,ui)
  assert.ok(title)
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/)
  const ids=[...html.matchAll(/data-p="(\d+)"/g)].map(m=>m[1])
  bind({querySelectorAll:()=>ids.map(p=>({dataset:{p},addEventListener:(type,fn)=>{
   assert.equal(type,'click')
   assert.equal(typeof fn,'function')
  }}))})
 }
 for(const [key,n] of Object.entries(keys))for(let tab=0;tab<n;tab++)check(key,{tab})
 check('staff',1);check('staff',{id:1,confirm:true});check('office',FURN[0].name)
})
test('final-second rule and perk changes cannot evade accrued costs',()=>{
 const s=fresh()
 const relaxed=structuredClone(s)
 ok(s,'rule',0)
 ok(s,'perk',21)
 advance(s,119)
 const snapshot=JSON.parse(JSON.stringify(s))
 ok(snapshot,'rule',10)
 ok(snapshot,'perk',21)
 // Align the pre-settlement values because today's conversations can independently change mood.
 advance(relaxed,119)
 snapshot.team[0].mood=relaxed.team[0].mood=80
 snapshot.team[0].energy=relaxed.team[0].energy=80
 advance(snapshot,1)
 advance(relaxed,1)
 assert.equal(snapshot.history[0].ledger.福利,-Math.round(PERKS[21].cost*6*119/120))
 assert.ok(snapshot.credit<relaxed.credit-.99)
 assert.ok(snapshot.team[0].energy<relaxed.team[0].energy-8.8)
 assert.ok(snapshot.team[0].mood<relaxed.team[0].mood-4.8)
 advance(snapshot,120)
 assert.equal(snapshot.history[0].ledger.福利,0)
})
test('benefit costs track actual headcount and newly signed hires',()=>{
 const s=fresh()
 ok(s,'perk',0)
 advance(s,60)
 ok(s,'hire',0,1)
 advance(s,60)
 assert.equal(s.history[0].ledger.福利,-Math.round(PERKS[0].cost*6.5))
})
test('paid research can resume at zero percent without a second upfront fee',()=>{
 const s=fresh()
 ok(s,'start',8);ok(s,'start',0)
 const p=panel(s,'projects',{tab:1},{avatar:()=>'',icon:()=>''})
 assert.match(p.html,/继续/)
 assert.doesNotMatch(p.html,/研发 ¥5,000/)
})
test('contract quotation reflects work done under each policy',()=>{
 const s=fresh()
 const base=view(s).project.reward
 // Wait for the actual last second. Colleagues can change pace mid-project.
 while(view(s).project.seconds>1&&s.elapsed<120)advance(s,1)
 assert.equal(s.stats.jobs,0)
 assert.equal(view(s).project.seconds,1)
 ok(s,'rule',15)
 advance(s,1)
 assert.equal(s.stats.jobs,1)
 assert.ok(s.today.收款>=base)
 assert.ok(s.today.收款<base*1.01)
})
test('fractional daily credit stays precise without leaking floating-point text into panels',()=>{
 const s=fresh()
 for(const i of [0,1,5])ok(s,'rule',i)
 advance(s,119)
 for(const i of [0,1,5])ok(s,'rule',i)
 advance(s,1)
 assert.equal(s.credit,75.025)
 assert.equal(view(s).credit,75)
 // Older saves can already contain a floating-point tail.
 s.credit=75.02500000000002
 const ui={avatar:()=>'',icon:()=>''}
 for(const key of ['hire','staff','projects','invest','office','rules','boss','finance','events','logs','awards']){
  for(let tab=0;tab<4;tab++){
   const {html}=panel(s,key,{tab},ui)
   assert.doesNotMatch(html,/\d+\.\d{3,}/)
   if(['rules','boss'].includes(key))assert.match(html,/信用 75(?![\d.])/)
  }
 }
 assert.doesNotMatch(panel(s,'staff',1,ui).html,/\d+\.\d{3,}/)
})
