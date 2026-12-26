import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from './legacy.js'
import {act} from '../src/sim.js'
import {save,load,read,away} from '../src/save.js'
import {news} from '../src/chat.js'
const mem=new Map()
globalThis.localStorage={getItem:key=>mem.get(key)||null,setItem:(key,v)=>mem.set(key,v)}
test('stale windows do not erase employee or furniture changes',()=>{
 let a=load(1,true);a.s=fresh()
 assert.ok(save(a))
 let b=load(1)
 act(b.s,'hire',0,1)
 act(b.s,'buy',0)
 b.layout={'永不枯萎的绿萝':{floor:0,x:1.5,z:4.25}}
 assert.ok(save(b))
 assert.equal(save(a),false)
 assert.equal(read(1).s.team.length,7)
 assert.equal(read(1).layout['永不枯萎的绿萝'].x,1.5)
})
test('paused saves never earn offline and reports reconcile',()=>{
 let p=load(2,true);p.s=fresh()
 p.paused=true
 save(p)
 const key='doomed-company-v1:2'
 let record=read(2);record.stamp-=115000;mem.set(key,JSON.stringify(record))
 assert.equal(load(2).s.elapsed,0)
 const s=fresh(),start=s.cash
 const r=away(s,999999)
 assert.equal(r.seconds,43200)
 assert.equal(s.cash-start,r.income-r.cost)
 assert.equal(load(1).s.team.length,7)
})
test('employees discuss choices with bounded chat history',()=>{
 let s=fresh()
 const a={perks:[],rules:[],patrol:1}
 news(s,null,a)
 news(s,a,{...a,rules:[0]})
 assert.match(s.chats[0].lines[0].text,/996/)
 for(let i=0;i<80;i++)news(s,a,{...a,patrol:2})
 assert.equal(s.chats.length,35)
 assert.notEqual(s.chats[0].lines[0].id,s.chats[0].lines[1].id)
})
