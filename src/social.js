import {chat} from './chat.js'
import {RULES,PERKS,LUX} from './content.js'
import {affinity,cap,gang,house,link,pairKey,persona,pressure,roll,trust} from './temper.js'
import {stories,chatter} from './gossip.js'
const member=(s,id)=>s.team.find(t=>t.id===id)
const names=(s,ids)=>ids.map(id=>member(s,id)?.name).filter(Boolean).join('、')
const clock=s=>String(9+Math.floor(s.elapsed%120/12)).padStart(2,'0')+':'+String(s.elapsed%12*5).padStart(2,'0')
const journal=(s,kind,ids,text,visible=true)=>{
 const row={kind,ids:[...ids],day:s.day,time:clock(s),text}
 const h=house(s)
 h.recent.unshift(row);if(h.recent.length>35)h.recent.pop()
 if(visible){s.logs.unshift({day:s.day,text,time:row.time});s.logs.length=Math.min(s.logs.length,90)}
}
function trustChange(t,n,why,s){
 const old=trust(t)
 t.trust=cap(old+n)
 t.thought={why,day:s.day,delta:Math.round((t.trust-old)*10)/10}
}
export function bond(s,a,b,d,h=0){
 const k=pairKey(a,b),p=house(s).links[k]??={spark:0,heat:0}
 const before=affinity(s,a,b)
 s.contacts[k]=cap(before+d)
 if(before<75&&s.contacts[k]>=75&&!p.awarded){p.awarded=true;s.stats.friends++}
 p.heat=cap(p.heat+h)
 return p
}
const titles=['续命咖啡社','反内卷联盟','带薪干饭团','走廊情报局','准点跑路组','摸鱼研究所','快乐水同盟','工位互救会','早八幸存者','永不背锅团','周五盼盼队','午休保卫科']
const nicknames={date:'有点心动',love:'正式交往',sweet:'情侣约会',split:'和平分手',fight:'当场吵架',peace:'握手言和',help:'搭档救火',clique:'小圈子碰头',rant:'背后吐槽',tea:'一起喝茶',slack:'组团摸鱼'}
export const titleOf=kind=>nicknames[kind]||({boss:'老板拍板',policy:'老板决策',staff:'人事变动',group:'小圈子',inspect:'突击巡视',case:'办公室风波'}[kind]||'办公室逸闻')
function disband(s,g,why){
 if(!g)return
 const h=house(s)
 h.groups=h.groups.filter(c=>c!==g)
 journal(s,'group',g.ids,'「'+g.name+'」'+why+'，小群解散了。')
}
export function leave(s,t){
 const h=house(s),g=gang(s,t.id)
 for(const a of s.team){
  if(a===t)continue
  const p=link(s,t.id,a.id)
  if(p.love||g?.ids.includes(a.id)||affinity(s,t.id,a.id)>=75){
   a.mood=cap(a.mood-(p.love?9:3))
   trustChange(a,-3,t.name+'离开了公司',s)
   if(p.love)journal(s,'staff',[a.id],a.name+'把和'+t.name+'的合照收进了抽屉。')
  }
  delete h.links[pairKey(t.id,a.id)]
 }
 if(g)disband(s,g,'少了'+t.name)
 for(const k of ['requests','cases'])h[k]=h[k].filter(x=>canCoach(s,x.ids))
 h.plots={}
}
export function dawn(s){
 const h=house(s)
 h.plots={}
 h.cases=h.cases.filter(c=>{
  if(c.due>=s.day)return true
  journal(s,'case',c.ids,'「'+stories[c.index][1]+'」没等到回复，当事人决定自己处理。',false)
  return false
 })
 for(const p of Object.values(h.links)){
  p.heat=cap(p.heat-(s.perks.includes(11)?12:4))
  if(p.spark&&!p.love&&s.day-(p.when||0)>6)p.spark=0
 }
 for(const t of s.team){
  const p=persona(t),n=pressure(s)
  const shift=(62-trust(t))*.045+Math.max(-2.5,Math.min(1.6,-n*p.sense*.095))
  t.trust=cap(Math.round((trust(t)+shift)*10)/10)
 }
 for(const g of [...h.groups]){
  if(s.day-g.last>7){disband(s,g,'太久没碰头');continue}
  for(const id of g.ids){
   const t=member(s,id)
   if(t&&t.energy<40)t.energy=cap(t.energy+2)
  }
 }
}
const both=(s,ids)=>ids.every(id=>member(s,id))
const related=(s,id)=>s.team.find(t=>t.id!==id&&link(s,id,t.id).love)
function queue(s,ids,kind,reason){
 const h=house(s)
 h.requests.push({ids:ids.slice(0,2),kind,reason})
}
export function followCost(s,id,which){
 const h=house(s)
 if(which==='coach')return h.coached!==s.day?350:null
 const c=h.cases.find(x=>x.id===id)
 return c&&[0,1].includes(which)?stories[c.index][3+which][1]:null
}
export function answer(s,id,which){
 const h=house(s),c=h.cases.find(x=>x.id===id),coaching=which==='coach'
 if(coaching){
  const ids=id,[a,b]=ids
  const heal=link(s,a,b).heat>=20
  h.coached=s.day
  bond(s,a,b,6,heal?-14:0)
  queue(s,ids,heal?'peace':'help',heal?'老板私下调解':'老板安排结对')
  journal(s,'boss',ids,'你请'+names(s,ids)+(heal?'坐下谈谈。':'一起做个小项目。'))
  return '已安排，下一次空闲时两人会碰头'
 }
 const row=stories[c.index],[name,,change,d,heat,action,reply]=row[3+which]
 const [a,b]=c.ids
 const g=gang(s,a)
 if(g&&g.ids.includes(b)&&(name==='拆开小组轮岗'||name==='公开文档，轮流主持'))disband(s,g,'分工调整')
 for(const i of c.ids)trustChange(member(s,i),change,name,s)
 bond(s,a,b,d,heat)
 queue(s,c.ids,action,name)
 h.cases=h.cases.filter(x=>x!==c)
 h.handled++
 journal(s,'boss',c.ids,'你决定「'+name+'」，'+names(s,c.ids)+(change<0?'脸色变了。':'记住了这次决定。'))
 chat(s,a,b,'老板选了「'+name+'」。',reply)
 return reply
}
export function canCoach(s,ids){
 return Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1]&&both(s,ids)&&
  Math.floor(s.team.indexOf(member(s,ids[0]))/8)===Math.floor(s.team.indexOf(member(s,ids[1]))/8)
}
// A decision can affect today's conversations once. Active rules continue to affect habits and output.
export function decision(s,op,i,j){
 const h=house(s)
 let amount=0,why,action,who
 if(op==='rule'||op==='perk'){
  const rule=op==='rule',item=(rule?RULES:PERKS)[i],on=(rule?s.rules:s.perks).includes(i)
  const hard=rule&&((item.fx.m||0)+(item.fx.e||0)<0||[9,17].includes(i))
  amount=(on?1:-1)*(hard?-3:rule?1:2)
  why=(on?'开启':'取消')+item.name
  action=amount<0?'rant':i===15&&!rule?'clique':!rule&&[0,1,7,8].includes(i)?'tea':'help'
  if(!on&&h.signal?.source===op+i)h.signal=null
 }else if(['raise','rest','promote','train'].includes(op)){
  who=member(s,i)
  why=who.name+({raise:'加薪',rest:'带薪休息',promote:'晋升',train:'参加培训'})[op]
  amount=op==='train'?1:5
  if(op==='rest')who.restUntil=s.elapsed+18
  action='help'
 }else if(op==='broken'||op==='fulfill'||op==='promise'){
  amount=op==='broken'?-9:op==='fulfill'?7:0
  why=op==='broken'?'承诺跳票':op==='fulfill'?'兑现承诺':'老板画饼'
  action=amount<0?'rant':amount>0?'tea':'slack'
 }else if(op==='lux'||op==='fire'){
  why=op==='lux'?'老板买了'+LUX[i].name:'老板刚刚裁员'
  amount=op==='lux'?-2:-4;action='rant'
 }else if(op==='decide'){
  const fx=i.fx
  amount=Math.sign((fx.m||0)+(fx.c||0)+(fx.e||0))*2
  if(!amount)return
  action=amount<0?'rant':'help';why=i.name
 }else return
 const tag=op+(typeof i==='object'?i.name:i)
 if(h.policyDay!==s.day){h.policyDay=s.day;h.applied=[]}
 const repeated=h.applied.includes(tag)
 if(!repeated)h.applied.push(tag)
 const reactions=[]
 for(const t of s.team){
  const p=persona(t)
  let n=amount,text
  if(who&&t!==who){
   if((op==='raise'||op==='promote')&&p.i===3&&affinity(s,t.id,who.id)<50){
    n=-5;text='我差在哪儿了？'
    if(!repeated)bond(s,t.id,who.id,-4,14)
   }else if(affinity(s,t.id,who.id)>=50||link(s,t.id,who.id).love){n=2;text='我就知道你行！'}
   else continue
  }else if(!who&&amount<0){
   if(p.sense>=3)n-=2
   if(p.i===3&&op==='rule'&&[0,17].includes(i)){n=2;text='我的机会来了！'}
  }else if(!who&&op==='perk'&&i===2&&p.i===6)n+=3
  if(!repeated&&n)trustChange(t,n,why,s)
  reactions.push({id:t.id,kind:n>0?'joy':n<0?(p.fire>=3?'angry':'phone'):'talk',text:text||(who===t?'我收到通知了。':n>0?p.good:n<0?p.bad:'我先截个图。')})
 }
 h.reaction={at:s.elapsed,items:reactions,serial:++h.counter}
 if(repeated)return
 if(!who){
  h.signal={source:tag,action,why,expires:s.elapsed+110}
  if(action==='rant'&&s.team.length>1){
   const complain=s.team.slice().sort((a,b)=>persona(b).sense+persona(b).out-persona(a).sense-persona(a).out)
   chat(s,complain[0].id,complain[1].id,'老板刚刚决定「'+why+'」。',complain[1].mood<40?'谁有靠谱的招聘群？':'我把吐槽发到小群了。')
  }
 }
 journal(s,'policy',reactions.map(r=>r.id),why+'。'+(reactions.find(r=>r.kind==='angry')?.text||reactions[0]?.text||''),false)
}
function chance(s,f){
 let n=2100+s.elapsed%120*400+f*250
 return ()=>roll(s,++n)
}
function choose(options,random){
 let ticket=options.reduce((v,[,w])=>v+Math.max(0,w),0)*random()
 for(const [value,weight] of options){
  ticket-=Math.max(0,weight)
  if(ticket<0)return value
 }
 return options[0][0]
}
function rollKind(s,crew,f,r,signal){
 if(signal)return signal.action
 const h=house(s),prev=h.plots[f],n=pressure(s)
 const low=crew.reduce((tot,t)=>tot+Math.max(0,60-trust(t)),0)/crew.length
 const pcs=crew.flatMap((a,i)=>crew.slice(i+1).map(b=>link(s,a.id,b.id)))
 const hurt=pcs.some(p=>p.heat>=20),crush=pcs.some(p=>p.spark&&!p.love)
 const mixed=new Set(crew.map(t=>gang(s,t.id)?.name).filter(Boolean)).size>1
 const w=[
  ['help',14+(s.rules.includes(12)||s.rules.includes(20)?32:0)-n],
  ['clique',crew.length>2?17+(s.perks.includes(15)?32:0):0],
  ['date',crush?62:18+Math.max(0,-n*2)],
  ['fight',11+n*3+(mixed?14:0)+(s.rules.includes(17)?16:0)],
  ['peace',hurt?26+(s.perks.includes(11)?40:0):0],
  ['rant',12+4*n+low],
  ['slack',s.rules.includes(1)?1:10+Math.max(0,n)+low*.5],
  ['tea',s.perks.includes(1)?26:7]
 ]
 return choose(w.map(([k,v])=>[k,(prev?.base===k?.05:1)*v]),r)
}
function pairFor(s,crew,kind,r){
 const options=[]
 for(const [i,a] of crew.entries())for(const b of crew.slice(i+1)){
  const p=link(s,a.id,b.id),n=affinity(s,a.id,b.id),gx=gang(s,a.id),gy=gang(s,b.id)
  const x=persona(a),y=persona(b),close=!!gx&&gx===gy
  let w=5+x.out+y.out+n/4
  if(kind==='date'){
   if((p.until||0)>s.day||(!p.love&&(related(s,a.id)||related(s,b.id))))continue
   w=p.love?17:p.spark?260:1+n*n/18+(x.i===2||y.i===2?14:0)
  }
  if(kind==='help')w+=(a.since===s.day||b.since===s.day?15:0)+([0,7].includes(x.i)||[0,7].includes(y.i)?22:0)
  if(kind==='fight')w=1+(x.fire+y.fire)**2+p.heat*1.3+(gx&&gy&&!close?40:0)+(p.love?4:0)
  if(kind==='peace')w=p.heat*p.heat+1
  if(kind==='clique')w=close?90:gx||gy?0:w*2
  if(kind==='rant')w+=(x.sense+y.sense)*5+Math.max(0,120-trust(a)-trust(b))+(close?32:0)
  if(kind==='slack')w+=Math.max(0,150-a.energy-b.energy)+(x.i===6||y.i===6?30:0)
  if(w>0)options.push([[a.id,b.id],w])
 }
 return options.length?choose(options,r):null
}
function three(s,crew,ids,kind,r){
 const h=house(s),[a,b]=ids,g=gang(s,a)
 if(g&&g.ids.includes(b)&&g.ids.every(id=>crew.some(t=>t.id===id))){
  if(kind==='clique')g.last=s.day
  return [a,b,...g.ids.filter(id=>!ids.includes(id))]
 }
 if(kind==='clique'&&(g||gang(s,b)))return ids
 const free=crew.filter(t=>!ids.includes(t.id)&&(kind!=='clique'||!gang(s,t.id)))
 if(!free.length)return ids
 const c=choose(free.map(t=>[t.id,2+persona(t).out*4+affinity(s,a,t.id)+affinity(s,b,t.id)]),r)
 if(kind==='clique'){
  const name=titles.find(n=>!h.groups.some(g=>g.name===n))
  if(!name)return ids
  h.groups.push({name,ids:[a,b,c],since:s.day,last:s.day})
  h.groupsMade++
  journal(s,'group',[a,b,c],names(s,[a,b,c])+'建了个小群「'+name+'」。')
 }
 return [a,b,c]
}
function evolve(s,base,ids,r){
 const h=house(s),[a,b,c]=ids,p=link(s,a,b)
 const mood=n=>ids.forEach(id=>{const t=member(s,id);t.mood=cap(t.mood+n)})
 if(base==='date'){
  if(p.love){mood(2);bond(s,a,b,5,-10);return 'sweet'}
  if(related(s,a)||related(s,b)||p.until>s.day)return evolve(s,'tea',ids,r)
  const x=bond(s,a,b,15,-12)
  x.spark=Math.min(3,x.spark+1);x.when=s.day
  if(x.spark>=2&&affinity(s,a,b)>=35&&x.heat<20){
   x.love=s.day;h.dates++;mood(5)
   for(const id of ids)for(const t of s.team)if(!ids.includes(t.id))link(s,id,t.id).spark=0
   return 'love'
  }
  return 'date'
 }
 if(base==='fight'){
  const y=bond(s,a,b,-13,25+Math.floor(r()*13));mood(-3);h.fights++
  const g=gang(s,a)
  if(y.heat>=55&&g?.ids.includes(b))disband(s,g,'吵翻了')
  if(y.love&&y.heat>=53){
   y.love=0;y.spark=0;y.until=s.day+5;mood(-4)
   return 'split'
  }
 }else if(base==='peace'){
  bond(s,a,b,9,-45);h.settled++;mood(2)
 }else{
  const amount={clique:11,tea:7,help:9,rant:5,slack:6}[base]
  bond(s,a,b,amount,-(base==='help'?10:3))
  if(c){bond(s,a,c,amount,-4);bond(s,b,c,amount,-4)}
  if(base==='clique'){
   for(const t of s.team){
    if(ids.includes(t.id)||!gang(s,t.id))continue
    if(Math.floor(s.team.indexOf(t)/8)===Math.floor(s.team.indexOf(member(s,a))/8)){
     bond(s,a,t.id,-3,5)
    }
   }
  }
  if(base==='tea'||base==='help')mood(1)
 }
 return base
}
function offerCase(s,base,ids,r,always){
 const h=house(s),type=base==='tea'?'help':base
 if(h.cases.length>=2||h.cases.some(c=>c.ids.some(i=>ids.includes(i)))||!always&&r()>.42)return
 const pool=stories.map((x,i)=>i).filter(i=>stories[i][0]===type&&h.lastCase!==i)
 if(!pool.length)return
 const index=pool[Math.floor(r()*pool.length)]
 h.cases.push({index,ids:ids.slice(0,2),day:s.day,due:s.day+2,id:++h.counter})
 h.lastCase=index
}
function enact(s,f,crew,start,end){
 const h=house(s),r=chance(s,f)
 if(crew.length<2)return
 let job=h.requests.find(e=>e.ids.every(id=>crew.some(t=>t.id===id)))
 let sig=!job&&h.signal?.expires>=s.elapsed?h.signal:null
 if(job)h.requests.splice(h.requests.indexOf(job),1)
 if(sig)h.signal=null
 let base=job?.kind||rollKind(s,crew,f,r,sig)
 if(s.elapsed-s.patrol<30&&['rant','clique','slack'].includes(base)){
  if(sig)h.signal=sig
  if(job)h.requests.unshift(job)
  job=null;sig=null;base='help'
 }
 let ids=job?.ids.slice()||pairFor(s,crew,base,r)
 if(!ids){base='tea';ids=pairFor(s,crew,base,r)}
 if(base==='slack'||base==='clique'){
  ids=three(s,crew,ids,base,r)
  if(base==='clique'&&ids.length<3)base='help'
 }
 const kind=evolve(s,base,ids,r)
 const reason=(job?.kind===base&&job.reason)||(sig?.action===base&&sig.why)||''
 const group=gang(s,ids[0])
 const summary={date:'偷偷给对方带了饮料，似乎有点心动。',love:'在一起了！',sweet:'约好下班一起走。',split:'决定分手，先做回同事。',fight:'吵了起来。',peace:'终于把话说开了。',help:'在一起解决问题。',clique:'正在开小会。',rant:'躲起来吐槽老板。',tea:'在一起喝下午茶。',slack:'偷偷开了一局游戏。'}[kind]
 const title=kind==='clique'&&group?'「'+group.name+'」':names(s,ids)
 const text=(reason?'「'+reason+'」之后，':'')+title+summary
 const set=chatter[kind]
 let lines=set[Math.floor(r()*set.length)].slice(0,ids.length)
 if(kind==='rant'&&reason)lines=[reason.includes('996')?'新通知，大家都要 996。':'听说了吧，'+reason+'。',reason.includes('截屏')?'桌面换成表格就好。':reason.includes('996')?'床寄到公司，省房租。':reason.includes('跳票')?'饼又凉了，我存了截图。':'我就知道会这样。']
 if(kind==='help'&&reason==='老板安排结对')lines=['咱俩一起试试？','我正好有个主意！']
 if(kind==='tea'&&sig)lines=['今天居然有福利！','我撤回昨天那条吐槽。']
 const hidden=['rant','slack','clique'].includes(kind)
 const plot={serial:++h.counter,day:s.day,kind,base,ids,start,end,lines,hidden,text,reason}
 h.plots[f]=plot
 journal(s,kind,ids,text)
 chat(s,ids[0],ids[1],lines[0],lines[1])
 if(!job&&kind!=='split')offerCase(s,base,ids,r,!h.handled&&!h.cases.length||kind==='fight')
}
export function officeBeat(s,day){
 const t=s.elapsed%120
 if(!day.slots.includes(t))return
 const h=house(s)
 h.requests=h.requests.filter(x=>canCoach(s,x.ids))
 const end=t===day.first?day.lunch-.25:t===day.last?Math.min(day.exit-.35,t+15):Math.min(day.last-.25,t+14)
 for(let f=0;f*8<s.team.length;f++){
  const team=s.team.slice(8*f,8*f+8)
  enact(s,f,team,t,end)
 }
}
export function interrupt(s,plot){
 if(plot.interrupted||!plot.hidden)return
 plot.interrupted=true
 journal(s,'inspect',plot.ids,names(s,plot.ids)+'看到老板来了，立刻散开。')
 chat(s,plot.ids[0],plot.ids[1],'老板往这边来了！','撤！切到工作群！')
}
export function plotNow(s,floor=0){
 const p=s.soc?.plots[floor],t=s.elapsed%120
 return p&&p.day===s.day&&t>=p.start&&t<p.end&&!p.interrupted?p:null
}
