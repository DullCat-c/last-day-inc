import {assigned,contractAction,contractStep,projectTick,handleDeparture,pending} from './contracts.js'
const projectContext={cash,log,addXP,badges}
import {home,studio,clean,fee,founderRate,hireLock,leaseLock,placeCost,portraits,projectLock,unlock,nextCap,applicantSlots} from './startup.js'
import {house,rhythm,stance,gang} from './temper.js'
import {bond,dawn,decision,leave,officeBeat,answer,canCoach,followCost} from './social.js'
import {EVENTS,FUNDS,FURN,JOBS,LEASES,LUX,PERKS,PROJECTS,PROMISES,RULES,SKILLS,TRAITS} from './content.js'

const clip=(n,low=0,high=100)=>Math.max(low,Math.min(high,n))
// 信用最小计量是一天的 1/120。先还原为整数格，避免跨日加减引入误差。
const creditTicks=n=>Math.round(clip(n)*120)/120
const sum=(a,fn)=>a.reduce((n,x)=>n+fn(x),0)
const rand=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)
const dice=(s,n)=>Math.floor(rand(s)*n)
const pick=(s,a)=>a[dice(s,a.length)]
const avg=(s,k)=>s.team.length?Math.round(sum(s.team,t=>t[k])/s.team.length):0
const set=(a,i)=>a.includes(i)?a.filter(x=>x!==i):[...a,i]
const idFor=(a,b)=>a<b?a+'-'+b:b+'-'+a
const level=s=>Math.min(99,Math.floor(Math.sqrt(s.xp))+1)
const time=s=>{
 const min=(s.elapsed%120)*5
 return String(9+Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')
}
function log(s,text){s.logs.unshift({text,time:time(s),day:s.day});s.logs.length=Math.min(s.logs.length,90)}
const wallet=()=>({收款:0,订阅:0,投资回款:0,其他收入:0,工资:0,房租:0,福利:0,项目支出:0,投资:0,装修:0,人事:0,其他支出:0})
function cash(s,diff,label){
 if(!diff)return
 s.cash+=diff
 s.today[label||(diff>0?'其他收入':'其他支出')]+=diff
 if(diff>0)s.stats.income+=diff
}
function boost(s,{m=0,e=0,c=0,k=0}){
 s.credit=creditTicks(s.credit+c)
 for(const t of s.team){
  t.mood=clip(t.mood+m);t.energy=clip(t.energy+e);t.skill=clip(t.skill+k,0,150)
 }
}
function hireling(id,name,job,traits,skill,salary){
 return {id,name,role:JOBS[job].name,job,traits,skill,salary,mood:82,energy:91,rank:1,since:1,trained:0,warnings:0}
}
export const channels=['公开招聘','校园宣讲','熟人内推','猎头挖角']
export const searchFee=[600,1200,1800,4500]
function search(s,index){
 const pool=[]
 for(let j=0;j<4;j++){
  const id=s.nextId++,job=(dice(s,10)+j)%10,skill=[64,42,78,96][index]+dice(s,25)
  let name
  do{
   name=pick(s,Array.from('郑王刘沈谢许杜蒋梁徐赵岳孙陆程周秦柳'))
    +pick(s,(id%2?'微微 南星 芒果 乐然 小圆 佳宁 一一 可心 梨 夏禾 苏苏 夕 薄荷 思语':'子安 大川 小北 飞 十一 峰 星河 望 野 林森 阿杰 云帆 小树 浩然').split(' '))
  }while(name===s.boss||[...pool,...s.team].some(t=>t.name===name))
  const a=dice(s,TRAITS.length)
  const t=hireling(id,name,job,[a,(a+1+dice(s,TRAITS.length-1))%TRAITS.length],skill,Math.round((skill*2+55)*[1,.78,1.05,1.25][index]))
  t.channel=index
  pool.push(t)
 }
 s.pool=pool
 s.channel=index
}
export function fresh(){
 const s={company:'',boss:'',look:0,path:0,origin:true,registered:false,peak:0,tour:null,cash:1000,day:1,elapsed:0,frac:0,theme:home,credit:78,cat:false,xp:0,
  team:[],nextId:7,seed:(Math.random()*4294967296)>>>0,
  current:null,works:{},products:[],rules:[],perks:[],furn:[],funds:[],skills:[],lux:[],
  contacts:{},socialTime:{},patrol:-90,auto:false,autoRest:false,adopted:false,catDue:0,
  events:[],arcs:[],deck:[],logs:[],history:[],today:wallet(),pledge:null,memory:[],badges:[],lastPledge:0,
  stats:Object.fromEntries('income jobs hires raises promotions training fired quit kept broken decisions arcs moves wins losses patrol friends rescued'.split(' ').map(k=>[k,0]))}
 house(s)
 s.pool=[];s.channel=0
 return s
}
function openingPool(s){
 const people=[['林小满',0,[7,10],78,210],['陈默',1,[4,6],86,260],['唐棠',2,[18,24],74,190],
 ['马大志',3,[20,21],77,220],['周可可',4,[25,26],71,180],['何必',5,[30,32],76,190]]
 return people.map((args,i)=>({...hireling(i+1,...args),channel:0})).filter(t=>t.name!==s.boss)
}
export function personal(t){
 const a={q:0,m:0,e:0,k:0}
 for(const id of t.traits)for(const [key,val] of Object.entries(TRAITS[id].fx))a[key]+=val
 return a
}
function effects(s,live=true){
 const a={q:LEASES[s.theme].bonus,p:0,r:0,v:0,a:0,c:0,m:0,e:0,k:0}
 const add=f=>{for(const [key,val] of Object.entries(f))a[key]+=val}
 for(const [list,ids] of [[FURN,s.furn],[SKILLS,s.skills],[LUX,s.lux]])for(const i of ids)add(list[i].fx)
 if(live)for(const [list,ids] of [[RULES,s.rules],[PERKS,s.perks]])for(const i of ids)add(list[i].fx)
 for(const i of new Set(s.team.map(t=>t.job)))add(JOBS[i].fx)
 if(s.adopted)a.m+=.8
 if(s.origin&&s.path===1)a.p+=8
 if(s.elapsed-s.patrol<30)a.q+=20
 if(s.pledge)a.q+=s.pledge.bonus
 if(s.brokenUntil>s.day)a.q-=15
 return a
}
// 记录当日实际使用秒数，包含后来关闭或因冲突被替换的制度。
function accrue(s,step){
 if(!s.usage){
  step+=s.elapsed%120
  s.usage={rules:{},perks:{},cost:0}
 }
 for(const key of ['rules','perks']){
  const used=s.usage[key]
  for(const i of s[key])used[i]=(used[i]||0)+step
 }
 s.usage.cost+=step*s.team.length*sum(s.perks,i=>PERKS[i].cost)
}
function settle(s){
 const f=effects(s,false)
 for(const [list,used] of [[RULES,s.usage.rules],[PERKS,s.usage.perks]]){
  for(const [id,seconds] of Object.entries(used)){
   for(const [k,v] of Object.entries(list[id].fx))f[k]+=v*seconds/120
  }
 }
 const perks=Math.round(s.usage.cost/120),rent=LEASES[s.theme].rent,wages=sum(s.team,t=>t.salary)
 const passive=Math.round(sum(s.products,i=>PROJECTS[i].daily)*(1+f.r/100))
 s.usage=null
 return {f,perks,rent,wages,out:perks+rent+wages,passive}
}
export function metrics(s){
 const perks=sum(s.perks,i=>PERKS[i].cost)*s.team.length,rent=LEASES[s.theme].rent,wages=sum(s.team,t=>t.salary)
 const f=effects(s)
 const free=s.biz?.active.length?s.team.filter(t=>!assigned(s,t.id)):s.team
 const base=(assigned(s,0)?0:founderRate(s))+sum(free,t=>{
  const ties=sum(s.team,b=>Math.floor((s.contacts[idFor(t.id,b.id)]||0)/25)-(s.soc?.links[idFor(t.id,b.id)]?.heat>=20?3:0))
  const behavior=stance(s,t)[1]+(gang(s,t.id)?2:0)
  return (35+t.skill*.88+t.rank*8)*(.25+.004*t.mood+.004*t.energy)*(1+(personal(t).q+Math.max(-15,Math.min(15,ties))+behavior)/100)
 })
 const power=base*clip(1+f.q/100,.25,6)
 const passive=Math.round(sum(s.products,i=>PROJECTS[i].daily)*(1+f.r/100))
 return {f,power,rate:Math.round(power),wages,rent,perks,out:wages+rent+perks,passive}
}
export function quote(s,i,m=metrics(s)){
 const p=PROJECTS[i],matched=s.team.some(t=>t.role===p.role&&!assigned(s,t.id))
 const rate=Math.round((i>=16?Math.min(215,m.power):m.power)*(matched?1.15:1))
 const progress=s.works[i]||0
 const price=s.bids?.[i]==null?m.f.p:(s.bids[i]+Math.round((p.work-progress)*120)*m.f.p)/(120*p.work)
 const reward=Math.round((p.reward||p.daily)*(1+(p.daily?m.f.r:price)/100))
 return {name:p.name,reward,matched,rate,pct:100*progress/p.work,seconds:rate?Math.ceil(Math.round(120*(p.work-progress))/rate):Infinity}
}
export function view(s){
 const l=level(s)
 return {cash:s.cash,day:s.day,time:time(s),company:s.company,boss:s.boss,look:s.look??0,origin:s.origin,level:l,xp:l===99?100:100*(s.xp-(l-1)**2)/(l*2-1),
  cap:LEASES[s.theme].cap,place:LEASES[s.theme].name,mood:avg(s,'mood'),credit:s.credit>=100?100:Math.min(99,Math.round(s.credit)),
  team:s.team,project:s.current==null?null:quote(s,s.current),pending:s.events.length+pending(s),jobs:s.biz?.active,
  logs:s.logs,furniture:s.furn.map(i=>FURN[i].name),theme:s.theme,cat:s.cat}
}
function auto(s){
 if(s.auto&&s.current==null&&(!s.origin||s.stats.jobs)){
  const choices=PROJECTS.map((p,i)=>i).filter(i=>!PROJECTS[i].daily&&level(s)>=PROJECTS[i].level&&!projectLock(s,i))
  const m=metrics(s)
  const score=i=>quote(s,i,m).rate*PROJECTS[i].reward/PROJECTS[i].work
  s.current=choices.sort((a,b)=>score(b)-score(a))[0]
 }
}
function addXP(s,n){
 const before=level(s)
 s.xp+=n
 if(level(s)>before)log(s,'公司升至 Lv.'+level(s)+'，甲方重新打量了你。')
}
function finish(s,m){
 const i=s.current,p=PROJECTS[i],q=quote(s,i,m)
 if(p.daily){
  s.products.push(i)
  log(s,'《'+p.name+'》上线，每日订阅到账。')
 }else{
  cash(s,q.reward,'收款')
  const before=nextCap(s)
  s.stats.jobs++
  if(s.origin&&s.stats.jobs===1){
   s.firstJob=p.name;s.pool=openingPool(s)
   log(s,s.boss+'老板，第一单做成了！已有简历投来。')
  }else if(s.origin&&nextCap(s)>before)log(s,'口碑上涨，可以再招人了！')
  log(s,'交付《'+p.name+'》到账 ¥'+q.reward)
 }
 delete s.works[i]
 if(s.bids)delete s.bids[i]
 addXP(s,p.work/800)
 s.current=null
 auto(s)
 badges(s)
}
function depart(s,t){
 handleDeparture(s,t,projectContext)
 s.team=s.team.filter(a=>a.id!==t.id)
 leave(s,t)
 for(const k of Object.keys(s.contacts))if(k.split('-').includes(String(t.id)))delete s.contacts[k]
 for(const k of Object.keys(s.socialTime))if(k.split('-').includes(String(t.id)))delete s.socialTime[k]
}
function dayEnd(s){
 const m=settle(s),f=m.f
 cash(s,m.passive,'订阅')
 // 现金紧张时从园区领临时工单，仅补足当日工资房租缺口，次日恢复自主经营。
 if(s.cash<m.out){
  cash(s,m.out-s.cash,'收款')
  s.stats.rescued++
  boost(s,{m:-4,c:-3})
  s.auto=true
  s.perks=[]
  log(s,'现金告急！园区外包补齐缺口，暂停福利并开启自动接单。')
 }
 cash(s,-m.rent,'房租');cash(s,-m.wages,'工资');cash(s,-m.perks,'福利')
 const net=sum(Object.values(s.today),n=>n)
 s.history.unshift({day:s.day,net,close:s.cash,ledger:s.today})
 s.history.length=Math.min(30,s.history.length)
 s.today=wallet();s.day++
 dawn(s)
 s.credit=creditTicks(s.credit+f.c)
 for(const t of [...s.team]){
  const x=personal(t)
  const rest=s.autoRest&&(t.mood<42||t.energy<36)&&s.cash>=600
  if(rest)cash(s,-600,'人事')
  t.energy=clip(t.energy+(84-t.energy)*.13+f.e+x.e+(rest?22:0))
  t.mood=clip(t.mood+(74-t.mood)*.08+f.m+x.m+(t.energy<30?-5:0)+(rest?20:0))
  t.skill=clip(t.skill+f.k+x.k+(t.channel===1?.35:.12),0,150)
  t.warnings=t.mood<22||t.energy<12?t.warnings+1:0
  if(t.warnings===1)log(s,t.name+'在看招聘网了，快安排带薪休息。')
  if(t.warnings>=3&&s.team.length>1){
   depart(s,t);s.stats.quit++
   boost(s,{c:-4,m:-2})
   log(s,t.name+'发来辞职信：「已读，不回。」')
  }
 }
 if(s.pledge&&s.day===s.pledge.due)log(s,'最后一天！员工在等「'+PROMISES[s.pledge.id].name+'」。')
 if(s.pledge&&s.day>s.pledge.due){
  const p=PROMISES[s.pledge.id]
  boost(s,{m:-p.loss,c:-p.loss})
  s.brokenUntil=s.day+3
  s.stats.broken++;decision(s,'broken')
  s.memory.unshift('第'+s.day+'天 · 失信 · '+p.name)
  s.memory.length=Math.min(20,s.memory.length)
  log(s,'「'+p.name+'」跳票，全员消极办公 3 天。')
  s.pledge=null
 }
 for(const item of s.funds.filter(x=>x.due<=s.day)){
  const p=FUNDS[item.id],won=rand(s)*100<item.odds
  const paid=Math.round(p.cost*(won?p.times:.15))
  cash(s,paid,'投资回款');s.stats[won?'wins':'losses']++
  log(s,p.name+(won?'投资成功，收回':'倒闭，清算收回')+' ¥'+paid)
 }
 s.funds=s.funds.filter(x=>x.due>s.day)
 // 原有决策和续集都要保留。最多四封普通待办，第五个位置留给回访或续篇。
 if(!s.adopted&&s.catDue&&s.day>=s.catDue&&!s.events.includes(0)&&s.events.length<5){
  s.events.unshift(0)
  s.catDue=0
  log(s,'橘总又来串门了，还带着转正申请。')
 }
 s.arcs=s.arcs.filter(a=>{
  if(a.due>s.day||s.events.length>=(s.catDue?4:5))return true
  if(!s.events.includes(a.id)){
   s.events.unshift(a.id)
   log(s,'续篇来了！'+EVENTS[a.id].name)
  }
  return false
 })
 if(s.events.length<4&&(!s.origin||s.team.length>=2)){
  if(!s.deck.length)s.deck=EVENTS.map((e,i)=>i).filter(i=>i>0&&!EVENTS[i].follow&&!s.events.includes(i))
  s.events.push(s.deck.splice(dice(s,s.deck.length),1)[0])
 }
 if(net<0)log(s,'昨日净流出 ¥'+(-net)+'，财务正在找你。')
 auto(s)
 badges(s)
}
const lunch=[
 '给午饭排了三个优先级。','把最后一包饼干标成了只读。','研究出了不用排队的面馆。',
 '的饭盒通过了压力测试。','在茶水间捡到一张加薪申请。','把白开水喝出了年薪百万的气势。',
 '给午休建了个项目，已延期。','发现隔壁也在等发工资。','拿筷子摆出了季度增长曲线。',
 '的外卖送到了竞品公司。','在便利店开了一场新品发布会。','申请给奶茶加个进度条。',
 '想把午睡计入研发工时。','用馒头演示了什么叫画饼。','给煎饼摊做了份用户调研。',
 '给便当拍了八版宣传照。','宣布今天不喝咖啡。又撤回了。','给自动售货机投了份简历。',
 '申请把周报换成今日菜单。','说吃饱了才有力气改需求。','想让微波炉支持远程排队。'
]
function midday(s){
 if(!s.team.length){if(s.current!=null)log(s,s.boss+'边吃午饭边赶稿，给自己省了笔餐补。');return}
 const t=s.team[(s.day*7+3)%s.team.length]
 const quip=s.pledge&&s.day===s.pledge.due?'又问了一遍老板承诺的事。':
  t.energy<25?'趴在桌上梦见自己下班了。':
  t.mood<30?'在饭桌上认真问起了年终奖。':lunch[(s.day-1)%lunch.length]
 log(s,t.name+quip)
}
export function advance(s,seconds,offline=false){
 if(s.registered===false||s.origin&&s.current==null&&!s.stats.jobs||!(seconds>0)||!Number.isFinite(seconds))return
 house(s)
 const delta=s.frac+Math.min(43200,seconds)
 let left=Math.floor(delta+1e-8)
 s.frac=Math.max(0,delta-left)
 while(left>0){
  const i=s.current,m=i==null?null:metrics(s)
  const q=m?quote(s,i,m):null
  let step=Math.min(left,120-s.elapsed%120,q?Math.max(1,q.seconds):Infinity)
  const day=rhythm(s)
  for(const event of [...day.slots,day.lunch])if(s.elapsed%120<event)step=Math.min(step,event-s.elapsed%120)
  for(const t of s.team)if(t.restUntil>s.elapsed)step=Math.min(step,t.restUntil-s.elapsed)
  if(s.patrol+30>s.elapsed)step=Math.min(step,s.patrol+30-s.elapsed)
  step=contractStep(s,step)
  const projectEfficiency=s.biz?.active.length?(m?.f??effects(s)).q:0
  accrue(s,step)
  left-=step
  s.elapsed+=step
  if(q){
   const before=Math.round((s.works[i]||0)*120)
   const after=Math.min(before+q.rate*step,PROJECTS[i].work*120)
   if(!PROJECTS[i].daily){
    s.bids??={}
    s.bids[i]=(s.bids[i]??before*m.f.p)+(after-before)*m.f.p
   }
   s.works[i]=after/120
   if(s.works[i]>=PROJECTS[i].work-1e-5)finish(s,m)
  }
  if(s.biz)projectTick(s,projectContext,projectEfficiency)
  if(s.elapsed%120===day.lunch)midday(s)
  officeBeat(s,day)
  if(!(s.elapsed%120))dayEnd(s)
 }
}
export function inspect(s){
 if(s.origin&&!s.team.length){
  if(assigned(s,0))return '你正在跟进直客项目，派其他人接手后才能赶快单'
  if(s.current==null)return '先到项目里选一个订单'
  if(s.rushUntil>s.elapsed)return '歇一歇，'+(s.rushUntil-s.elapsed)+' 秒后可以继续赶工'
  const i=s.current,p=PROJECTS[i],m=metrics(s),q=quote(s,i,m),amount=Math.min(Math.round((p.work-s.works[i])*120),q.rate*8)
  if(!p.daily){
   s.bids??={};s.bids[i]=(s.bids[i]??Math.round(s.works[i]*120)*m.f.p)+amount*m.f.p
  }
  s.works[i]=(Math.round(s.works[i]*120)+amount)/120
  s.rushUntil=s.elapsed+8
  if(s.works[i]>=p.work-1e-5){finish(s,m);return '交付《'+p.name+'》，到账 ¥'+q.reward}
  return s.boss+'亲自上阵，省了 8 秒！'
 }
 const cd=60+s.patrol-s.elapsed
 if(cd>0)return '老板刚走过，'+cd+' 秒后再巡查'
 s.patrol=s.elapsed;s.stats.patrol++
 boost(s,{m:1})
 cash(s,200)
 const text='老板路过，找回报销款 ¥200，效率 +20% 持续 30 秒'
 log(s,text)
 return text
}
export function social(s,a,b,kind){
 const k=idFor(a,b)
 if(a===b||s.elapsed-(s.socialTime[k]??-30)<30||![a,b].every(id=>s.team.some(t=>t.id===id)))return
 s.socialTime[k]=s.elapsed
 const old=s.contacts[k]||0
 bond(s,a,b,kind==='help'?5:3,kind==='help'?-3:-1)
 if(old<75&&s.contacts[k]>=75){
  return '新的工位挚友！'
 }
}
export function offer(s,t,i){
 return {salary:Math.round(t.salary*[.82,1,1.18][i]),chance:clip([45,100,100][i]+metrics(s).f.a+(s.credit-75)*.45+(t.channel===2?10:0),10,100)}
}
export const trainingCost=t=>800+Math.round(t.skill*9)
export const promoteCost=t=>1800*t.rank
export const severance=t=>t.salary*5
export const odds=(s,i)=>Math.min(95,Math.round(FUNDS[i].odds+metrics(s).f.v))
const done=msg=>({ok:true,msg})
const fail=msg=>({ok:false,msg})
export function act(s,op,i,j){
 const r=apply(s,op,i,j)
 if(r.ok){
  if(op==='decide')decision(s,op,EVENTS[i].options[j],j)
  else decision(s,op,i,j)
  badges(s)
 }
 return r
}
function apply(s,op,i,j){
 const employee=s.team.find(t=>t.id===i)
 const poor=fail('余额不够，先接几单吧')
 const no=fail('当前无法执行')
 const buy=(amount,label)=>{if(amount>s.cash)return false;cash(s,-amount,label);return true}
 if(s.registered===false&&op!=='found')return fail('请先给公司和老板取名')
 if(op.startsWith('biz:'))return contractAction(s,op.slice(4),i,j,projectContext)
 if(op==='found'||op==='identity'){
  if(!i||op==='found'&&s.registered!==false)return no
  const company=clean(i.company,12),boss=clean(i.boss,8)
  if(!company||!boss)return fail('请填写公司名和老板名')
  if(!portraits.includes(i.look)||![0,1,2].includes(i.path))return no
  s.company=company;s.boss=boss;s.look=i.look
  if(op==='found'){
    s.path=i.path;s.registered=true;s.guide=true
    log(s,boss+'在出租屋支起了第一张办公桌。')
    log(s,company+'开张！启动资金 ¥1,000。')
  }else {s.identified=true;log(s,company+'的新名片已印好，创始人 · '+boss+'。')}
  return done(op==='found'?company+'，今天开张！':'名片已更新')
 }
 const reason=unlock(s,({search:'hire',hire:'hire',buy:'decor',rule:'rules',perk:'rules',promise:'promise',invest:'invest'})[op])
 if(reason)return fail(reason)
 switch(op){
 case 'respond':{
  if(j==='coach'&&!canCoach(s,i))return no
  const fee=followCost(s,i,j)
  if(fee===null)return fail(j==='coach'?'今天已经安排过一组':'当事人已经处理完了')
  if(!buy(fee,'人事'))return poor
  return done(answer(s,i,j))
 }
 case 'rename':{
  const name=String(i||'').trim().slice(0,12)
  if(!name)return fail('名字不能为空')
  s.company=name;return done('新招牌已挂好')
 }
 case 'auto':case 'autoRest':
  s[op]=!s[op];auto(s);return done(s[op]?'已开启':'已关闭')
 case 'search':
  if(!channels[i])return no
  if(s.origin&&i>applicantSlots(s))return fail('团队再扩大一些即可使用')
  if(!buy(searchFee[i],'人事'))return poor
  search(s,i);return done('收到 4 份新简历')
 case 'hire':{
  const t=s.pool[i]
  if(!t||![0,1,2].includes(j))return no
  if(hireLock(s))return fail(hireLock(s))
  const a=offer(s,t,j)
  if(fee(s,a.salary)>s.cash)return poor
  s.pool.splice(i,1)
  if(rand(s)*100>=a.chance)return done(t.name+'拒绝了邀请，未扣款')
  buy(fee(s,a.salary),'人事')
  t.salary=a.salary;t.since=s.day;t.mood=[65,82,100][j];s.team.push(t);s.stats.hires++
  if(s.origin){
   const first=!s.peak
   s.peak=Math.max(s.peak,s.team.length)
   t.joined=s.elapsed
   if(first){
    s.firstHire=t.name;s.cat=true;s.events.unshift(0)
    log(s,'第一位员工到岗，隔壁的橘猫也来递简历了。')
   }
   if(s.team.length===2)log(s,'同事关系和自研产品已开放。')
   if(s.team.length===3)log(s,'可以投资项目、租用创业孵化园了。')
  }
  if(t.channel===2&&s.team.length>1)s.contacts[idFor(t.id,pick(s,s.team.slice(0,-1)).id)]=50
  log(s,t.name+'加入公司，负责'+t.role+'。');return done('欢迎 '+t.name+'！')
 }
 case 'raise':case 'train':case 'promote':case 'fire':case 'rest':{
  const t=employee
  if(!t)return no
  if(op==='fire'){
   if(s.team.length<=1)return fail('给公司留个人吧')
   if(!buy(severance(t),'人事'))return poor
   depart(s,t);boost(s,{m:-6,c:-3});s.stats.fired++
   log(s,t.name+'拿着补偿金离开了公司。')
   return done('已结清离职补偿')
  }
  if(op==='raise'){
   if(t.salary>=3000||t.lastRaise===s.day)return no
   t.salary=Math.ceil(t.salary*1.12);t.mood=clip(t.mood+18);t.lastRaise=s.day;s.stats.raises++
  }
  if(op==='promote'){
   if(t.rank>=5||t.skill<50+15*t.rank)return fail('资历尚浅，试试培训')
   if(!buy(promoteCost(t),'人事'))return poor
   t.rank++;t.salary+=45;t.mood=clip(t.mood+12);s.stats.promotions++
  }
  if(op==='train'){
   if(t.skill>=150||t.trained===s.day)return no
   if(!buy(trainingCost(t),'人事'))return poor
   t.skill=clip(t.skill+8,0,150);t.trained=s.day;t.energy=clip(t.energy-6);s.stats.training++
  }
  if(op==='rest'){
   if(!buy(600,'人事'))return poor
   t.mood=clip(t.mood+20);t.energy=clip(t.energy+22)
  }
  return done(t.name+'已收到通知')
 }
 case 'buy':case 'skill':case 'lux':{
  const [list,owned]=op==='buy'?[FURN,s.furn]:op==='skill'?[SKILLS,s.skills]:[LUX,s.lux]
  if(!list[i]||owned.includes(i))return no
  if(!buy(list[i].cost,op==='buy'?'装修':'其他支出'))return poor
  owned.push(i)
  return done('已购入'+list[i].name)
 }
 case 'lease':{
  const p=LEASES[i]
  if(!p||s.theme===i)return no
  if(s.team.length>p.cap)return fail('新场地工位不够')
  if(leaseLock(s,i))return fail(leaseLock(s,i))
  if(!buy(placeCost(s,i),'装修'))return poor
  s.theme=i;s.stats.moves++
  log(s,'全员搬至'+p.name+'，家具也带上了。')
  return done('乔迁成功')
 }
 case 'rule':case 'perk':{
  if(!(op==='rule'?RULES:PERKS)[i])return no
  const k=op==='rule'?'rules':'perks'
  if(op==='rule'&&!s.rules.includes(i)){
   for(const pair of [[0,10],[7,1],[17,18],[11,0]]){
    if(pair.includes(i))s.rules=s.rules.filter(j=>!pair.includes(j))
   }
  }
  s[k]=set(s[k],i)
  return done(s[k].includes(i)?'即刻生效':'已停用')
 }
 case 'start':{
  const p=PROJECTS[i]
  if(!p||p.level>level(s)||s.products.includes(i)||s.current===i)return no
  if(projectLock(s,i))return fail(projectLock(s,i))
  if(s.works[i]==null&&!buy(p.cost,'项目支出'))return poor
  if(s.origin&&!s.stats.jobs&&s.current==null){
    s.auto=true
    log(s,s.boss+'签下《'+p.name+'》，开始独自赶工。')
  }
  s.works[i]??=0
  s.current=i
  return done('开工！其他项目保留进度')
 }
 case 'invest':
  if(!FUNDS[i]||s.funds.some(x=>x.id===i))return no
  if(!buy(FUNDS[i].cost,'投资'))return poor
  s.funds.push({id:i,due:s.day+FUNDS[i].days,odds:odds(s,i)})
  return done('投资已生效，等待到期清算')
 case 'promise':{
  const p=PROMISES[i]
  if(s.pledge||!p||s.lastPledge===s.day)return no
  const bonus=Math.max(1,Math.round(p.mood*s.credit/50))
  s.pledge={id:i,due:s.day+p.days,bonus,cost:p.cost*s.team.length}
  s.lastPledge=s.day
  boost(s,{m:Math.round(bonus/2)})
  log(s,'老板拍胸脯保证「'+p.name+'」')
  return done('全员效率 +'+bonus+'%，记得兑现')
 }
 case 'fulfill':{
  const a=s.pledge
  if(!a)return no
  if(!buy(a.cost,'其他支出'))return poor
  const p=PROMISES[a.id]
  boost(s,{m:p.mood,c:Math.ceil(p.loss/2)})
  s.memory.unshift('第'+s.day+'天 · 已兑现 · '+p.name)
  s.memory.length=Math.min(s.memory.length,20)
  s.pledge=null;s.stats.kept++
  log(s,'「'+p.name+'」说到做到，同事撤回了一份简历。')
  return done('承诺兑现，信用回升')
 }
 case 'decide':{
  const e=EVENTS[i],o=e?.options[j]
  if(!s.events.includes(i)||!o)return no
  if(s.cash+(o.fx.b||0)<0)return poor
  s.events=s.events.filter(x=>x!==i)
  boost(s,o.fx);cash(s,o.fx.b||0)
  if(i===0){s.adopted=j===0;s.cat=true;s.catDue=s.adopted?0:s.day+7}
  if(e.chain&&j===0)s.arcs.push({id:i+1,due:s.day+2})
  if(e.follow)s.stats.arcs++
  s.stats.decisions++
  log(s,e.name+' · '+o.name)
  return done(i===0&&j===1?'橘总继续串门，七天后再来申请':e.chain&&j===0?'两天后会有后续…':'决定已执行')
 }
 default:return no
 }
}

// 每枚章记录首次达成日；条件改变不会收回。
export function goals(s){
 const a=s.stats,arr=[]
 const add=(name,goal,value,n=1)=>arr.push({name,goal,value,n,day:s.badges[arr.length]||null})
 function series(label,value,thresholds,names){
  names.split(' ').forEach((name,i)=>add(name,label.replace('#',thresholds[i]),value,thresholds[i]))
 }
 series('经营至第 # 天',s.day,[2,7,30,100,365],'明天见 一周奇迹 月末还活着 百日庆 打工周年')
 series('余额达到 ¥#',s.cash,[120000,250000,500000,1000000,5000000,10000000],'终于有点底气 二十五个达不溜 半个百万富翁 百万现金流 现金堆成山 七个零')
 series('交付 # 单合同',a.jobs,[1,5,20,100,500],'第一桶金 老客户回来啦 园区红人 百单老店 接到手软')
 series('拥有 # 款产品',s.products.length,[1,3,6,8],'睡后收入 产品矩阵 订阅大户 全线出击')
 series('团队达到 # 人',s.team.length,[8,12,20,36],'座无虚席 第三小组 人才济济 工位告急')
 series('培养 # 对挚友',a.friends,[1,6,20],'饭搭子 下班小分队 友谊长存')
 series('培训 # 人次',a.training,[1,10,50],'学无止境 培训大户 企业大学')
 series('晋升 # 人次',a.promotions,[1,8,20],'平步青云 主管开会 满座皆总')
 series('搬家 # 次',a.moves,[1,4,7],'喜迁新址 熟练打包 物业都认识我')
 series('购入 # 件家具',s.furn.length,[1,8,20,40],'精装第一步 软装达人 家居样板间 无处下脚')
 series('开启 # 项福利',s.perks.length,[1,10,25],'今天加餐 神仙公司 养老首选')
 series('兑现 # 次承诺',a.kept,[1,5,20],'不是画饼 信守承诺 一诺千金')
 series('完成 # 项决策',a.decisions,[1,10,50,100],'老板拍板 选择困难 抉择大师 董事会常客')
 series('见证 # 次续篇',a.arcs,[1,5],'未完待续 连续剧迷')
 series('投资成功 # 次',a.wins,[1,5,20],'慧眼识珠 精明股东 天使投资人')
 series('购入 # 件奢侈品',s.lux.length,[1,4,8],'奖励自己 老板排面 离谱人生')
 add('橘势大好','让公司猫转正',+!!s.adopted)
 add('言而有信','信用达到 100',s.credit,100)
 add('真香警告','首次违约',a.broken)
 add('十全十美','集齐十个岗位',new Set(s.team.map(t=>t.role)).size,10)
 add('爆肝预警','同时启用 10 项制度',s.rules.length,10)
 add('老板也要上课','学完全部老板技能',s.skills.length,SKILLS.length)
 const h=s.soc||{}
 add('小群管理员','见证 3 个小圈子成立',h.groupsMade||0,3)
 add('办公室喜糖','见证第一对恋人',h.dates||0)
 add('金牌调解员','见证同事和好 5 次',h.settled||0,5)
 add('茶水间常客','处理 10 次办公室风波',h.handled||0,10)
 add('甲方来电','签下第一笔直客合同',s.biz?.signed||0)
 add('三线开工','同时运行 3 个直客项目',s.biz?.active.length||0,3)
 add('交付老手','准时交付 10 笔直客项目',(s.biz?.delivered||0)-(s.biz?.late||0),10)
 add('长期伙伴','与同一客户合作 3 次',Math.max(0,...Object.values(s.biz?.reviews||{}).map(x=>x.count)),3)
 add('回款高手','直客累计实收 ¥100,000',s.biz?.collected||0,100000)
 return arr
}
function badges(s){
 const unlocked=[]
 goals(s).forEach((g,i)=>{
  if(!g.day&&g.value>=g.n){s.badges[i]=s.day;unlocked.push(g.name)}
 })
 if(unlocked.length)log(s,'解锁成就 · '+unlocked[0]+(unlocked.length>1?' 等 '+unlocked.length+' 项':''))
}
