import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,advance,inspect,metrics,quote,view} from '../src/sim.js'
import {fee,nextCap,nextGoal,unlock,projectLock,hireLock,home,studio} from '../src/startup.js'
import {PROJECTS} from '../src/content.js'
import {load,save,away} from '../src/save.js'
const names={boss:'宋小雨',company:'橘子汽水社',look:-1,path:1}
const ok=(s,...args)=>{const r=act(s,...args);assert.ok(r.ok,args+' '+r.msg)}
const newCo=(path=1)=>{const s=fresh();ok(s,'found',{...names,path});return s}
const first=(path=1)=>{const s=newCo(path);ok(s,'start',16);advance(s,quote(s,16).seconds);return s}
test('blank opening, explicit registration, no generated staff, activity or first contract',()=>{
 const s=fresh()
 for(const op of ['start','hire','search','lease','identity','auto'])assert.equal(act(s,op,0,1).ok,false)
 for(const change of [{boss:'  '},{company:'\u200b'},{look:42},{path:-1}])assert.equal(act(s,'found',{...names,...change}).ok,false)
 advance(s,3600)
 assert.equal(s.registered,false)
 assert.equal(s.company,'')
 ok(s,'found',{...names,boss:' 宋小雨  '})
 assert.equal(s.boss,names.boss)
 assert.equal(act(s,'found',names).ok,false)
 advance(s,43200,true)
 assert.deepEqual([s.elapsed,s.day,s.cash,s.theme,s.current],[0,1,1000,home,null])
 assert.deepEqual([s.team,s.events,s.pool,s.contacts],[[],[],[],{}])
 assert.deepEqual([metrics(s).out,view(s).pending,nextCap(s)],[0,0,0])
 assert.equal(nextGoal(s)[0],'projects')
 for(const k of ['staff','hire','office','rules','social','invest','research'])assert.ok(unlock(s,k))
 assert.deepEqual(PROJECTS.map((p,i)=>i).filter(i=>!projectLock(s,i)),[16,17,18])
 for(const [op,i] of [['start',0],['rule',0],['search',0],['lease',9],['buy',0],['invest',0]])assert.equal(act(s,op,i).ok,false)
})
test('the three backgrounds affect gameplay and survive changes to the business card',()=>{
 const tech=newCo(0),sales=newCo(1),hr=newCo(2)
 assert.equal(metrics(tech).rate,metrics(hr).rate*1.25)
 assert.equal(quote(sales,16).reward,454)
 assert.deepEqual([fee(hr,210),fee(tech,210)],[315,420])
 ok(hr,'identity',{...names,boss:'薯条',company:'土豆社',look:-3})
 assert.deepEqual([hr.path,hr.boss,hr.company,hr.look],[2,'薯条','土豆社',-3])
})
test('solo save survives reload and idle time never makes a hiring decision',()=>{
 const mem=new Map()
 globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
 const a=load(1,true)
 ok(a.s,'found',names);assert.ok(save(a))
 const b=load(1)
 assert.equal(b.s.boss,names.boss);assert.deepEqual(b.s.team,[])
 ok(b.s,'start',16);inspect(b.s)
 assert.equal(quote(b.s,16).seconds,16)
 inspect(b.s);assert.equal(quote(b.s,16).seconds,16)
 advance(b.s,8);inspect(b.s)
 assert.deepEqual([b.s.cash,b.s.stats.jobs,b.s.team.length],[1454,1,0])
 assert.ok(save(b))
 const {s}=load(1)
 const report=away(s,43200)
 assert.ok(report.jobs>20);assert.ok(s.pool.length);assert.equal(s.team.length,0)
 assert.equal(metrics(s).out,0);assert.equal(s.stats.hires,0)
 assert.deepEqual(s.events,[]);assert.equal(Object.keys(s.soc.plots).length,0)
})
test('hire one at a time, require actual floor space, salaries and ordered unlocks',()=>{
 const s=first()
 assert.equal(nextGoal(s)[0],'hire')
 const candidate=s.pool[0],cash=s.cash
 ok(s,'hire',0,1)
 assert.equal(s.team.length,1)
 assert.equal(s.firstHire,candidate.name)
 assert.equal(metrics(s).wages,candidate.salary)
 assert.equal(s.cash,cash-2*candidate.salary)
 assert.ok(unlock(s,'social'));assert.equal(unlock(s,'office'),'')
 assert.equal(act(s,'hire',0,1).ok,false)
 assert.equal(act(s,'lease',studio).ok,false)
 advance(s,60);ok(s,'lease',studio)
 assert.equal(metrics(s).rent,120);assert.equal(act(s,'lease',0).ok,false)
 ok(s,'hire',0,1)
 assert.equal(s.team.length,2);assert.equal(unlock(s,'social'),'');assert.equal(unlock(s,'research'),'')
 assert.ok(unlock(s,'invest'));assert.ok(hireLock(s))
 assert.equal(act(s,'hire',0,1).ok,false)
 advance(s,60);ok(s,'hire',0,1)
 assert.equal(unlock(s,'invest'),'');assert.equal(s.team.length,3)
 assert.equal(act(s,'hire',0,1).ok,false)
 advance(s,300);ok(s,'lease',0)
 assert.equal(view(s).cap,8)
})
test('each milestone adds a single position, not a ready-made team',()=>{
 const s=newCo()
 let last=0
 for(let i=1;i<=80;i++){
  s.stats.jobs=i
  const count=nextCap(s)
  assert.ok(count>=last&&count-last<=1)
  last=count
 }
 assert.equal(last,36);assert.deepEqual(s.team,[])
})
