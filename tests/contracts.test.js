import test from 'node:test'
import assert from 'node:assert/strict'
import {act,advance,fresh,inspect,metrics,quote,view} from '../src/sim.js'
import {away} from '../src/save.js'
import {fresh as legacy} from './legacy.js'
import {assigned,briefs,clients,defaultQuote,terms,staffing,suggested,routeOpen,slots,pending,outstanding,risk,relation,travel} from '../src/contracts.js'
import {panel} from '../src/panels.js'
const ok=(s,op,...args)=>{const r=act(s,op,...args);assert.ok(r.ok,op+' '+r.msg)}
const deal=(s,op,...args)=>ok(s,'biz:'+op,...args)
const blocked=(s,op,...args)=>assert.equal(act(s,'biz:'+op,...args).ok,false)
const copy=s=>JSON.parse(JSON.stringify(s))
const co=(n=2)=>{
 const s=fresh()
 s.seed=375;s.soc.salt=365
 ok(s,'found',{boss:'柳叶',company:'汽水工坊',path:1,look:-1})
 ok(s,'start',16);advance(s,210)
 if(n)ok(s,'hire',0,1)
 if(n>=2){ok(s,'lease',9);ok(s,'hire',0,1)}
 s.seed=9
 return s
}
const agree=(s,d,q=defaultQuote)=>{
 deal(s,'quote',d.id,q)
 if(d.counter)deal(s,'agree',d.id)
 assert.ok(d.deal)
}
const signed=()=>{
 const s=co()
 deal(s,'seek',1)
 const d=s.biz.leads[0]
 agree(s,d,{price:125,deposit:60,period:80})
 deal(s,'sign',d.id,[1,2])
 return [s,d]
}
const until=(s,fn)=>{for(let n=0;n<1200&&!fn();n++)advance(s,1);assert.ok(fn())}
test('gated acquisition, first daily visit, paid refresh and time-limited leads',()=>{
 const g=fresh()
 ok(g,'found',{boss:'风',company:'工作室',path:0,look:0})
 blocked(g,'seek',0)
 const s=co(0),before=s.cash
 blocked(s,'seek',1)
 assert.equal(travel(s,0),0)
 deal(s,'seek',0)
 assert.equal(s.cash,before)
 const d=s.biz.leads[0]
 assert.equal(new Set(s.biz.leads.map(x=>x.c)).size,3)
 agree(s,d);deal(s,'seek',0)
 assert.equal(s.cash,before-120)
 assert.ok(s.biz.leads.includes(d))
 advance(s,360);assert.equal(travel(s,0),0)
 assert.equal(s.biz.leads.length,0);blocked(s,'sign',d.id,[0])
})
test('bids lock price, deposit and deadline, counteroffer can be refused or accepted once',()=>{
 const s=co()
 deal(s,'seek',1)
 const [d,e]=s.biz.leads
 const cash=s.cash
 const high={price:150,period:125,deposit:60}
 assert.ok(terms(s,d,defaultQuote).interest>terms(s,d,high).interest)
 blocked(s,'quote',d.id,{...high,price:-10});blocked(s,'sign',d.id,[1])
 deal(s,'quote',d.id,high);assert.ok(d.counter)
 const amount=d.counter.advance
 deal(s,'agree',d.id);blocked(s,'agree',d.id);blocked(s,'quote',d.id,defaultQuote)
 deal(s,'quote',e.id,high);deal(s,'quote',e.id,high)
 assert.equal(s.biz.leads.includes(e),false);assert.equal(s.cash,cash)
 deal(s,'sign',d.id,suggested(s,d))
 blocked(s,'sign',d.id,[1])
 assert.equal(s.cash,cash+amount)
 assert.equal(d.due-s.elapsed,Math.round(d.duration*1.25))
})
test('solo founder is exclusive, preserves paused quick work and resumes after signoff',()=>{
 const s=co(0)
 deal(s,'seek',0)
 const d=s.biz.leads[0];agree(s,d);deal(s,'sign',d.id,[0])
 const current=s.current,progress=s.works[current],money=s.cash,earned=s.stats.jobs
 assert.ok(assigned(s,0));assert.equal(quote(s,current).rate,0)
 inspect(s);advance(s,5);assert.equal(s.works[current],progress)
 assert.equal(s.cash,money);assert.ok(d.done>0)
 until(s,()=>s.biz.bills.length>0)
 assert.equal(s.stats.jobs,earned+1)
 assert.ok(!assigned(s,0));assert.ok(quote(s,current).rate>0)
 assert.equal(s.cash,money)
 advance(s,1);assert.ok(s.works[current]>progress)
})
test('parallel orders do not share employees, upfront vendors charged once and no unstaffed work',()=>{
 const s=co(),before=metrics(s).power
 deal(s,'seek',1)
 const [d,e]=s.biz.leads
 agree(s,d);agree(s,e)
 assert.deepEqual(suggested(s,d),[1,2])
 assert.equal(briefs[d.t].roles.length,2)
 blocked(s,'sign',d.id,[]);blocked(s,'sign',d.id,[1,1]);blocked(s,'sign',d.id,[666])
 const pay=d.deal.advance,cash=s.cash,cost=staffing(s,d,[1]).cost
 assert.ok(cost>0);deal(s,'sign',d.id,[1])
 assert.equal(s.cash,cash+pay-cost)
 assert.ok(metrics(s).power<before)
 deal(s,'assign',d.id,[1]);assert.equal(s.cash,cash+pay-cost)
 blocked(s,'sign',e.id,[1,0]);deal(s,'assign',d.id,[1,2])
 deal(s,'sign',e.id,[0]);assert.equal(s.biz.active.length,2)
 blocked(s,'assign',d.id,[0])
 assert.equal(metrics(s).power,0)
 const t=s.works[s.current];advance(s,3)
 assert.equal(s.works[s.current],t)
 assert.ok(d.done>0&&e.done>0)
 assert.equal(d.payroll,3*(210+260))
})
test('scope changes, delay choices, team mood, actual cash flow and future client referrals',()=>{
 const [s,d]=signed()
 until(s,()=>d.issue==='scope')
 const work=d.total,amount=d.price,deadline=d.due
 advance(s,3);assert.equal(d.due,deadline+3);assert.equal(pending(s),1)
 const good=copy(s);deal(good,'resolve',d.id,1);assert.equal(relation(good,d.c),7)
 deal(s,'resolve',d.id,2);blocked(s,'resolve',d.id,0)
 assert.ok(d.total>work);assert.equal(d.price,amount+Math.round(amount*.16))
 until(s,()=>d.issue==='delay')
 const prior=copy(s),mood=s.team[0].mood
 deal(s,'resolve',d.id,1);assert.equal(s.team[0].mood,mood-5)
 const budget=prior.cash;deal(prior,'resolve',d.id,2)
 assert.equal(prior.cash,budget-Math.ceil(d.price*.08))
 until(s,()=>s.biz.bills.length)
 assert.equal(outstanding(s),d.price-d.advance-d.penalty)
 assert.ok(!s.biz.active.length)
 blocked(s,'collect',d.id,0);advance(s,18)
 assert.ok(d.overdue);assert.equal(pending(s),1)
 const cash=s.cash,owed=d.left
 const rebate=copy(s),phone=copy(s),patient=copy(s)
 deal(phone,'collect',d.id,0);blocked(phone,'collect',d.id,0);advance(phone,61)
 assert.equal(phone.biz.collected,d.price-d.penalty)
 deal(rebate,'collect',d.id,1);assert.equal(rebate.cash,cash+owed-Math.ceil(owed*.12))
 advance(patient,180);assert.equal(patient.biz.collected,d.price-d.penalty)
 deal(s,'collect',d.id,2);assert.equal(s.cash,cash+owed-Math.ceil(owed*.05))
 assert.equal(d.paid+d.cut+d.penalty,d.price)
 assert.equal(pending(s)+outstanding(s),0)
 blocked(s,'collect',d.id,1)
 deal(s,'pursue',d.c,d.channel);blocked(s,'pursue',d.c,1)
 assert.equal(s.biz.leads[0].c,d.c)
})
test('vacant team requires replacement, unattended contract is rescued, overdue deductions capped',()=>{
 const [s,d]=signed()
 ok(s,'fire',1)
 assert.deepEqual(d.ids,[2])
 assert.ok(staffing(s,d).vacant.length)
 deal(s,'assign',d.id,[0,2])
 assert.equal(staffing(s,d).vacant.length,0)
 const r=co()
 deal(r,'seek',0)
 const lead=r.biz.leads[0]
 agree(r,lead);deal(r,'sign',lead.id,[1])
 ok(r,'fire',1);assert.deepEqual(lead.ids,[])
 assert.equal(pending(r),1)
 advance(r,44);assert.equal(lead.done,0)
 advance(r,2);assert.ok(lead.rescue)
 advance(r,800)
 assert.ok(lead.delayPenalty>0)
 assert.ok(lead.delayPenalty<=Math.round(lead.price*.2))
 assert.equal(lead.paid+lead.penalty,lead.price)
})
test('save during change request, policy fallback, deterministic offline recovery and exact ledger',()=>{
 const [s,d]=signed()
 deal(s,'policy',1)
 until(s,()=>d.issue)
 const a=copy(s),b=copy(s),cash=a.cash
 const report=away(a,625)
 for(let i=0;i<625;i++)advance(b,1)
 assert.deepEqual(a.biz,b.biz)
 assert.deepEqual(view(a),view(b))
 assert.equal(a.cash-cash,report.income-report.cost)
 assert.equal(report.business.delivered,1)
 assert.equal(report.business.left,0)
 assert.equal(report.business.collected,a.biz.collected-d.advance)
 assert.match(JSON.stringify(a.biz.archive),/托管选择「免费帮忙」/)
 const old=a.biz.collected
 away(a,43200);assert.equal(a.biz.collected,old)
})
test('legacy saves get advanced leads, strict job coverage and distinct client risk profiles',()=>{
 const s=legacy()
 assert.equal(slots(s),3);assert.equal(routeOpen(s,2),true)
 deal(s,'seek',2)
 for(const d of s.biz.leads){
  assert.ok(briefs[d.t].roles.length>=3)
  agree(s,d);blocked(s,'sign',d.id,[1])
 }
 const d=s.biz.leads[0]
 assert.ok(risk(s,{...d,c:7}).debt>risk(s,{...d,c:8}).debt)
 assert.ok(risk(s,{...d,c:6,ids:[1]}).scope<risk(s,{...d,c:6}).scope)
 assert.ok(risk(s,{...d,c:11,ids:[6]}).delay<risk(s,{...d,c:11}).delay)
 assert.equal(new Set(briefs.flatMap(p=>p.roles)).size,10)
 assert.equal(clients.length,12)
})
test('project screens remain finite with all staff occupied, including unsafe custom boss names',()=>{
 const s=co(0)
 s.boss='<img>';s.company='<script>'
 deal(s,'seek',0)
 const d=s.biz.leads[0];agree(s,d);deal(s,'sign',d.id,[0])
 const ui={avatar:()=>'',icon:()=>''}
 for(const arg of [{tab:0},{tab:2},{tab:3},{tab:3,edit:d.id},{tab:4}]){
  const html=panel(s,'projects',arg,ui).html
  assert.doesNotMatch(html,/<img|<script|undefined|NaN|Infinity|\[object Object\]/)
 }
})
