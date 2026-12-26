import {rhythm} from '../src/temper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {FURN} from '../src/content.js'
import {makeDay,activity,useBonus,facilitySpot,phase,route,hit} from '../src/routine.js'
import {fresh} from './legacy.js'
test('one complete day for every team size',()=>{
 for(let n=1;n<=8;n++){
 const s=fresh();s.soc.salt=3
 while(s.team.length<n)s.team.push({...s.team[0],id:s.team.length+1})
 const plans=makeDay(s,s.team.slice(0,n));assert.equal(plans.length,n)
 for(const line of plans){
  assert.equal(line[0].kind,'in');assert.equal(line.at(-1).kind,'out')
  assert.ok(line.some(t=>t.kind==='eat'))
  assert.ok(line.every((t,i)=>t.end>t.start&&t.end<=120&&(!i||t.start>=line[i-1].end)))
 }
 const all=plans.flat()
 assert.ok([1,2].includes(all.filter(t=>t.kind==='wc').length))
 assert.equal(all.some(t=>t.kind==='present'),n>1)
 }
 const w=fresh();w.day=3;w.rules=[8]
 assert.equal(makeDay(w,w.team).flat().filter(t=>t.kind==='present').length,0)
 assert.match(phase(rhythm(w).lunch,w).name,/午餐/)
})
test('furniture interaction spots and daily bonus caps',()=>{
 const s=fresh()
 for(const f of FURN){
   const p=facilitySpot(f.name,{x:0,z:0,r:1})
   assert.ok(p.x>.5&&Math.abs(p.z)<.01)
   assert.ok(activity[p.kind])
   assert.ok(useBonus(s,1,f.name))
   assert.equal(useBonus(s,1,f.name),false)
 }
 assert.equal(Object.keys(s.visits).length,40)
})
test('walkable grid includes the annex and avoids solid obstacles',()=>{
 const b=[[2,0,1,1]],r=route({x:-6,z:0},{x:10,z:0},b)
 assert.equal(r.at(-1).x,10)
 assert.ok(r.every(p=>!hit(p.x,p.z,b,.22)))
})
