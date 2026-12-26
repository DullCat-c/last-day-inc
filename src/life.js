import {persona,stance,affinity,link,rhythm,roll} from './temper.js'
import {interrupt,plotNow,titleOf} from './social.js'
import {activity,door,punch,makeDay,dist,route,stamp} from './routine.js'
const {PI,min,max,sin,cos,abs}=Math
const at=a=>a.root.position
const rnd=a=>a[Math.floor(Math.random()*a.length)]
const workplace=a=>dist(at(a),a.seat)<.21
const restStops=[
 {name:'茶水间',kind:'coffee',x:-.24,z:-3.11,rot:PI,builtin:true},
 {name:'水果冰箱',kind:'snack',x:-4.61,z:-3.05,rot:PI,builtin:true},
 {name:'休息区',kind:'relax',x:-5.22,z:.84,rot:-PI/2,sit:true,builtin:true,origin:{x:-6.46,z:.071}},
 {name:'资料柜',kind:'read',x:3.46,z:-3.21,rot:PI,builtin:true}
]
const replies={
 in:['打卡成功！','早呀！','没迟到吧？'],out:['撤啦！','明早见！','打卡，自由！'],
 eat:['别抢我的鸡腿！','谁点了两份饭？','饭搭子，上线！','今天加个蛋。'],
 wash:['洗完手再回去。'],line:['里面有人吗？','怎么还没好…'],
 coffee:['续命成功！'],relax:['眯一会儿…'],gaming:['就打一局！'],read:['这里写得好！'],
 brief:['转化率涨了！'],water:['你要比我长得快。'],write:['再画一笔。'],snack:['谁藏的果冻？'],lamp:['眼睛舒服多了。'],type:['键盘很顺手！']
}
const chats=[
 ['先说个好消息。','散会？','是会只开五分钟。'],
 ['这版还有几个问题？','就一个，打不开。','那就先把门打开。'],
 ['成本还能怎么降？','取消所有早会。','有人支持吗？'],
 ['我们离成功只差一步！','哪一步？','让客户付尾款。']
]
const mealTalk=[
 ['谁拿错我的外卖了？','你的也没写名字呀。','我备注写了要加薪。'],
 ['又吃面？','老板画的饼不顶饿。','来，分你一颗蛋。'],
 ['楼下新店打折！','我刚办完卡。','明天一起去？'],
 ['饭后要散步吗？','多远？','走到咖啡机再回来。']
]
export function createLife({note,ui}){
 let people=[],blocks=[],day=-1,lines=[],active=[],toUse=[],owner=new Map(),autoIndex=0,nextUse=12,flash=-1,t=0,conversing='',scheduleKey=''
 const last=new Map()
 let context,plan,drama,casting=new Map(),floor=0
 function stagePlot(p){
  casting.clear();drama=p
  if(!p)return
  const duo=p.ids.length===2
  const front=[[-2.28,4.24,1.26],[-.68,3.88,-1.90],[-.05,4.31,-1.35]]
  if(!duo)front[1]=[-1.19,3.68,.18]
  const nearWindow=[[6.76,-1.12,1.32],[8.39,-1.48,-1.8],[7.5,-2.47,.06]]
  const spots=!duo||p.hidden||roll(context,p.serial+100)<.64?front:nearWindow
  const kinds={slack:['chat','slack','chat'],rant:['whisper','peek'],clique:['whisper','peek','chat'],date:['gift','shy'],love:['gift','shy'],sweet:['gift','shy'],tea:['coffee','coffee'],peace:['agree','agree'],help:['present','read'],fight:['argue','argue'],split:['cry','angry']}
  p.ids.forEach((id,i)=>{
   const [x,z,rot]=spots[i]
   casting.set(id,{x,z,rot,kind:kinds[p.kind][i],group:'plot',plot:p,start:p.start,end:p.end})
  })
 }
 function banter(){
  const p=drama
  if(!p||p.spoken||p.interrupted)return
  const team=p.ids.map(id=>people.find(a=>a.id===id))
  if(!team.every(a=>a?.job?.plot===p&&a.atTime!=null))return
  p.spoken=true
  const style=['love','date','sweet'].includes(p.kind)?'pink':p.kind==='fight'?'scarlet':p.hidden?'secret':'gold'
  team.forEach((a,i)=>note(a,p.lines[i]||'收到！',2.45,style,i*1.93))
 }
 function configure(crew,obstacles,items,requests=[]){
  const reset=people!==crew
  people=crew;blocks=obstacles;active=items
  if(reset){
    owner.clear();last.clear();toUse=[];scheduleKey='';day=-1;conversing=''
    for(let a of people){a.job=null;a.visible=true;a.idle=4+Math.random()*7}
  }else{
    for(let a of people){
     if(a.job?.name&&!a.job.builtin){
      const updated=active.find(x=>x.name===a.job.name&&x.origin===a.job.origin)
      if(!updated)finish(a)
      else {a.job.fx=updated.fx;updated.fx.visible=a.atTime!=null}
     }
     if(a.queue.length&&a.goal)go(a,a.goal)
    }
    toUse=toUse.filter(name=>active.some(x=>x.name===name))
  }
  for(let n of requests)request(n)
 }
 function go(a,p){
  a.goal=p
  a.queue=route(at(a),p,blocks.filter(b=>b[4]!==a.id))
  a.original=dist(at(a),p)
 }
 function release(a){
  if(a.job?.name){
   owner.delete(a.job.name)
   if(a.job.fx)a.job.fx.visible=false
   if(a.job.kind==='relax'&&a.atTime!=null)at(a).set(a.job.x,0,a.job.z)
  }
  a.job=null;a.atTime=null
 }
 function finish(a){
  release(a);a.kind='work';a.sit=false;a.idle=3+Math.random()*5
  a.root.visible=true;a.rot=0;a.carry=false
  a.goal=a.seat
  if(!workplace(a))go(a,a.seat)
  else {a.queue=[];a.sit=true}
 }
 function start(a,j){
  release(a)
  a.root.visible=true;a.job=j;a.sit=false;a.kind='walk';a.atTime=null;a.override=null;a.carry=j.kind==='out'
  if(j.name)owner.set(j.name,a)
  if(j.kind==='in'||j.kind==='onboard')at(a).set(door.x,0,door.z)
  if(j.kind==='out'){
   a.stage='line'
   go(a,{x:5.885,z:-2.34+Math.max(0,Math.ceil((j.slot-t)/1.34)-1)*.99})
  }else{a.stage='head';go(a,j.desk?a.seat:j)}
 }
 function request(name){
  if(!active.some(x=>x.name===name))return '这件家具暂未摆放在本层'
  if(owner.has(name)){
   const a=owner.get(name)
   if(!a.job.recorded)a.job.manual=true
   else if(!toUse.includes(name))toUse.push(name)
   return a.e.name+(a.job.recorded?' 正在使用，已预约下一位':' 正在使用')
  }
  if(toUse.includes(name))return '已安排，正在等空闲同事'
  toUse.push(name);return '已安排体验，有空的同事会过来'
 }
 function tryFurniture(){
  if(!people.length||t<3||t>plan.exit-7||(!toUse.length&&t<nextUse))return
  const wanted=toUse[0]
  if(!wanted&&owner.size>=Math.max(1,Math.floor(people.length/3)))return
  const free=people.filter((a,i)=>!a.job&&a.root.visible&&!(a.e.restUntil>context.elapsed)&&
   lines[i][0].end<=t&&!lines[i].some(j=>j.end>t&&j.start<t+6)&&(!a.queue.length||wanted))
  if(!free.length)return
  const pool=context.theme===8?[{...restStops[0],x:.15},{...restStops[3],x:-1.78}]:active.length?active:restStops
  let item=wanted?active.find(o=>o.name===wanted):pool[(autoIndex++)%pool.length]
  if(!item||owner.has(item.name)){nextUse=t+1;return}
  const score=a=>{
   const pref=['write','read','water','type','gaming','brief','relax','coffee'][persona(a.e).i]
   return (last.get(a.id)||0)*18+dist(at(a),item)-(item.kind===pref?4:0)
  }
  const a=free.sort((a,b)=>score(a)-score(b))[0]
  if(wanted)toUse.shift()
  nextUse=t+(active.length?max(5,12-active.length):18)
  start(a,{...item,end:Math.min(plan.exit,t+13),manual:!!wanted})
 }
 function dialogue(kind){

  const list=people.filter(a=>a.root.visible&&a.job?.group===kind&&a.atTime!=null)
  if(conversing===kind||list.length<min(3,people.length)||list.length<2)return
  if(kind==='meeting')list.sort((a,b)=>(a.job.kind==='present'?-1:b.job.kind==='present'?1:0))
  const pool=kind==='meeting'?chats:mealTalk
  const lines=pool[Math.floor(roll(context,kind==='meeting'?91:92)*pool.length)]
  conversing=kind
  list.slice(0,3).forEach((a,i)=>note(a,lines[i],2.16,i===1?'gold':'',i*2.17))
  for(let i=1;i<list.length;i++)ui.social?.(list[0].id,list[i].id,kind==='meeting'?'help':'chat')
  ui.chat?.(list[0].id,list[1].id,lines[0],lines[1])
 }
 function comment(a,text,d=2,style=''){note(a,text,d,style)}
 function stampCard(a,inward){
   const p=inward?'in':'out'
   a.kind=p;flash=t+.82
   ui.mark?.(a.id,p,stamp(t))
   if(a===people[0]||a===people.at(-1))comment(a,rnd(replies[p]),1.08,'gold')
 }
 function onArrival(a,j){
  a.atTime=t
  a.kind=j.kind;a.sit=!!j.sit;a.rot=j.rot??0
  if(j.kind==='onboard'){
   a.kind='wave';ui.mark?.(a.id,'in',stamp(t))
   comment(a,(context.boss||'')+'老板，我来报到！',2.4,'gold');return
  }
  if(j.kind==='in'){stampCard(a,true);return}
  if(j.kind==='out'){stampCard(a,false);return}
  if(j.kind==='wc'){a.root.visible=false;ui.mark?.(a.id,'wc',stamp(t));return}

  if(j.kind==='line')comment(a,rnd(replies.line),2)
  if(j.group)ui.mark?.(a.id,j.plot?.kind||j.group,stamp(t))
  if(j.name){
    if(dist(at(a),j)>.38){if(j.manual)ui.notice?.('通道被占用，请移动家具');finish(a);return}
    if(j.kind==='relax'){
      const l=j.origin
      at(a).set(l.x+.087*sin(j.rot+PI),0,l.z+.087*cos(j.rot+PI));a.rot=j.rot+PI
    }
    if(j.fx)j.fx.visible=true
    last.set(a.id,(last.get(a.id)||0)+1)
    j.end=Math.min(j.end,t+5.4)
    if(j.kind==='snack')a.kind='fetch'
    if(j.name==='静音电话亭')a.kind='calling'
    if(j.name==='桌面足球')a.kind='football'
    if(j.kind==='coffee')a.kind='pour'
    if(j.kind==='lamp'||j.kind==='read')a.kind='touch'
    comment(a,rnd(replies[j.kind]||['试试看。']),2.14)
  }
 }
 function walkStep(a,dt,velocity){
   let travel=dt*velocity
   while(a.queue.length){
    const p=at(a),next=a.queue[0],d=dist(p,next)
    if(d>.005)a.rot=Math.atan2(next.x-p.x,next.z-p.z)
    if(d>travel){p.x+=(next.x-p.x)*travel/d;p.z+=(next.z-p.z)*travel/d;break}
    p.set(next.x,0,next.z);a.queue.shift();travel-=d
   }
 }
 function idle(a,delta,patrol){
   if(a.queue.length){walkStep(a,delta,2.79);a.kind='walk';return}
   if(!workplace(a)){go(a,a.seat);return}
   a.sit=true;a.rot=.015
   if(a.kind==='walk')a.kind='work'
   if(a.e.restUntil>context.elapsed&&!a.job){a.kind='sleep';a.idle=.2;return}
   const p=persona(a.e),attitude=stance(context,a.e)[1]
   a.idle-=delta
   if(patrol&&['sleep','chat','phone'].includes(a.kind)){a.kind='work';a.idle=6;comment(a,'老板来了！',1.5)}
   if(a.idle>0)return
   if(a.kind!=='work'||patrol){a.kind='work';a.idle=5+Math.random()*6;return}
   const fellow=people.filter(b=>b!==a&&!b.job&&b.root.visible&&workplace(b)&&dist(b.seat,a.seat)<2.54&&b.kind==='work'&&link(context,b.id,a.id).heat<20)
    .sort((x,y)=>affinity(context,a.id,y.id)-affinity(context,a.id,x.id))[0]
   if(fellow&&Math.random()<(context.rules.includes(9)?0:.05+.103*p.out+(attitude>0?.16:0))){
     a.kind='talk';fellow.kind='help'
     a.idle=fellow.idle=3.6
     a.override={rot:Math.sign(fellow.seat.x-a.seat.x)*1.2,end:t+3.6}
     fellow.override={rot:-a.override.rot,end:t+3.6}
     ui.social?.(a.id,fellow.id,'help');comment(a,'借我看一下？',1.7);note(fellow,'发你了！',1.7,'gold',1.7)
   }else{
     const tired=a.e.energy<31||context.perks.includes(2)&&t>plan.after&&t<plan.after+15
     a.kind=tired?'sleep':attitude<=-3||a.e.mood<34?p.fire>=3?'angry':'phone':attitude>=5?'work':rnd([p.idle,p.idle,'stretch','coffee','phone'])
     if(context.rules.includes(1)&&['phone','sleep'].includes(a.kind)&&!tired)a.kind='work'
     a.idle=2.65+Math.random()*2
     if(Math.random()<.42)comment(a,tired?'Z z z …':attitude<0?p.bad:p.line,2)
   }
 }
 function step(a,i,dt,near){
  let due=lines[i].find(j=>j.start<=t&&t<j.end)
  if(casting.has(a.id))due=casting.get(a.id)
  const since=context.elapsed+(context.frac||0)-a.e.joined
  const arriving=since>=0&&since<3.6&&t-since>10&&t<plan.exit-1
  if(arriving&&!casting.has(a.id)){
   a.intro??={kind:'onboard',start:t-since,end:t-since+3.6,x:punch.x,z:punch.z,rot:.32}
   due=a.intro
  }
  const hide=t<lines[i][0].start||t>=lines[i].at(-1).end
  if(hide){
   release(a);a.root.visible=false;a.kind=t<15?'away':'off';a.queue=[];return
  }
  if(a.job&&(a.job.end<=t||(!a.job.name&&a.job!==due)||a.job.name&&due)){
   if(a.job.manual&&!a.job.recorded&&a.job.name&&!toUse.includes(a.job.name))toUse.unshift(a.job.name)
   finish(a)
  }
  if(due&&a.job!==due)start(a,due)
  const j=a.job
  if(!j){
   if(!a.root.visible){a.root.visible=true;at(a).set(a.seat.x,0,a.seat.z)}
   idle(a,dt,near)
   if(a.override&&t<a.override.end)a.rot=a.override.rot
   return
  }
  if(j.kind==='out'){
   if(a.stage==='gone'){a.root.visible=false;return}
   if(a.stage==='exit'){
    walkStep(a,dt,3.7)
    if(!a.queue.length){a.stage='gone';a.root.visible=false;a.kind='off'}
    return
   }
   if(a.stage==='line'){
    const z=-2.34+Math.max(0,Math.ceil((j.slot-t)/1.34)-1)*.99
    if(t>=j.slot-.4){go(a,punch);a.stage='head'}
    else if(abs(a.goal.z-z)>.12)go(a,{x:5.885,z})
    walkStep(a,dt,3.86)
    if(a.stage==='line'){a.kind=a.queue.length?'walk':'line';if(!a.queue.length)a.rot=PI;return}
   }
   if(t>=j.slot+.71&&a.atTime!=null){
     a.stage='exit';a.kind='exit';go(a,door);return
   }
  }
  if(a.queue.length){walkStep(a,dt,j.kind==='in'||j.kind==='out'?3.97:3.11);if(a.queue.length)return}
  if(j.kind==='wc'&&t<j.enter){a.kind='line';a.rot=PI;return}
  if(a.atTime==null)onArrival(a,j)
  if(j.name&&a.job){
   const elapsed=t-a.atTime
   if(elapsed>1.33&&['coffee','snack','read','lamp'].includes(j.kind)){
     a.kind=j.kind;a.rot=j.rot+2.46
   }
   if(elapsed>1.7&&!j.recorded&&!j.builtin){
    j.recorded=true
    const paid=ui.used?.(a.id,j.name)
    if(paid)note(a,j.benefit,2.14,'gold')
   }
  }
 }
 function update(s,dt,patrol,boss){
   const now=(s.elapsed%120)+(s.frac||0)
   context=s
   floor=Math.max(0,Math.floor(s.team.findIndex(t=>t.id===people[0]?.id)/8))
   let plot=plotNow(s,floor)
   const key=[s.day,s.rules.join(','),s.soc?.plots[floor]?.serial].join('-')
   if(day!==s.day){
    day=s.day;conversing='';flash=-1;nextUse=0;autoIndex=day-1
    for(const a of people){release(a);a.queue=[];a.carry=false;a.sit=false;a.override=null;a.kind='work';at(a).set(a.seat.x,0,a.seat.z)}
   }
   if(key!==scheduleKey){
    plan=rhythm(s)
    lines=makeDay(s,people.map(a=>a.e),s.soc?.plots[floor]);scheduleKey=key
    for(let i=0;i<people.length;i++){
     const a=people[i]
     if(a.job&&!a.job.name){const j=lines[i].find(j=>j.kind===a.job.kind);if(j)a.job=j}
    }
   }
   t=now
   if(plot?.hidden&&(patrol||dist(boss,{x:-1.24,z:4})<1.83)){
    interrupt(s,plot)
    for(const [i,id] of plot.ids.entries()){
     const a=people.find(a=>a.id===id)
     if(a)note(a,i?'':'老板来了，撤！',1.75,'gold')
    }
    plot=null
   }
   if(plot!==drama||plot&&!casting.size)stagePlot(plot)
   people.forEach((a,i)=>step(a,i,dt,patrol||dist(at(a),boss)<1.42))
   tryFurniture()
   if(t<plan.first)dialogue('meeting')
   if(t>=plan.lunch&&t<plan.after)dialogue('meal')
   banter()
   return [t<=flash,people.some(a=>a.job?.kind==='wc'&&!a.root.visible)]
 }
 function describe(a){
   const target=a.job?.kind==='onboard'?'入职报到':a.job?.plot?titleOf(a.job.plot.kind):a.job?.name||activity[a.job?.kind]
   if(!a.root.visible)return activity[a.kind]||'暂离'
   return a.queue.length?'前往'+(target||'工位'):a.job?.plot||a.job?.kind==='onboard'?target:a.job?.name?'使用'+a.job.name:activity[a.kind]
 }
 return {configure,update,request,describe,owner}
}
