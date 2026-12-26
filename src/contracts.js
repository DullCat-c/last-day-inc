import {TRAITS} from './content.js'
import {founderRate} from './startup.js'
import {stance} from './temper.js'
import {bond} from './social.js'

// 客户、项目模板和随机数都与挂机快单分开，打开面板不消耗随机数。
export const clients=[
 ['巷口猫咖','乔店长','讲人情','验收的时候，我家猫也会在场。',42,15,18,0],
 ['纸飞机文创','黎总监','细节控','先给我看三版，我好决定喜欢第一版。',78,26,29,7],
 ['薯条快跑','薛经理','赶时间','门店已经开张了，系统还在路上。',28,52,21,4],
 ['夜猫便利','罗老板','爱砍价','别家报价少个零，虽然我也没敢选。',46,24,35,-5],
 ['桃气汽水','关总','预算足','要有那种点开就听到汽泡的感觉。',68,28,14,12],
 ['周末旅行局','何主任','慢审批','尾款肯定付，就是章还在出差。',33,47,68,9],
 ['旧街影业','余制片','想法多','导演说都可以。你应该懂这句话吧？',86,36,41,13],
 ['河豚互联','杜老板','现金紧','下一轮融资到了，你们是第一个。',35,43,83,18],
 ['七号仓储','宋主管','讲规矩','合同写明白，验收我来盯。',18,21,10,-2],
 ['鲸鱼百货','齐总监','大客户','做得顺利，下个季度的单也给你们。',58,32,33,12],
 ['晴天诊所','许院长','求稳','上线别出岔子，比抢一天工期要紧。',19,29,12,3],
 ['蒸汽剧场','方团长','急性子','下周首演，就等你们了！',54,60,26,8]
].map(([name,rep,trait,line,scope,delay,debt,premium],i)=>({name,rep,trait,line,scope,delay,debt,premium,face:23+i}))
export const briefs=[
 ['会员集点卡',[2],62,2520,'做一套开卡和兑换页面','再做一套给生日会员的金色版。','收到的标志只有一张聊天截图。'],
 ['团购预约页',[1],78,3050,'把团购、预约和提醒接起来','能顺手接一下退款和改签吗？','预约接口换了，昨天的联调全白做了。'],
 ['开业推广周',[4],72,2830,'筹备首周社群活动和文案','再帮我写三十条朋友圈吧。','场地方临时改了开业日期。'],
 ['品牌焕新',[2,4],168,8150,'重做视觉和投放素材','海报再加个动态版，以前的也留着。','印刷厂把新色卡寄去了隔壁省。'],
 ['点单小程序',[0,1],198,9580,'梳理需求，开发自助下单流程','能让顾客先拼桌再下单吗？','对接人把测试账号锁了。'],
 ['客户自助台',[1,8],210,10300,'开发问答中心，整理客服知识库','再加一个能听懂方言的语音入口。','旧系统导出的问答全是乱码。'],
 ['结算工具',[1,7,5],352,18600,'打通对账、结算与异常校验','还差一张老板能看懂的利润图。','历史账单里有两个二月三十号。'],
 ['联名发布会',[3,2,4],310,16400,'敲定赞助商，完成主视觉和现场运营','两家赞助商都要站在正中间。','场馆只留了一半展位给我们。'],
 ['排班工作台',[6,0,1],370,19400,'整理考勤规则，落地换班系统','能加一个老板看不到的调休按钮吗？','甲方发来第九版考勤规则。'],
 ['跨店会员平台',[0,1,2,5],540,30800,'整合跨店账户、应用设计和验收','临时决定要支持加盟商独立积分。','门店编号集体重复了。'],
 ['海外分销站',[3,9,1,8],610,36200,'搭建渠道和售后站，完成授权审查','英文版以外，再做三个语言版本。','授权文件还在总部排队盖章。'],
 ['全渠道收银系统',[1,2,5,7,0],820,52000,'软硬件联调、账务和全流程验收','能不能加一套无人收银模式？','最后一台样机被发到展会上了。']
].map(([name,roles,work,base,brief,change,block])=>({name,roles,work,base,brief,change,block}))
export const routes=[
 ['扫街拜访','小额委托，适合一人起步',120,'MapPin'],
 ['行业酒会','品牌合作，至少两岗协作',420,'Coffee'],
 ['招标大厅','大额合同，需要三到五岗',940,'Building2']
]
export const policies=['按合同办','维护关系','进度第一']
export const unlocked=s=>!s.origin||!!s.stats.jobs
export const slots=s=>s.team.length>=5?3:s.team.length>=2?2:1
export const routeOpen=(s,i)=>i===0||i===1&&s.team.length>=1||i===2&&s.team.length>=3
export const travel=(s,i)=>i===0&&s.biz?.walkDay!==s.day?0:routes[i][2]
export const relation=(s,c)=>s.biz?.reviews[c]?.rep||0
export const assigned=(s,id)=>s.biz?.active.find(d=>d.ids.includes(id))
export const pending=s=>(s.biz?.active.filter(d=>d.issue||!d.ids.length&&!d.rescue).length||0)+(s.biz?.bills.filter(d=>d.overdue).length||0)
export const outstanding=s=>(s.biz?.bills||[]).reduce((n,d)=>n+d.left,0)
const bounded=(n,min=0,max=100)=>Math.min(max,Math.max(min,n))
const odds=(b,p)=>random(b)*100<p
function random(b){b.seed=(Math.imul(b.seed,1664525)+1013904223)>>>0;return b.seed/4294967296}
const roll=(b,a)=>a[Math.floor(random(b)*a.length)]
function business(s){
 return s.biz??={seed:s.seed^0x316f2,id:0,leads:[],active:[],bills:[],archive:[],reviews:{},policy:0,signed:0,delivered:0,late:0,collected:0,loss:0,changes:0,delays:0,defaults:0,notice:0}
}
function notify(s,d,text,ctx){
 const b=s.biz
 b.notice++;b.message=text;b.messageId=d.id
 ctx.log(s,clients[d.c].name+' · '+text)
 d.notes??=[]
 d.notes.unshift({at:s.elapsed,text})
 d.notes.length=Math.min(d.notes.length,12)
}
function reputation(s,c,delta){
 const r=s.biz.reviews[c]??={rep:0,count:0}
 r.rep=bounded(r.rep+delta,-30,50)
 return r
}
function createLead(s,c,t,channel){
 const b=s.biz,p=briefs[t],client=clients[c]
 const budget=Math.round(p.base*(1+(client.premium+relation(s,c)*.25+Math.floor(random(b)*10)-4)/100)/10)*10
 const duration=Math.round(p.work/p.roles.length*(client.trait==='赶时间'?.94:1.26)+11)
 const lead={id:++b.id,c,t,channel,budget,duration,expires:s.elapsed+360,turn:0,limit:Math.round(random(b)*13)-5}
 b.leads.unshift(lead)
 return lead
}
function findLeads(s,n,ctx){
 const b=s.biz
 if(!routes[n]||!routeOpen(s,n))return fail('团队暂时接不了这个渠道的单')
 const fee=travel(s,n)
 if(s.cash<fee)return fail('周转金不足')
 const keep=b.leads.filter(d=>d.channel!==n||d.deal||d.counter)
 if(keep.length>9)return fail('请先处理手上的意向，最多保留 12 条线索')
 const pool=clients.map((_,c)=>c).filter(c=>!keep.some(d=>d.c===c)&&!b.active.some(d=>d.c===c)&&!b.bills.some(d=>d.c===c))
 if(pool.length<3)return fail('可联系的客户不足，请先结案或放弃意向')
 if(fee)ctx.cash(s,-fee,'项目支出')
 if(n===0)b.walkDay=s.day
 b.leads=keep

 const types=n===0?[0,1,2]:n===1?[3,4,5]:[6,7,8,9,10,11]
 for(let k=0;k<3;k++){
  const c=roll(b,pool),t=roll(b,types)
  pool.splice(pool.indexOf(c),1);types.splice(types.indexOf(t),1)
  createLead(s,c,t,n)
 }
 ctx.log(s,routes[n][0]+'，认识了 3 位客户。')
 return done('拿到 3 份客户需求')
}
export function terms(s,d,q){
 const price=Math.round(d.budget*q.price/100),advance=Math.round(price*q.deposit/100)
 const days=Math.round(d.duration*q.period/100)
 const sales=s.team.some(t=>t.job===3&&!assigned(s,t.id))?5:0
 const appeal=(s.origin&&s.path===1?8:0)+sales+Math.round((s.credit-75)/5+relation(s,d.c)*.24)
 const target=100+appeal-(q.deposit-40)*.24-(q.period-100)*.37
 return {price,advance,days,target,deposit:q.deposit,appeal,interest:Math.round(bounded(77+(target-q.price)*4,4,100))}
}
export const defaultQuote={price:100,period:100,deposit:40}
function bid(s,d,q){
 if(!q||d.deal||![20,40,60].includes(q.deposit)||![80,100,125].includes(q.period)||!Number.isInteger(q.price)||q.price%5||q.price<70||q.price>150)return fail('报价条款无效')
 const offer=terms(s,d,q)
 d.turn++;d.last={...q}
 if(q.price<=offer.target+d.limit){
  d.deal=offer;delete d.counter
  return done('客户点头了，安排项目组后签约')
 }
 if(d.turn>=2){
  s.biz.leads.splice(s.biz.leads.indexOf(d),1)
  reputation(s,d.c,-2)
  return done('报价超出预算，'+clients[d.c].rep+'找了别家')
 }
 const price=bounded(Math.floor((offer.target+d.limit-2)/5)*5,70,145)
 d.counter=terms(s,d,{...q,price})
 return done('客户发来还价，可以接受或再谈一次')
}
export const persons=s=>[...(s.origin?[{id:0,name:s.boss,role:'老板',job:-1,skill:founderRate(s),face:s.look}]:[]),...s.team]
export const maxCrew=d=>briefs[d.t].roles.length+1
export function suggested(s,d){
 const pool=persons(s).filter(t=>!assigned(s,t.id)||assigned(s,t.id)===d).sort((a,b)=>b.skill-a.skill)
 const ids=[]
 for(const role of briefs[d.t].roles){
  const t=pool.find(t=>t.job===role)
  if(t)ids.push(t.id)
 }
 if(ids.length<briefs[d.t].roles.length&&pool.some(t=>t.id===0))ids.push(0)
 if(!ids.length&&pool.length)ids.push(pool[0].id)
 return ids
}
export function staffing(s,d,ids=d.ids,eff=0,preview=false){
 const p=briefs[d.t],members=persons(s).filter(t=>ids.includes(t.id))
 const missing=p.roles.filter(i=>!members.some(t=>t.job===i))
 const deputy=ids.includes(0)?missing.shift():null
 const vacant=missing.filter(i=>!d.vendors?.includes(i))
 const cost=vacant.length*Math.round(d.budget*.27/p.roles.length)
 const work=d.total||p.work*100
 let power=0
 for(const t of members){
  if(!t.id){power+=founderRate(s)*(deputy!=null?.76:.67);continue}
  const ties=members.reduce((a,m)=>{
   if(!m.id||m.id===t.id)return a
   const pair=[m.id,t.id].sort((a,b)=>a-b).join('-')
   return a+Math.max(-5,Math.min(6,Math.round((s.contacts[pair]||0)/12)))-(s.soc?.links[pair]?.heat>20?7:0)
  },0)
  const trait=t.traits.reduce((n,i)=>n+(TRAITS[i].fx.q||0),0)
  const mod=(100+trait+stance(s,t)[1]+bounded(ties,-12,15))/100
  power+=(33+t.skill*.87+5*t.rank)*(.3+.004*t.energy+.004*t.mood)*mod*(p.roles.includes(t.job)?1.16:.58)*(t.restUntil>s.elapsed?.3:1)
 }
 const shortage=preview||!d.ids?0:vacant.length
 const rate=!members.length?0:Math.max(1,Math.round((power+(missing.length-shortage)*72)*bounded(1+eff/100,.35,3)/(1+shortage)))
 const seconds=rate?Math.ceil((work-(d.done||0))/rate):null
 const due=d.due!=null?d.due-s.elapsed:d.deal?.days
 const busy=ids.some(id=>{const other=assigned(s,id);return other&&other!==d})
 const outOfReach=missing.length>1
 const why=!members.length?'至少派一人负责':busy?'有人已在其他项目中':members.length!==ids.length?'名单中有重复或离职人员':ids.length>maxCrew(d)?'项目组已满':outOfReach?'最多外包一个岗位':cost>s.cash+(d.deal?.advance||0)?'预付仍不足以支付外包':''
 const payroll=members.reduce((total,t)=>total+(t.salary||0),0)
 const labor=Math.round(((d.payroll||0)+(seconds||0)*payroll)/120)
 const penalty=seconds?Math.round((d.price??d.deal?.price??0)*Math.min(.20,Math.ceil(Math.max(0,seconds-due)/20)*.04)):0
 return {members,missing,vacant,deputy,cost,rate,seconds,due,why,labor,penalty,late:seconds!=null&&seconds>due}
}
const fail=msg=>({ok:false,msg}),done=msg=>({ok:true,msg})
function deposit(s,d,amount,ctx){
 if(amount<=0)return
 d.paid+=amount;s.biz.collected+=amount
 ctx.cash(s,amount,'收款')
}
function sign(s,d,ids,ctx,joining){
 const b=s.biz
 if(!Array.isArray(ids)||!joining&&(!d.deal||b.active.length>=slots(s)))return fail('请先谈好条件，并确认有空闲项目组')
 const plan=staffing(s,d,ids)
 if(plan.why)return fail(plan.why)
 if(!joining){
  b.leads.splice(b.leads.indexOf(d),1)
  const {price,days,advance}=d.deal
  Object.assign(d,{start:s.elapsed,price,due:s.elapsed+days,done:0,total:briefs[d.t].work*100,paid:0,advance,expense:0,vendors:[],checks:0,penalty:0,payroll:0,
   scopeAt:.22+random(b)*.14,delayAt:.57+random(b)*.15})
  delete d.deal;delete d.counter
  b.active.push(d);b.signed++;b.first??=d.id
  deposit(s,d,advance,ctx)
 }
 if(plan.cost){
  ctx.cash(s,-plan.cost,'项目支出')
  d.vendors.push(...plan.vacant);d.expense+=plan.cost
 }
 d.ids=ids.slice()
 delete d.vacantAt
 notify(s,d,(joining?'重新分工':'签约，收到预付款 ¥'+d.advance)+'。'+plan.members.map(t=>t.name).join('、')+'负责《'+briefs[d.t].name+'》'+(plan.cost?'，外包支出 ¥'+plan.cost:''),ctx)
 return done(joining?'项目组已调整':'合同生效，已收预付 ¥'+d.advance)
}
export function risk(s,d){
 const c=clients[d.c],has=n=>d.ids?.some(id=>s.team.find(t=>t.id===id)?.job===n)
 return {scope:bounded(c.scope-(has(0)?20:0)),delay:bounded(c.delay-(has(5)?18:0)+(d.last?.period===80?15:0)),debt:bounded(c.debt-(has(7)?17:0)-(s.team.some(t=>t.job===9)?9:0)-Math.floor(relation(s,d.c)*.4),3,95)}
}
export function options(s,d){
 if(d.issue==='scope')return [
  ['照合同做','不加工作量，客户好感 −4'],
  ['免费帮忙','工作量 +22%，宽限 10 秒，好感 +7'],
  ['补签加价单','合同额 +16%，工作量 +26%，宽限 15 秒，好感 −1']
 ]
 return [
  ['协商顺延','工期 +40 秒，工作量 +20%，好感 −3'],
  ['团队救火','工作量 +8%，组员体力 −14、心情 −5'],
  ['找供应商','维持原计划，支付 ¥'+Math.ceil(d.price*.08),Math.ceil(d.price*.08)]
 ]
}
function resolve(s,d,index,ctx,auto=false){
 if(!d?.issue||![0,1,2].includes(index))return fail('这件事已解决')
 const [name,,cost]=options(s,d)[index]
 if(cost>s.cash)return fail('余额不足')
 let extra=0,relationChange=0
 if(d.issue==='scope'){
  extra=[0,.22,.26][index]
  d.due+=[0,10,15][index]
  relationChange=[-4,7,-1][index]
  if(index===2)d.price+=Math.round(d.price*.16)
 }else{
  extra=[.2,.08,0][index]
  if(index===0){d.due+=40;relationChange=-3}
  if(index===1)for(const t of s.team.filter(t=>d.ids.includes(t.id))){t.energy=bounded(t.energy-14);t.mood=bounded(t.mood-5)}
  if(cost){ctx.cash(s,-cost,'项目支出');d.expense+=cost}
 }
 d.total+=Math.round(d.total*extra)
 reputation(s,d.c,relationChange)
 notify(s,d,(auto?'托管选择':'老板拍板')+'「'+name+'」'+(cost?'，支出 ¥'+cost:''),ctx)
 delete d.issue;delete d.answerBy
 return done('已决定 · '+name)
}
function flag(s,d,kind,ctx){
 d.issue=kind;d.answerBy=s.elapsed+45
 s.biz[kind==='scope'?'changes':'delays']++
 notify(s,d,(kind==='scope'?'甲方临时改需求':'项目有延期风险')+'，等你拍板！',ctx)
}
function archive(s,d,ctx,cut=0){
 const b=s.biz
 const amount=d.left-cut
 deposit(s,d,amount,ctx)
 d.left=0;d.cut=cut;d.closed=s.elapsed;b.loss+=cut
 notify(s,d,'尾款到账 ¥'+amount+(cut?'，减免 ¥'+cut:'')+'，已结清。',ctx)
 b.bills=b.bills.filter(x=>x!==d)
 b.archive.unshift(d);b.archive.length=Math.min(24,b.archive.length)
 ctx.badges(s)
}
function deliver(s,d,ctx){
 const b=s.biz,late=Math.max(0,s.elapsed-d.due)
 d.late=late;d.delivery=s.elapsed;d.delayPenalty=late?Math.round(d.price*Math.min(.20,Math.ceil(late/20)*.04)):0
 d.penalty+=d.delayPenalty
 d.left=Math.max(0,d.price-d.paid-d.penalty)
 b.delivered++;b.active=b.active.filter(x=>x!==d)
 if(late)b.late++
 const delta=late?-6:5
 reputation(s,d.c,delta).count++
 s.credit=Math.round(bounded(s.credit+(late?-2:1))*120)/120
 const workers=s.team.filter(t=>d.ids.includes(t.id))
 for(const [i,t] of workers.entries()){
  t.skill=bounded(t.skill+.6,0,150);t.mood=bounded(t.mood+(late?-3:3))
  for(const u of workers.slice(i+1))bond(s,t.id,u.id,late?-2:4,late?3:-2)
 }
 d.staff=persons(s).filter(t=>d.ids.includes(t.id)).map(t=>t.name)
 s.stats.jobs++;ctx.addXP(s,briefs[d.t].work/150)
 d.billAt=s.elapsed+18
 d.risk=risk(s,d).debt
 b.bills.unshift(d)
 notify(s,d,'交付《'+briefs[d.t].name+'》'+(late?'，晚了 '+late+' 秒，扣款 ¥'+d.delayPenalty:'，准时验收')+'，待收 ¥'+d.left,ctx)
 ctx.badges(s)
}
export function recovery(s,d){
 const lawyer=s.team.some(t=>t.job===9),finance=s.team.some(t=>t.job===7)
 return [
  ['打电话催款',finance?'财务跟进，成功率 85%':'成功率 55%，没催到也能继续等',0],
  ['折价结清','立刻收回 ¥'+(d.left-Math.ceil(d.left*.12))+'，免去 12%',Math.ceil(d.left*.12)],
  [lawyer?'法务发函':'委托律师','立即结清，好感 −6，费用 ¥'+(lawyer?0:Math.ceil(d.left*.05)),lawyer?0:Math.ceil(d.left*.05)]
 ]
}
function collect(s,d,i,ctx){
 if(!d?.overdue||![0,1,2].includes(i))return fail('没有这笔逾期尾款')
 if(i===0){
  if(d.called)return fail('已经跟进过了')
  d.called=true
  if(!odds(s.biz,s.team.some(t=>t.job===7)?85:55)){
   d.billAt=Math.min(d.billAt,s.elapsed+60)
   notify(s,d,'电话打通了，甲方承诺 60 秒内付款。',ctx)
   return done('催款未果，已拿到付款承诺')
  }
 }
 if(i===2){
  const fee=recovery(s,d)[2][2]
  if(fee>s.cash)return fail('没有足够的律师费')
  if(fee){ctx.cash(s,-fee,'项目支出');d.expense+=fee}
  reputation(s,d.c,-6)
 }
 const paid=d.paid
 archive(s,d,ctx,i===1?recovery(s,d)[1][2]:0)
 return done('收到尾款 ¥'+(d.paid-paid))
}
export function contractAction(s,op,id,arg,ctx){
 if(!unlocked(s))return fail('交付第一笔快单后开放')
 const b=business(s),l=b.leads.find(x=>x.id===id),d=b.active.find(x=>x.id===id)
 if(op==='seek')return findLeads(s,id,ctx)
 if(op==='policy'&&policies[id]){b.policy=id;return done('托管策略已调整')}
 if(op==='pursue'){
  if(!b.reviews[id]?.count||[...b.leads,...b.active,...b.bills].some(x=>x.c===id))return fail('这位客户还有业务未完结')
  const tier=Math.min(arg,s.team.length>=3?2:s.team.length?1:0)
  if(!routes[tier]||b.leads.length>=12)return fail('请先腾出线索位置')
  if(b.reviews[id].called===s.day)return fail('每天只回访一次')
  b.reviews[id].called=s.day
  createLead(s,id,roll(b,briefs.map((p,i)=>i).filter(i=>tier===0?i<3:tier===1?i>=3&&i<6:i>=6)),3)
  return done('老客户发来新需求，已加入客户列表')
 }
 if(op==='collect')return collect(s,b.bills.find(x=>x.id===id),arg,ctx)
 if(op==='resolve')return resolve(s,d,arg,ctx)
 if(op==='assign'&&d)return sign(s,d,arg,ctx,true)
 if(!l)return fail('客户已离开')
 if(op==='quote')return bid(s,l,arg)
 if(op==='agree'&&l.counter){l.deal=l.counter;delete l.counter;return done('已接受还价，现在可以组队签约')}
 if(op==='drop'){b.leads=b.leads.filter(x=>x!==l);return done('已婉拒')}
 if(op==='sign')return sign(s,l,arg,ctx,false)
 return fail('无法执行')
}
export function handleDeparture(s,t,ctx){
 const job=assigned(s,t.id)
 if(!job)return
 job.ids=job.ids.filter(id=>id!==t.id)
 if(!job.ids.length)job.vacantAt=s.elapsed
 notify(s,job,t.name+'离开项目，请重新安排人手。',ctx)
}
export function contractStep(s,step){
 const b=s.biz
 if(!b)return step
 if(b.active.length)return 1
 for(const x of b.bills)step=Math.min(step,Math.max(1,x.billAt-s.elapsed))
 return step
}
export function projectTick(s,ctx,eff){
 const b=s.biz
 if(!b)return
 b.leads=b.leads.filter(d=>d.expires>s.elapsed)
 for(const d of b.bills.slice()){
  if(s.elapsed<d.billAt)continue
  if(!d.overdue&&odds(b,d.risk)){
   b.defaults++;d.overdue=true;d.billAt=s.elapsed+180
   notify(s,d,'甲方拖欠 ¥'+d.left+'，去回款台跟进。',ctx)
  }else archive(s,d,ctx)
 }
 for(const d of b.active.slice()){
  d.payroll+=s.team.reduce((sum,t)=>sum+(d.ids.includes(t.id)?t.salary:0),0)
  if(d.issue){
   // 等甲方确认变更期间，工期同步顺延。超时按玩家预设策略处理。
   d.due++
   if(s.elapsed>=d.answerBy){
    const i=(d.issue==='scope'?[0,1,0]:[0,0,2])[b.policy]
    if(!resolve(s,d,i,ctx,true).ok)resolve(s,d,0,ctx,true)
   }
   continue
  }
  if(!d.ids.length){
   if(s.elapsed-d.vacantAt<45)continue
   if(!d.rescue){
    d.rescue=true;d.penalty+=Math.round(d.price*.16)
    notify(s,d,'无人接手，合作社代做，尾款扣除 ¥'+d.penalty,ctx)
   }
   d.done+=70
  }else d.done+=staffing(s,d,d.ids,eff).rate
  if(d.done>=d.total){deliver(s,d,ctx);continue}
  if(d.checks===0&&d.done>=d.total*d.scopeAt){
   d.checks++
   if(d.id===b.first||odds(b,risk(s,d).scope))flag(s,d,'scope',ctx)
  }else if(d.checks===1&&d.done>=d.total*d.delayAt){
   d.checks++
   if(odds(b,risk(s,d).delay))flag(s,d,'delay',ctx)
  }
 }
}
