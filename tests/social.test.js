import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from './legacy.js'
import {act,advance,metrics} from '../src/sim.js'
import {plotNow} from '../src/social.js'
import {link,gang,persona,rhythm,pressure,relationship,stance,trust} from '../src/temper.js'
import {stories} from '../src/gossip.js'
import {makeDay} from '../src/routine.js'
import {panel} from '../src/panels.js'
const ok=(s,...a)=>assert.ok(act(s,...a).ok)
const sample=(salt=365)=>{const s=fresh();s.soc.salt=salt;return s}
function run(s,kind,a=1,b=3){
 const next=()=>rhythm(s).slots.find(x=>x>s.elapsed%120)
 if(!next())advance(s,120-s.elapsed%120)
 if(kind)s.soc.requests.push({kind,ids:[a,b],reason:'测试安排'})
 advance(s,next()-s.elapsed%120)
 return plotNow(s)
}
test('daily timing, meeting, lunch, restroom and shift order vary without overlap',()=>{
 const s=sample(),clocks=new Set(),arrivals=new Set(),meals=new Set()
 for(let i=1;i<401;i++){
  s.day=i;s.rules=i%2?[7,11,8,3]:[0]
  const d=rhythm(s),plan=makeDay(s,s.team)
  clocks.add(JSON.stringify(d));arrivals.add(plan.map(x=>x[0].start).join())
  meals.add(plan.map(x=>x.find(j=>j.kind==='eat').desk?0:1).join())
  if(i%7===5&&s.rules.includes(11))assert.equal(d.exit,89)
  if(i%7===3&&s.rules.includes(8))assert.ok(d.skip)
  for(const line of plan){
   assert.ok(line.every((x,i)=>x.end>x.start&&x.end<=120&&(!i||x.start>=line[i-1].end)),JSON.stringify(line))
   assert.equal(line.at(-1).kind,'out')
  }
 }
 assert.ok(clocks.size>300&&arrivals.size>50&&meals.size>10)
})
test('people react differently to the same rule, perks and pay decisions',()=>{
 const s=sample()
 assert.equal(new Set(s.team.map(t=>persona(t).name)).size,6)
 const baseline=metrics(s).rate
 ok(s,'rule',0)
 assert.ok(pressure(s)>0&&trust(s.team[3])>trust(s.team[1]))
 assert.ok(stance(s,s.team[3])[1]>0&&stance(s,s.team[1])[1]<0)
 assert.equal(run(s).kind,'rant')
 ok(s,'rule',10);ok(s,'perk',1)
 assert.equal(run(s).kind,'tea')
 ok(s,'raise',2)
 assert.ok(link(s,4,2).heat>0)
 assert.notEqual(metrics(s).rate,baseline)
})
test('two dates can become exclusive, repeated fights can cause a breakup, leaving removes active ties',()=>{
 const s=sample()
 assert.equal(run(s,'date').kind,'date')
 assert.equal(run(s,'date').kind,'love')
 assert.equal(relationship(s,1,3)[0],'恋人')
 assert.equal(run(s,'date',1,2).kind,'tea')
 assert.equal(run(s,'fight').kind,'fight')
 assert.equal(relationship(s,1,3)[0],'情侣冷战')
 for(let i=0;i<2&&link(s,1,3).love;i++)run(s,'fight')
 assert.equal(relationship(s,1,3)[0],'前任')
 ok(s,'fire',1)
 assert.ok(!s.soc.cases.some(c=>c.ids.includes(1)))
 assert.ok(!Object.keys(s.soc.links).some(k=>k.split('-').includes('1')))
 assert.ok(!plotNow(s))
})
test('cliques form, affect others, and dissolve on leaving',()=>{
 const s=sample()
 const group=run(s,'clique')
 assert.equal(group.ids.length,3)
 const rival=s.team.filter(t=>!group.ids.includes(t.id))
 run(s,'clique',rival[0].id,rival[1].id)
 assert.equal(s.soc.groups.length,2)
 assert.ok(link(s,rival[0].id,1).heat>0)
 ok(s,'fire',group.ids[2])
 assert.ok(!gang(s,1));assert.equal(s.soc.groups.length,1)
})
test('all named choices have consequences, are charged once and produce a follow-up',()=>{
 for(const [index,row] of stories.entries())for(const j of [0,1]){
  const s=sample()
  s.soc.cases.push({id:99,index,ids:[1,3],day:1,due:3})
  const [label,cost,delta,, ,kind]=row[3+j]
  if(cost){
   s.cash=0
   assert.ok(!act(s,'respond',99,j).ok)
   assert.equal(s.soc.cases.length,1);s.cash=100000
  }
  ok(s,'respond',99,j)
  assert.equal(s.cash,100000-cost)
  assert.equal(trust(s.team[0]),62+delta)
  assert.ok(!act(s,'respond',99,j).ok)
  const p=run(s)
  assert.equal(p.base,kind)
  assert.equal(p.reason,label)
  assert.deepEqual(p.ids.slice(0,2),[1,3])
 }
})
test('mediating lowers tension, cannot be repeated and survives a saved game',()=>{
 const s=sample()
 run(s,'fight')
 const before=link(s,1,3).heat
 ok(s,'respond',[1,3],'coach')
 assert.equal(link(s,1,3).heat,before-14)
 assert.ok(!act(s,'respond',[1,3],'coach').ok)
 const resumed=JSON.parse(JSON.stringify(s))
 assert.equal(run(resumed).kind,'peace')
 assert.equal(link(resumed,1,3).heat,0)
})
test('offline social simulation is stable after reload, floor bounded and old saves migrate',()=>{
 const s=sample();delete s.soc
 const old=s.contacts['1-3']
 advance(s,1)
 assert.equal(old,s.contacts['1-3'])
 ok(s,'lease',1);for(let n=0;n<4;n++)ok(s,'hire',0,1)
 const a=structuredClone(s)
 advance(s,600)
 for(let i=0;i<600;i++)advance(a,1)
 assert.deepEqual(a.soc,s.soc);assert.deepEqual(a.contacts,s.contacts)
 run(s)
 assert.ok(plotNow(s,1).ids.every(id=>s.team.slice(8).some(t=>t.id===id)))
 assert.ok(!act(s,'respond',[1,s.team.at(-1).id],'coach').ok)
 advance(s,43200,true)
 assert.ok(s.soc.cases.length<=2&&s.soc.recent.length<=35)
 assert.ok(s.chats.length<=35)
 for(const t of s.team)assert.ok(s.team.filter(b=>link(s,t.id,b.id).love).length<=1)
 for(let tab=0;tab<4;tab++){
  const ui={icon:()=>'',avatar:()=>'',open(){},focus(){},toast(){}}
  const result=panel(s,'social',{tab},ui)
  assert.doesNotMatch(result.html,/undefined|NaN|\[object Object\]/)
 }
})
