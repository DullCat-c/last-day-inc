import {persona,affinity,link,rhythm,roll,gang} from './temper.js'
import {FURN} from './content.js'
const {PI,abs,round,sin,cos}=Math
export const hit=(x,z,blocks,w=0,h=w)=>blocks.some(([X,Z,a,d])=>abs(X-x)<a+w&&abs(Z-z)<d+h)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bounds=p=>p.x>=-7&&p.x<=11&&p.z>=-4.75&&p.z<=4.75
export function route(from,to,blocks){
 // 25 cm cells. Test the two adjacent cells before allowing a diagonal.
 const code=(x,z)=>(round(z*4)+21)*96+round(x*4)+32
 const pt=n=>({x:(n%96-32)/4,z:(Math.floor(n/96)-21)/4})
 const prev=new Int16Array(96*44).fill(-1),start=code(from.x,from.z),end=code(to.x,to.z)
 const q=[start],cache=new Int8Array(prev.length)
 let best=start,near=Infinity
 prev[start]=start
 function free(v){
  if(!cache[v]){const p=pt(v);cache[v]=bounds(p)&&!hit(p.x,p.z,blocks,.265)?1:-1}
  return cache[v]===1
 }
 for(let i=0;i<q.length;i++){
  const n=q[i],d=dist(pt(n),to)
  if(d<near){near=d;best=n}
  if(n===end)break
  for(const k of [-1,1,96,-96,95,-95,97,-97]){
   let m=n+k
   if(prev[m]!==-1||!free(m))continue
   if(abs(k)>1&&abs(k)!==96){let dz=k>0?96:-96;if(!free(n+dz)||!free(m-dz))continue}
   prev[m]=n;q.push(m)
  }
 }
 const r=[]
 for(let n=best;n!==start;n=prev[n])if(!r.length||n-prev[n]!==r.at(-1).dir)r.push({...pt(n),dir:n-prev[n]})
 r.reverse()
 if(near<=.35&&bounds(to)&&!hit(to.x,to.z,blocks,.18))r.push(to)
 return r
}
export const door={x:5.81,z:-4.55},punch={x:6.04,z:-3.5},wc={x:10.34,z:-4.46}
export const chairs=[{x:7.65,z:.09,rot:0},{x:9.31,z:.09,rot:0},{x:7.65,z:2.65,rot:PI},{x:9.31,z:2.65,rot:PI}]
export function phasesFor(s){
 const d=rhythm(s)
 if(s.team.length===1)return [[0,'上班打卡','和第一位员工打个招呼。'],[d.meet,'专心赶工','暂时不用开会。'],[d.lunch,'午餐时间','一个人的午餐，等新搭档加入吧。'],[d.after,'午后工作','把今天的订单做完。'],[d.exit,'下班打卡','明天见！']].map(([start,name,description])=>({start,name,description,time:stamp(start)}))
 return [
 [0,'上班打卡',s.rules.includes(7)?'弹性上班，今天有人晚点到。':'大家陆续到岗，刷卡顺序每天都有变化。'],
 [d.meet,d.skip?'自由工作':'早会时间',d.skip?'今天不集体开会。':'轮流排班，爱表达的同事更愿意主持。'],
 [d.first,'上午茶歇','留意同事们的悄悄话，或去人际看看最新关系。'],
 [d.lunch,'午餐时间','好友和恋人更愿意拼桌，闹矛盾的同事会尽量错开。'],
 [d.after,'午后休整','有人去洗手间，有人去沙发上歇脚。'],
 [d.last,'午后插曲','可能有人抱团摸鱼，也可能有人在谈恋爱。'],
 [Math.min(d.exit-.5,d.last+13),'交付冲刺','交付在即，大家各自收尾。'],
 [d.exit,'下班打卡','提包刷卡，明天见。']
 ].filter((p,i)=>i!==6||p[0]<d.exit-1).map(([start,name,description])=>({start,name,description,time:stamp(start)}))
}
export function stamp(t){const m=Math.floor(t)*5;return String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
export const phase=(t,s)=>phasesFor(s).findLast(p=>t%120>=p.start)
export const activity={
 in:'上班打卡',out:'下班打卡',arrive:'进门打卡',exit:'提包下班',line:'排队等候',wc:'使用洗手间',wash:'洗手',eat:'吃午饭',listen:'听会记笔记',present:'主持早会',raise:'举手发言',slack:'围观摸鱼',gaming:'玩街机',read:'翻资料',water:'给绿植浇水',relax:'沙发休息',coffee:'喝咖啡',brief:'看数据',write:'写白板',lamp:'灯下阅读',snack:'取点心',type:'使用工作台',pour:'接咖啡',off:'已下班',away:'还没到',fetch:'开冰箱',touch:'操作设备'
}
export function makeDay(s,crew,plot){
 const n=crew.length,lines=crew.map(()=>[]),d=rhythm(s),rules=s.rules
 const add=(i,start,end,kind,spot={},meta={})=>lines[i].push({start,end,kind,...spot,...meta})
 const score=(i,k)=>roll(s,10000+crew[i].id*23+k)
 const sorted=f=>crew.map((_,i)=>i).sort((i,j)=>f(j)-f(i))
 if(s.theme===8){
  if(n){
   add(0,.12,1.4,'in',punch,{rot:1.74})
   add(0,d.lunch,d.after-.2,'eat',{rot:.24},{sit:true,desk:true,group:'meal'})
   add(0,d.exit,d.exit+8.15,'out',punch,{rot:1.74,slot:d.exit+6.65,index:0})
  }
  return lines
 }
 const people=sorted(i=>score(i,1)+persona(crew[i]).out*.057)
 const arrival=sorted(i=>score(i,2)+(persona(crew[i]).i===3?.33:0))
 const leave=sorted(i=>score(i,3)+(persona(crew[i]).i===6?.42:0))
 const members=plot?.ids||[]
 const toilet=sorted(i=>score(i,4)).filter(i=>!members.includes(crew[i].id))
 const host=people[0]
 const lunchHost=sorted(i=>score(i,5))[0]
 const meals=sorted(i=>{
  if(i===lunchHost)return 8
  const a=crew[i].id,b=crew[lunchHost].id,p=link(s,a,b)
  return score(i,6)+affinity(s,a,b)/130+(p.love?1.8:0)+(gang(s,a)?.ids.includes(b)?.5:0)-p.heat/45
 })
 const mCount=Math.min(n,2+Math.floor(roll(s,14)*3))
 const eatCount=2+Math.floor(roll(s,15)*3)
 for(let i=0;i<n;i++){
  const delay=i*1.27+score(arrival[i],8)*.13+(rules.includes(7)?i*.18:0)
  add(arrival[i],delay,delay+1.13,'in',punch,{rot:1.74})
  if(i<mCount&&!d.skip&&n>1){
   const kind=['present','listen','raise','listen'][i]
   const point=i===0?{x:6.44,z:1.3,rot:1.45}:chairs[i-1]
   const stand=rules.includes(3)&&i!==0
   add(people[i],d.meet+i*.24,d.first-.12,kind,stand?{x:point.x,z:i===3?3.43:-.74,rot:point.rot}:point,{sit:i>0&&!stand,group:'meeting',leader:host})
  }
  const table=i<eatCount
  add(meals[i],d.lunch+score(i,7)*1.7,d.after-.25-score(i,9)*1.7,'eat',table?chairs[i]:{rot:.24},{sit:true,desk:!table,group:'meal'})
  if(i<toilet.length&&i<(roll(s,16)<.35?1:2)&&d.noon+(i?15:9)<d.last){
   const a=toilet[i],start=d.noon,shift=i*5.4
   if(i)add(a,start,start+7.91,'line',{x:10.33,z:-2.17,rot:PI})
   add(a,i?start+7.91:start,start+7.88+shift,'wc',wc,{rot:PI,enter:start+5.1+shift})
   add(a,start+7.88+shift,Math.min(d.last-.1,start+11.1+shift),'wash',{x:8.77,z:-3.33,rot:PI})
  }
  const slot=d.exit+6.65+i*1.34
  add(leave[i],d.exit+1.34*i,Math.min(119.95,slot+1.5),'out',punch,{rot:1.74,slot,index:i})
 }
 for(const l of lines)l.sort((a,b)=>a.start-b.start)
 return lines
}
// Each row is the action, approach distance, effect field, and one-time daily gain.
export const uses={
 plant:['water',.86,'mood',3],sofa:['relax',.96,'energy',8],coffee:['coffee',1.04,'energy',6],
 shelf:['read',.9,'skill',1],screen:['brief',1.07,'skill',1],game:['gaming',1.13,'mood',6],
 light:['lamp',.89,'energy',4],desk:['type',.93,'skill',1],fridge:['snack',1,'energy',5],board:['write',.81,'skill',1]
}
export function facilitySpot(name,l){
 const f=FURN.find(x=>x.name===name),[kind,d,k,amt]=uses[f.kind],a=(l.r||0)*PI/2
 return {x:l.x+d*sin(a),z:l.z+d*cos(a),kind,rot:a+PI,sit:kind==='relax',origin:l,name,
 benefit:({mood:'心情',energy:'体力',skill:'技能'})[k]+' +'+amt,field:k,amount:amt}
}
export function useBonus(s,id,name){
 const e=s.team.find(t=>t.id===id)
 if(!e)return false
 const {field,amount}=facilitySpot(name,{x:0,z:0})
 s.visits??={}
 const prev=s.visits[name],reward=prev?.day!==s.day
 if(reward)e[field]=Math.min(field==='skill'?150:100,e[field]+amount)
 s.visits[name]={count:(prev?.count||0)+1,day:s.day,employee:e.name,id,time:stamp(s.elapsed%120)}
 return reward
}
