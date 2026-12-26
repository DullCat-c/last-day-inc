import {Vector3} from 'three'
import assert from 'node:assert/strict'
import test from 'node:test'
import {seat} from '../src/models.js'
import {FURN} from '../src/content.js'
import {facilitySpot,useBonus} from '../src/routine.js'
import {createLife} from '../src/life.js'
import {rhythm} from '../src/temper.js'
import {fresh} from './legacy.js'
import {advance} from '../src/sim.js'
function simulate(count,name,patrol=false){
 const s=fresh(),marks=[],poses=new Set()
 while(s.team.length<count)s.team.push({...s.team[0],id:s.team.length+1})
 s.team=s.team.slice(0,count)
 s.soc.salt=21
 if(patrol)s.soc.requests=[{kind:'slack',ids:[1,2],reason:'休息一下'}]
 const check=rhythm(s).first+8
 const actors=s.team.map((e,i)=>({e,id:e.id,root:{position:new Vector3(),visible:true},queue:[],seat:seat(i)}))
 const life=createLife({note(){},ui:{
  mark(id,k,time){marks.push([id,k,time])},used(id,name){return useBonus(s,id,name)}
 }})
 let spot=name?{...facilitySpot(name,{x:3.5,z:3.6,r:1}),fx:{visible:false}}:null
 life.configure(actors,[],spot?[spot]:[])
 if(name)life.request(name)
 for(let i=0;i<1200;i++){
  if(i)advance(s,.1)
  life.update(s,.1,patrol&&s.elapsed>=check,{x:-4,z:1})
  if(patrol&&s.elapsed>=check)assert.equal(actors.filter(a=>a.job?.plot?.hidden).length,0)
  assert.ok(actors.filter(a=>!a.root.visible&&a.kind==='wc').length<=1)
  for(const a of actors){
    assert.ok(Number.isFinite(a.root.position.x))
    poses.add(a.kind)
  }
 }
 return {marks,poses,s}
}
test('all 40 purchases receive a real visit and assigned pose',()=>{
 for(const f of FURN){
  const {poses,s}=simulate(6,f.name)
  const expected={'静音电话亭':'calling','桌面足球':'football'}[f.name]||facilitySpot(f.name,{x:0,z:0}).kind
  assert.ok(poses.has(expected),f.name+' -> '+expected)
  assert.ok(s.visits[f.name].count>=1)
 }
})
test('attendance per floor, lunch, privacy, and inspection dispersal',()=>{
 for(let n=1;n<=8;n++){
  const {marks}=simulate(n)
  for(const kind of ['in','out','meal'])assert.equal(marks.filter(m=>m[1]===kind).length,n)
 }
 assert.ok(simulate(6,null,true).marks.some(m=>m[1]==='slack'))
})
