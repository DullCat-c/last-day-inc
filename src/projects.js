import {JOBS} from './content.js'
import {assigned,briefs,clients,defaultQuote,options,outstanding,persons,policies,recovery,relation,risk,routeOpen,routes,slots,staffing,suggested,terms,travel,maxCrew} from './contracts.js'
import {act} from './sim.js'
import {esc,money} from './support.js'

export const issueName=d=>d.issue==='scope'?'甲方改需求':d.issue==='delay'?'延期预警':!d.ids.length?d.rescue?'合作社代做':'缺少负责人':'执行中'
const div=(cls,a)=>'<div class="'+cls+'">'+a+'</div>'
const line=(...a)=>div('p-row',a.join(''))
const across=(...a)=>div('p-between',a.join(''))
const card=(a,cls='')=>div('p-box '+cls,a)
const tag=(a,c='')=>'<span class="p-tag '+c+'">'+a+'</span>'
const dim=a=>div('p-dim',a)
const b=a=>'<strong>'+a+'</strong>'
const mark=(n,desc)=>div('pr-stat','<span>'+desc+'</span><b>'+n+'</b>')
const stats=(...a)=>div('pr-stats',a.join(''))
const positive=n=>n>0?'+'+n:n
const grade=n=>tag(n>=60?'高':n>=35?'中':'低',n>=60?'p-red':n>=35?'p-gold':'')
const role=i=>JOBS[i].name
const titles=['平台快单','自研产品','找客户','项目组','回款台']
const order=[2,3,4,0,1]
export function homeTab(s){
 if(s.biz?.active.some(d=>d.issue||!d.ids.length&&!d.rescue))return 3
 if(s.biz?.bills.some(d=>d.overdue))return 4
 return s.biz?.active.length?3:s.biz?.bills.length?4:2
}
export function projectScreen(s,sub,ui,{button,goto,run},eff,allowResearch){
 const store=s.biz||{leads:[],active:[],bills:[],archive:[],reviews:{},policy:0}
 const tab=sub.tab??homeTab(s)
 const go=(tab,arg={})=>goto('projects',{tab,...arg})
 const doIt=(op,id,opt,next={tab})=>run('biz:'+op,id,opt,next)
 const choose=(text,selected,on)=>button(text,on,selected?'p-active':'p-tab')
 const tabs=div('p-tabs pr-tabs',order.filter(i=>i!==1||allowResearch).map(i=>choose(titles[i]+(i===3&&store.active.length?' '+store.active.length:i===4&&store.bills.length?' '+store.bills.length:''),i===tab,go(i))).join(''))
 if(tab<2)return tabs
 const icon=ui.icon
 const title=(d,extra='')=>{
  const c=clients[d.c],r=relation(s,d.c)
  return div('pr-title',ui.avatar(c.face,46)+div('p-grow',b(c.name)+' '+tag(c.trait,'p-blue')+dim(c.rep+'　好感 '+positive(r)))+extra)
 }
 const text=(d,msg)=>div('pr-talk',ui.avatar(clients[d.c].face,42)+div('pr-quote','<small>'+clients[d.c].rep+'</small>'+msg))
 const control=(label,items,field,value,onChange)=>across(b(label),div('p-tabs pr-switch',items.map(([n,word])=>choose(word,value===n,()=>onChange(field,n))).join('')))
 const clientTag=d=>line(...briefs[d.t].roles.map(n=>tag(role(n),'p-blue')))
 const stamp=at=>'第 '+(Math.floor(at/120)+1)+' 天 '+String(9+Math.floor((at%120)/12)).padStart(2,'0')+':'+String(at%12*5).padStart(2,'0')
 const history=d=>'<details class="pr-history"><summary>合同记录 · '+(d.notes?.length||0)+' 条</summary>'+(d.notes||[]).map(r=>dim(stamp(r.at)+'　'+esc(r.text))).join('')+'</details>'
 const back=()=>button(icon('ArrowLeft',15)+(tab===3?'项目组':'客户列表'),go(tab),'p-plain')
 const lookup=id=>store.leads.find(d=>d.id===id)
 function negotiate(d){
  const p=briefs[d.t],q=sub.q||d.last||defaultQuote,o=terms(s,d,q),c=clients[d.c]
  const change=(key,value)=>go(2,{lead:d.id,q:{...q,[key]:value}})()
  const send=()=>{
   const r=act(s,'biz:quote',d.id,q)
   ui.toast(r.msg)
   ui.open('projects',lookup(d.id)?{tab:2,lead:d.id}:{tab:2})
  }
  const offer=d.counter
  return across(back(),b('商务洽谈 · '+p.name),tag(d.turn?'最后一次报价':'首轮报价','p-gold'))+
   card(across(title(d),b('预算 '+money(d.budget)))+dim(p.brief+'。期望工期 '+d.duration+' 秒。')+
   (offer?div('pr-alert',text(d,'预算有点吃紧。'+money(offer.price)+'，预付 '+offer.deposit+'%，'+offer.days+' 秒交付，能不能做？')+
     button('接受还价',doIt('agree',d.id,null,{tab:2,lead:d.id}))):text(d,c.line)),'pr-client')+
   card(across(b('我的报价'),line(button('− 5%',()=>change('price',q.price-5),'p-plain',q.price<=70),'<strong class="pr-price">'+money(o.price)+'</strong>',button('+ 5%',()=>change('price',q.price+5),'p-plain',q.price>=150)))+
    control('报价档位',[[90,'让利 10%'],[100,'按预算'],[125,'加价 25%']],'price',q.price,change)+
    control('签约预付',[[20,'20%'],[40,'40%'],[60,'60%']],'deposit',q.deposit,change)+
    control('交付承诺',[[80,'加急'],[100,'正常'],[125,'宽松']],'period',q.period,change)+
    stats(mark(money(o.advance),'签约到账'),mark(money(o.price-o.advance),'验收尾款'),mark(o.days+' 秒','约定工期'))+
    across(div('p-grow',b('成交意愿 · '+(o.interest>70?'很高':o.interest>35?'犹豫':'很低'))+' '+tag('谈判加成 '+positive(o.appeal)+'%')+dim('压缩工期可换高价，预付越高越难谈。'+(d.turn?'再被拒绝将失去客户。':'被拒后可以接受还价或再谈一次。'))),button(d.turn?'再报一次':'发送报价',send)),'pr-contract')
 }
 function dispatch(d,adjust){
  const p=briefs[d.t],ids=sub.ids??(adjust?d.ids:suggested(s,d))
  const plan=staffing(s,d,ids,eff,true),full=!adjust&&store.active.length>=slots(s),price=adjust?d.price:d.deal.price
  const pick=ids=>()=>{const y=document.querySelector('#inner').scrollTop;go(tab,{[adjust?'edit':'lead']:d.id,ids})();document.querySelector('#inner').scrollTop=y}
  const cashNow=(d.deal?.advance||0)-plan.cost
  const launch=run(adjust?'biz:assign':'biz:sign',d.id,ids,{tab:3},()=>{ui.close();return true})
  const due=plan.due
  const needed=p.roles.map(n=>{
   const staff=plan.members.find(t=>t.job===n),owner=staff?staff.name:plan.deputy===n?'老板兼任':d.vendors?.includes(n)?'已外包':'需外包'
   return tag(role(n)+' · '+esc(owner),staff?'':plan.deputy===n?'p-blue':'p-gold')
  })
  const roster=persons(s).map(t=>{
   const other=assigned(s,t.id),on=ids.includes(t.id),busy=other&&other.id!==d.id
   const hint=t.id===0?'可兼任 1 岗':p.roles.includes(t.job)?'对口 · 技能 '+Math.floor(t.skill):'辅助 · 技能 '+Math.floor(t.skill)
   return button(ui.avatar(t.face??t.id,36)+div('p-grow',esc(t.name)+' · '+t.role+'<small>'+(busy?briefs[other.t].name:hint)+'</small>')+(on?icon('Check',18):''),pick(on?ids.filter(i=>i!==t.id):[...ids,t.id]),'pr-person '+(on?'pr-selected':''),busy||!on&&ids.length>=maxCrew(d))
  })
  const net=price-(d.expense||0)-plan.cost-plan.labor-plan.penalty-(d.penalty||0)
  return across(back(),b(adjust?'调整分工':'意向达成 · 等你签字'),tag(money(s.cash),'p-gold'))+
   card(across(title(d),b(p.name+'　'+money(price)))+line(...needed)+
    stats(mark(due+' 秒',adjust?'剩余工期':'合同工期'),mark(plan.seconds==null||plan.missing.length>1?'待配齐':plan.seconds+' 秒','预计用时'),mark(money(plan.labor),'预计人工'),mark(plan.why?'—':money(net),'预计结余'))+
    across(div('p-grow',b('外包 '+money(plan.cost)+'　'+(adjust?'':'预付 '+money(d.deal.advance)))+
    dim(full?'项目组已满，交付后再签约。':plan.why||(plan.late?'预计会延期！每晚 20 秒扣 4%，最高 20%。':'预计可按期交付。结余已扣外包和分摊工资。'))),
    button(adjust?'确认调整':'签约开工 '+(cashNow>=0?'+':'')+money(cashNow),launch,'',full||!!plan.why)),'pr-contract')+
   across(b('选派成员 '+ids.length+' / '+maxCrew(d)),button('推荐阵容',pick(suggested(s,d)),'p-plain'))+
   dim('选中的人将离开快单和自研。一个人只跟一个直客项目。老板可兼任一岗，再缺一岗可外包，费用签约时扣除，换人不退。')+
   div('pr-roster',roster.join(''))
 }
 function sales(){
  const lead=lookup(sub.lead)
  if(lead)return lead.deal?dispatch(lead,false):negotiate(lead)
  const free=slots(s)-store.active.length
  let html=div('pr-hero',line(div('pr-symbol',icon('Briefcase',27)),div('p-grow',b('今天去哪儿找客户？')+dim('每天首次扫街免费。谈好条件再签约，收预付、派人手、盯尾款。')))+
    tag('可接 '+Math.max(0,free)+' 单','p-gold'))
  html+=div('pr-routes',routes.map(([label,desc,,glyph],i)=>{
   const open=routeOpen(s,i),cost=travel(s,i)
   return button(line(icon(glyph,18),label)+'<small>'+desc+'</small><em>'+(open?cost?'拜访 '+money(cost):'免费拜访':i===1?'招 1 人开放':'招 3 人开放')+'</em>',doIt('seek',i),'pr-route r'+i,!open||cost>s.cash)
  }).join(''))
  html+=across(b('洽谈中 · '+store.leads.length),dim('重访会更换同渠道未报价的客户。意向保留 3 天。'))
  if(!store.leads.length)html+=div('pr-empty',icon('MessageCircle',30)+'<strong>先去附近打个招呼吧</strong>'+dim('客户会给出预算和工期。多要点预付，还是争取更高的一口价？'))
  for(const d of store.leads){
   const p=briefs[d.t],r=risk(s,d)
   html+=card(across(title(d),line(tag(d.channel===3?'回头客':routes[d.channel][0]),dim('剩 '+(d.expires-s.elapsed)+' 秒')))+
    across(line(b(p.name),clientTag(d)),b(money(d.deal?.price||d.budget)+' · '+(d.deal?.days||d.duration)+' 秒'))+
    across(line(dim('改需求'),grade(r.scope),dim('延误'),grade(r.delay),dim('拖款'),grade(r.debt)),
    line(button('婉拒',doIt('drop',d.id),'p-plain'),button(d.deal?'分配员工':d.counter?'查看还价':'谈价格',go(2,{lead:d.id})))),'pr-lead')
  }
  return html
 }
function work(){
  const edit=store.active.find(d=>d.id===sub.edit)
  if(edit)return dispatch(edit,true)
  let html=across(b('在手项目 '+store.active.length+' / '+slots(s)),line(tag('招到第 2、5 人各增一组','p-blue'),button('找客户',go(2),'p-plain')))
  const sorted=[...store.active].sort((a,b)=>Number(!!b.issue)-Number(!!a.issue))
  for(const d of sorted){
   const plan=staffing(s,d,d.ids,eff),p=briefs[d.t],pct=Math.floor(d.done/d.total*100)
   const state=d.issue||!d.ids.length?issueName(d):plan.due<0?'已延期':plan.late?'预计延期':'进行中'
   let body=across(title(d),line(b(p.name),tag(state,d.issue||plan.late?'p-red':'')))+
    across(line(...plan.members.map(t=>tag(esc(t.name)+' · '+(t.job===-1&&plan.deputy!=null?'兼'+role(plan.deputy):t.role),'p-blue')),...d.vendors.map(n=>tag('外包 · '+role(n),'p-gold'))),button('调整分工',go(3,{edit:d.id}),'p-plain'))+
    div('pr-progress',div('p-bar','<i style="width:'+pct+'%"></i>')+b(pct+'%'))+
    stats(mark(money(d.price),'合同总额'),mark(money(d.paid),'已收款'),mark(plan.seconds==null?'待补人':plan.seconds+' 秒','预计还需'),mark(Math.abs(plan.due)+' 秒',plan.due<0?'已逾期':'距截止'))
   if(d.issue){
    body+=div('pr-issue',across(b(issueName(d)),tag((d.answerBy-s.elapsed)+' 秒后托管','p-red'))+
     text(d,d.issue==='scope'?p.change:p.block)+div('pr-choices',options(s,d).map(([name,tip,fee],i)=>
     button(b(name)+'<small>'+tip+'</small>',doIt('resolve',d.id,i),'p-plain',fee>s.cash)).join(''))+
     dim('等回复时工期顺延。打开面板会暂停时间。'))
   }else if(!d.ids.length)body+=dim(d.rescue?'合作社正在代做，已扣 16% 合同额。':'请尽快补人。空缺 45 秒后交给合作社，扣 16% 合同额。')
   else if(plan.vacant.length)body+=dim('缺少 '+plan.vacant.map(role).join('、')+'，效率下降。请调整分工。')
   else if(plan.late)body+=dim('超过合同工期，每开始 20 秒扣 4%，最高 20%。准时交付提升团队默契和客户好感。')
   else body+=dim('约定 '+stamp(d.due)+' 前交付。'+(d.notes?.[0]?.text?esc(d.notes[0].text):''))
   html+=card(body+history(d),d.issue?'pr-important':'')
  }
  if(!store.active.length)html+=div('pr-empty',icon('Users',33)+b('还没有在做的直客项目')+dim('签约后可以回来调整分工、回应甲方。平台快单和自研产品单独计时。'))
  return html+card(control('超时托管',policies.map((v,i)=>[i,v]),'policy',store.policy,(_,i)=>doIt('policy',i)())+
   dim(['拒绝临时加需求，遇到阻塞协商延期。','免费做增补，遇到阻塞协商延期。','拒绝增补，遇到阻塞支付 8% 外援费。钱不够时协商延期。'][store.policy]+' 开着游戏或离线超过 45 秒未回复时自动执行。'))
 }
 function payments(){
  let html=stats(mark(money(outstanding(s)),'已交待收'),mark(money(store.collected||0),'累计实收'),mark(store.delivered||0,'已交付'),mark(store.late||0,'延期交付'))
  for(const d of [...store.bills].sort((a,b)=>Number(!!b.overdue)-Number(!!a.overdue))){
   const due=d.billAt-s.elapsed
   const actions=recovery(s,d).map(([name,desc,cost],i)=>button(b(name)+'<small>'+desc+'</small>',doIt('collect',d.id,i),'p-plain',i===0&&d.called||i===2&&cost>s.cash)).join('')
   const copy=d.overdue?text(d,d.called?'会计已经在安排付款了，真的！':'财务去开会了，款下次一定打。')+div('pr-choices',actions):''
   html+=card(across(title(d),tag(d.overdue?'拖欠尾款':'验收通过',d.overdue?'p-red':''))+
    across(b(briefs[d.t].name),b('待收 '+money(d.left)))+
    dim('已收 '+money(d.paid)+' · 扣款 '+money(d.penalty)+' · '+due+' 秒后'+(d.overdue?'自动追回应付余额':'到付款日'))+copy+history(d),d.overdue?'pr-important':'')
  }
  if(!store.bills.length)html+=div('pr-empty',icon('Wallet',31)+b('没有未结清的尾款')+dim('直客项目交付 18 秒后到付款日。客户如果拖款，你可以来这里催款或折价结清。'))
  if(store.archive.length)html+=across(b('已结清 · 最近 24 单'),dim('按成员投入时间分摊工资，不重复扣款。结余未扣房租和获客费。'))
  for(const d of store.archive){
   const stop=[...store.active,...store.bills,...store.leads].some(x=>x.c===d.c)||store.reviews[d.c].called===s.day
   html+=card(across(title(d),tag(d.late?'晚 '+d.late+' 秒':'准时',d.late?'p-red':''))+
    across(b(briefs[d.t].name),dim(d.staff.map(esc).join('、')||'合作社代做'))+
    dim('合同 '+money(d.price)+' · 扣款 '+money(d.penalty)+' · 减免 '+money(d.cut)+' · 实收 '+money(d.paid)+' · 费用 '+money(d.expense)+' · 人工 '+money(Math.round(d.payroll/120)))+
    across(b('结余 '+money(d.paid-d.expense-Math.round(d.payroll/120))),button(stop?'已联系':'回访拿新单',doIt('pursue',d.c,d.channel===3?Math.min(2,briefs[d.t].roles.length-1):d.channel,{tab:2}),'p-plain',stop))+history(d))
  }
  return html
 }
 return tabs+(tab===2?sales():tab===3?work():payments())
}
