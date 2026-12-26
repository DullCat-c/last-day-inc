import {pending,outstanding} from './contracts.js'
import {house} from './temper.js'
import {fresh,view,advance} from './sim.js'
const prefix='doomed-company-v1:'
let bad=false
export function get(k,def=null){
 try{return JSON.parse(localStorage.getItem(prefix+k))??def}catch{return def}
}
export function put(k,obj){
 try{localStorage.setItem(prefix+k,JSON.stringify(obj));bad=false;return true}catch{bad=true;return false}
}
export function read(slot){
 let record=get(slot)
 try{
  if(!record||!Array.isArray(record.s.team)||(!record.s.team.length&&!record.s.origin)||!Number.isFinite(record.s.cash)||record.s.elapsed<0)return null
  view(record.s)
  return record
 }catch{return null}
}
export function away(s,seconds){
 if(s.registered===false||s.origin&&!s.stats.jobs&&s.current==null)return null
 const h=house(s),start=[h.dates,h.fights,h.groupsMade,h.settled]
 const before={delivered:s.biz?.delivered||0,collected:s.biz?.collected||0,cash:s.cash,income:s.stats.income,day:s.day,quit:s.stats.quit,jobs:s.stats.jobs,events:s.events.length,broken:s.stats.broken}
 let secs=Math.min(43200,Math.floor(seconds))
 if(secs<=0)return null
 advance(s,secs,true)
 const income=s.stats.income-before.income,net=s.cash-before.cash
 const people=[h.dates,h.fights,h.groupsMade,h.settled].map((v,i)=>v-start[i])
 return {seconds:secs,people,days:s.day-before.day,income,net,cost:income-net,quit:s.stats.quit-before.quit,jobs:s.stats.jobs-before.jobs,business:s.biz?{delivered:s.biz.delivered-before.delivered,collected:s.biz.collected-before.collected,left:outstanding(s)}:null,pending:s.events.length+pending(s),lost:s.stats.broken-before.broken}
}
export function load(slot,newGame=false){
 const prev=read(slot),data=newGame?null:prev
 const {s=fresh(),layout={},paused=false,speed=1,stamp=Date.now()}=data||{}
 house(s)
 if(!s.origin){s.tour=null;s.boss??='';s.look??=0}
 const secs=paused||s.registered===false||s.origin&&!s.stats.jobs&&s.current==null||s.tour===-1?0:(Date.now()-stamp)/1000
 return {s,layout,paused,speed,slot,revision:prev?.revision,report:away(s,secs)}
}
export function stale(g){return g.revision!==get(g.slot)?.revision}
export function save(g){
 const {s,layout,paused,speed,slot}=g
 if(stale(g))return false
 const stamp=Date.now(),revision=stamp+'-'+Math.random().toString(36).slice(2)
 const ok=put(slot,{s,layout,paused,speed,stamp,revision})
 if(ok){g.revision=revision;put('slot',slot)}
 return ok
}
export const failed=()=>bad
