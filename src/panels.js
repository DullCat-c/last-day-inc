import {assigned,briefs,pending,outstanding,unlocked} from './contracts.js'
import {projectScreen,homeTab} from './projects.js'
import {fee,founderRate,hireLock,leaseLock,officeList,placeCost,projectLock,unlock,nextCap,applicantSlots,origins,stageName} from './startup.js'
import {network} from './network.js'
import {persona,relationship,trust,gang,stance} from './temper.js'
import {EVENTS,FUNDS,FURN,JOBS,LEASES,LUX,PERKS,PROJECTS,PROMISES,RULES,SKILLS,TRAITS,labels} from './content.js'
import {facilitySpot} from './routine.js'
import {act,channels,goals,metrics,odds,offer,promoteCost,quote,searchFee,severance,trainingCost,view} from './sim.js'

const titles={social:'茶水间 · 办公室人际',hire:'招聘大厅',staff:'员工花名册',projects:'项目中心',invest:'风险投资',office:'场地与装修',rules:'制度与福利',boss:'老板办公室',finance:'财务与托管',events:'等你拍板',logs:'公司动态',awards:'成就墙'}
const num=n=>Math.round(n).toLocaleString('zh-CN')
const money=n=>(n<0?'−':'')+'¥'+num(Math.abs(n))
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const dom=(cls,html)=>'<div class="p-'+cls+'">'+html+'</div>'
const muted=s=>dom('dim',s)
const strip=(...a)=>dom('row',a.join(''))
const between=(...a)=>dom('between',a.join(''))
const box=(s,c='')=>dom('box '+c,s)
const grid=a=>dom('grid',a.join(''))
const strong=s=>'<strong>'+s+'</strong>'
const h=s=>'<h3>'+s+'</h3>'
const tag=(s,c='')=>'<span class="p-tag '+c+'">'+s+'</span>'
const tidy=n=>+(n.toFixed(2))
const bar=(n,c='')=>'<div class="p-bar '+c+'"><i style="width:'+tidy(Math.max(0,Math.min(100,n)))+'%"></i></div>'
const signed=n=>(n>0?'+':'')+tidy(n)
const net=ledger=>Object.values(ledger).reduce((a,b)=>a+b,0)
function effects(f,daily=false){
 return Object.entries(f).filter(([k,v])=>v).map(([k,v])=>{
  const title=labels[k]
  return tag((daily&&'meck'.includes(k)?'日':'')+title.replace('%','')+' '+(k==='b'?money(v):signed(v))+(title.includes('%')?'%':''),v<0?'p-red':'')
 }).join('')
}
export function panel(s,key,arg,ui){
 const sub=arg&&typeof arg==='object'?arg:{}
 const tab=sub.tab??(key==='projects'&&unlocked(s)?homeTab(s):0)
 const v=view(s),m=metrics(s)
 let html='',title=titles[key],container
 const controls=[],ico=ui.icon
 const button=(text,fn,cls='',disabled=false)=>{
  const id=controls.push(fn)-1
  return '<button type="button" data-p="'+id+'" class="p-btn '+cls+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
 }
 const goto=(k,a)=>()=>ui.open(k,a)
 const tabs=(...names)=>dom('tabs',names.map((n,i)=>button(n,goto(key,{tab:i}),i===tab?'p-active':'p-tab')).join(''))
 function run(op,i,j,next=arg,callback){
  return ()=>{
   const top=container.scrollTop
   const r=act(s,op,i,j)
   ui.toast(r.msg)
   if(!r.ok)return
   if(callback?.())return
   ui.open(key,next)
   if(next===arg)container.scrollTop=top
  }
 }
 const toggle=(enabled,fn)=>button(enabled?ico('Check',15)+'已开启':'开启',fn,enabled?'p-on':'p-plain')
 const note=(name,text,icon='Sparkles',actions='')=>box(between(strip(dom('seal',ico(icon,25)),dom('grow',strong(name)+muted(text))),actions),'p-feature')
 const funds=tag(ico('Wallet',15)+money(s.cash),'p-gold')
 const seats=tag(ico('Users',15)+v.team.length+' / '+v.cap+' 人')
 const mood=(n,c='')=>dom('metric',strong(num(n))+bar(n,c))
 const salary=t=>money(t.salary)+'/天'
 const head=(t,size=46)=>strip(ui.avatar(t.id,size),dom('grow',strong(t.name)+' '+tag(t.role,'p-blue')+muted('技能 '+Math.floor(t.skill)+'　·　'+salary(t))))
 const traits=t=>tag(persona(t).name,'p-blue')+t.traits.map(i=>tag(TRAITS[i].name,'p-gold')).join('')
 const ability=t=>strip('岗位加成',effects(JOBS[t.job].fx,true))+t.traits.map(i=>strip(strong(TRAITS[i].name),effects(TRAITS[i].fx,true))).join('')
 const staffed=()=>note(esc(s.company),strip(seats,funds),'Users',button('扩大场地',goto('office'),'p-plain'))
 const allGoals=goals(s)
 if(key==='social')html=s.team.length?network(s,sub,ui,{button,goto,run}):muted('还没有员工。')
 if(key==='hire'&&s.origin){
  const blocked=hireLock(s),seated=s.team.length>=v.cap
  title=s.team.length?'招一位新同事':'谁会成为一号员工？'
  html=note(esc(s.company),strip(seats,tag('已交付 '+s.stats.jobs+' 单','p-blue'),tag('可雇上限 '+nextCap(s)+' 人')),'Users',funds)
  const candidate=s.pool.find(t=>t.id===sub.candidate)
  if(blocked){
   html+=note(blocked,seated?'先解决空间问题，再约面试。':'订单可以自动接续，交付越多，越能吸引人才。','Clock',button(seated?'去看房':'看订单',goto(seated?'office':'projects')))
  }else if(candidate){
   const t=candidate,p=persona(t),i=s.pool.indexOf(t)
   html+=box(head(t,64)+strip(traits(t))+muted(p.description)+ability(t)+'<div class="p-story">“'+esc(s.boss)+'老板，'+(['我可以帮你接需求。有个问题，猫也算产品用户吗？','我会写程序，希望需求能在下班前定稿。','门口的招牌我能重画吗？我已经想好配色了。','给我一个电话，我能把房东变成客户。','我可以负责运营，第一条推文就写咱们的出租屋。','每个项目我都认真测，包括工资到账没有。'][t.id-1]||p.line)+'”</div>')
   html+=h('你会怎么开价？')+muted('入职后日薪计入每天的固定开支。签约费现在支付。')
   html+=dom('offers',['压价谈谈','按期望签约','高薪邀请'].map((label,j)=>{
     const a=offer(s,t,j),cost=fee(s,a.salary)
     return button(label+'<small>日薪 '+money(a.salary)+'</small><small>签约费 '+money(cost)+'</small><small>成功 '+Math.floor(a.chance)+'%</small>',run('hire',i,j,null,()=>{
      if(!s.team.includes(t))return false
      ui.close();ui.action(t.id,'wave');ui.toast(s.boss+'老板好！我是'+t.name+'，今天正式入职。');return true
     }),j===1?'':'p-plain',cost>s.cash)
   }).join(''))
   html+=button('再看其他简历',goto('hire'),'p-plain')
  }else{
   html+=between(h('待面试 · '+s.pool.length+' 人'),muted('每次只签一位，其他简历会保留。'))
   html+=grid(s.pool.map(t=>box(head(t)+strip(traits(t))+between(muted('签约费 '+money(fee(s,t.salary))),button('面试',goto('hire',{candidate:t.id}))))))
   html+=h('换一批简历')+muted('刷新会替换待面试的候选人。随着团队扩大，逐步开放更多招聘渠道。')+strip(...channels.map((n,i)=>i>applicantSlots(s)?'':button(n+' '+money(searchFee[i]),run('search',i),'p-plain')))
  }
 }
 if(key==='hire'&&!s.origin){
  html=staffed()+h('招募渠道')+grid(channels.map((name,i)=>box(between(strong(name),button((s.channel===i?'刷新 ':'招募 ')+money(searchFee[i]),run('search',i),'p-plain'))+
   muted(['求职面广，薪资适中','技能较低，每天额外成长 0.23','入职即有好友，成功率 +10%','资深即战力，薪资较高'][i]))))
  html+=between(h(channels[s.channel]+' · '+s.pool.length+' 份简历'),muted('换批会替换当前简历，成功签约收 2 天薪资。'))
  html+=grid(s.pool.map((t,i)=>box(head(t)+
   '<details class="p-traits"><summary>'+traits(t)+' 查看加成</summary>'+ability(t)+'</details>'+
   dom('offers',['压价','照给','高薪'].map((name,j)=>{
    const a=offer(s,t,j)
    return button(name+' '+money(a.salary)+'<small>成功 '+Math.floor(a.chance)+'%</small>',run('hire',i,j,arg,()=>{if(s.team.includes(t))ui.action(t.id,'wave')}),j===1?'':'p-plain',s.team.length>=v.cap)
   }).join('')))))
  html+=muted('同岗位团队加成只计一次。压价入职心情 65，照给 82，高薪 100。谈崩会失去本次机会。')
  if(!s.pool.length)html+=note('简历都看完啦','在上方挑个渠道继续招聘。','Users')
  if(s.team.length>=v.cap)html+=muted('工位已满，换个更大的场地再签约。')
 }
 if(key==='staff'){
  const t=s.team.find(t=>t.id===(sub.id||arg))
  if(!t){
   html=note('全员日薪 '+money(m.wages),strip(seats,tag('平均心情 '+v.mood)),'Users',button('去招聘',goto('hire')))
   if(!unlock(s,'social'))html+=between(button('人际关系网',goto('social'),'p-plain'),muted('点击人际查看性格、关系和老板决策的影响。'))
   html+=grid(s.team.map(a=>box(head(a)+(assigned(s,a.id)?tag('在做 · '+briefs[assigned(s,a.id).t].name,'p-blue'):'')+strip(traits(a),a.warnings?tag('离职预警 '+a.warnings+'/3','p-red'):'')+
    between(strip(ico('Heart',16),mood(a.mood),ico('Zap',16),mood(a.energy,'p-sunny')),
     button('档案 '+ico('ChevronRight',15),goto('staff',a.id),'p-plain')))))
   html+=muted('心情低于 22 或体力低于 12 持续三天会离职。可在财务开启自动休整。')
  }else{
   title='员工档案 · '+t.name
   const id=t.id
   const hr=(name,op,animation,disabled)=>button(name,run(op,id,null,id,()=>{ui.action(id,animation)}),'p-plain',disabled)
   html=between(button(ico('ArrowLeft',15)+'花名册',goto('staff'),'p-plain'),funds)
   html+=box(between(head(t,64),button(ico('Eye',16)+'看工位',()=>ui.focus(id)))+
    between(tag('职级 P'+t.rank,'p-gold'),tag('在职 '+(s.day-t.since+1)+' 天'),strip('心情',mood(t.mood)),strip('体力',mood(t.energy,'p-sunny')))+
    ability(t),'p-feature')
   html+=between(strip(tag(persona(t).name,'p-blue'),tag('信任老板 '+Math.round(trust(t))),tag(stance(s,t)[0],'p-gold'),gang(s,id)?tag(gang(s,id).name):''),unlock(s,'social')?'':button('人际关系网',goto('social',{id}),'p-plain'))+muted(persona(t).description)
   const project=assigned(s,t.id)
   if(project)html+=note('在做 · '+briefs[project.t].name,'当前不参与平台快单和产品研发。离职会影响交付。','Briefcase',button('调整分工',goto('projects',{tab:3,edit:project.id})))
   if(t.warnings)html+=tag('离职倒计时，剩 '+(3-t.warnings)+' 天。建议安排休息。','p-red')
   const threshold=50+t.rank*15
   const row=s.attendance?.day===s.day?s.attendance.people[t.id]:null
   html+=strip(tag(ui.status?.(id)||'其他楼层','p-blue'),tag('上班 '+(row?.in||'—')),tag('下班 '+(row?.out||'—')),row?.meal?tag('午餐 '+row.meal):'')
   html+=h('人事安排')+grid([
    box(strong('加薪 12%')+muted('心情 +18，每天一次')+hr(t.lastRaise===s.day?'今天已加薪':'调至 '+money(Math.ceil(t.salary*1.12))+'/天','raise','joy',t.lastRaise===s.day||t.salary>=3000)),
    box(strong('技能培训')+muted('技能 +8，体力 −6，每天一次')+hr(t.trained===s.day?'今天已培训':'培训 '+money(trainingCost(t)),'train','work',t.trained===s.day||t.skill>=150)),
    box(strong('岗位晋升')+muted('需技能 '+threshold+'，心情 +12，日薪 +45')+hr(t.rank>=5?'职级已满':'晋升 '+money(promoteCost(t)),'promote','joy',t.rank>=5||t.skill<threshold)),
    box(strong('带薪休息')+muted('立刻恢复心情 20，体力 22')+hr('休息 ¥600','rest','sleep'))
   ])
   const ties=s.team.filter(a=>a!==t).map(a=>[a,s.contacts[Math.min(id,a.id)+'-'+Math.max(id,a.id)]||0]).sort((a,b)=>b[1]-a[1])
   html+=h('同事关系')+muted('一起聊天、互助提升亲密度，每满 25 点个人效率 +1%，最高 +15%。')
   html+=grid(ties.slice(0,6).map(([b,n])=>box(between(strip(ui.avatar(b.id,30),b.name),tag(relationship(s,id,b.id)[0]+' '+n))+bar(n))))
   html+=box(between(muted('辞退补偿 '+money(severance(t))+'，全员心情 −6，信用 −3。'),
    sub.confirm?strip(button('取消',goto('staff',id),'p-plain'),button('确认辞退',run('fire',id,null,null),'p-danger')):button('辞退',goto('staff',{id,confirm:true}),'p-plain')))
  }
 }
 if(key==='projects'){
  if(unlocked(s))html+=projectScreen(s,sub,ui,{button,goto,run},m.f.q,!unlock(s,'research'))
  if(tab<2){
  const current=s.current,proj=v.project
  html+=proj?note('在做 · '+proj.name,bar(proj.pct)+muted(Math.floor(proj.pct)+'% · '+(proj.rate?'约 '+proj.seconds+' 秒完成':'全部人手已调走，暂停中')+' · '+money(proj.reward)+(PROJECTS[current].daily?'/天':'')),'Briefcase',funds):
   note('暂无在做项目',s.origin&&!s.stats.jobs?'从下方三份订单中选一份开工。':'选一个项目开工，或开启自动接单。','Briefcase',funds)
  if(!s.origin||s.stats.jobs)html+=between(strip(strong('自动接单'),muted('空闲时优先单位产出高的合同')),toggle(s.auto,run('auto')))
  if(!unlocked(s))html+=muted('老板 '+esc(s.boss)+' · '+origins[s.path][0]+'　'+origins[s.path][1]+'。首单接下后自动续单，两名员工入职后开放自研。')
  if(s.biz?.active.length)html+=muted('派去做直客项目的人不参与快单和自研。剩余人手产出 '+m.rate+'。')
  html+=muted('Lv.'+v.level+' · 切换保留进度，匹配岗位效率 +15%。'+(tab?'研发只付一次，上线后每日结算订阅。':'报价加成按实际完成的工作量折算，交付项目可提升公司等级。'))
  html+=grid(PROJECTS.map((p,i)=>{
   if(!!p.daily!==!!tab||projectLock(s,i))return ''
   const q=quote(s,i,m),started=i===current,owned=s.products.includes(i),locked=p.level>v.level
   const label=owned?'已上线':started?'进行中':locked?'Lv.'+p.level+' 解锁':s.works[i]!=null?'继续':p.cost?'研发 '+money(p.cost):'接单'
   return box(between(strong(p.name),tag(p.role,q.matched?'':'p-blue'))+
    (owned?'':muted((q.pct?'完成 '+Math.floor(q.pct)+'%　':'')+(q.rate?'约 '+q.seconds+' 秒':'等人手')+(q.matched?' · 已加速':'')))+
    between(strong(money(q.reward)+(tab?'/天':'')),button(label,run('start',i,null,arg,()=>{if(s.origin){ui.close();return true}}),started||owned?'p-on':'',started||owned||locked)),started?'p-highlight':'')
  }))
 }
 }
 if(key==='invest'){
  html=note('在投 '+s.funds.length+' 笔 · 成功 '+s.stats.wins+' 次','到期自动结算。成功回款含本金，失败仅退 15%，胜率上限 95%。','TrendingUp',funds)
  html+=grid(FUNDS.map((p,i)=>{
   const item=s.funds.find(a=>a.id===i)
   const chance=item?.odds||odds(s,i)
   return box(between(strong(p.name),tag('胜率 '+chance+'%',chance<50?'p-red':''))+bar(chance)+
    muted(p.days+' 天后　成功 '+money(p.cost*p.times)+'　失败 '+money(p.cost*.15))+
    (item?tag('第 '+item.due+' 天到期','p-gold'):button('投资 '+money(p.cost),run('invest',i))))
  }))
 }
 if(key==='office'){
  const target=FURN.findIndex(x=>x.name===arg)
  if(target>=0){
   const p=FURN[target]
   const visit=s.visits?.[p.name]
   html=note(p.name,effects(p.fx,true),'MapPin',strip(button('叫人使用',()=>ui.use(p.name)),button('重新摆放',()=>ui.place(p.name),'p-plain')))
   html+=box(strong('每日首位使用者 · '+facilitySpot(p.name,{}).benefit)+muted(visit?'已用 '+visit.count+' 次，最近一次为第 '+visit.day+' 天 '+visit.time+' · '+esc(visit.employee):'暂时无人使用。摆放后，空闲员工会主动过来。'))
   html+=button('查看全部家具',goto('office',{tab:1}),'p-plain')
  }else{
   html=note(v.place,strip(seats,tag('日租 '+money(m.rent))),'MapPin',funds)
   if(!unlock(s,'decor'))html+=tabs('搬迁','添置家具','已拥有 '+s.furn.length)
   else html+=muted('出租屋只有一个员工工位，房东不让改造。搬到工作室后就可以添置家具了。')
   if(!tab){
    html+=muted('搬迁费一次付清，家具全部带走。搬回旧址也会收取搬迁费。')
    html+=grid(officeList(s).filter(i=>!s.origin||applicantSlots(s)>=3||i===8||i===9||i===0).map(i=>{const p=LEASES[i],lock=leaseLock(s,i);return box(between(strong(p.name),tag(p.cap+' 个员工工位','p-blue'))+
     muted('日租 '+money(p.rent)+'　效率 +'+p.bonus+'%')+
     button(i===s.theme?'当前场地':lock||'搬入 '+money(placeCost(s,i)),run('lease',i,null,arg,()=>{if(s.origin){ui.close();return true}}),i===s.theme?'p-on':'',i===s.theme||!!lock))}))
   }else{
    html+=muted('购买即有公司加成，收纳后保留。摆放后员工会主动使用，每件每天首位使用者额外获益。绿色圆圈要留空，按 R 转向。')
    const items=FURN.map((p,i)=>{
     const own=s.furn.includes(i)
     if(own!==(tab===2))return ''
     return box(between(strong(p.name),own?strip(button('使用详情',goto('office',p.name)),button('摆放',()=>ui.place(p.name),'p-plain')):button(money(p.cost),run('buy',i,null,arg,()=>{ui.place(p.name);return true})))+strip(effects(p.fx,true))+muted('首次使用 · '+facilitySpot(p.name,{}).benefit))
    })
    html+=items.some(Boolean)?grid(items):note('这里还空着','切换标签看看其他家具。','Coffee')
   }
  }
 }
 if(key==='rules'){
  const ids=tab?s.perks:s.rules
  html=note('全员心情 '+v.mood+'　·　信用 '+v.credit,strip(effects({q:m.f.q,e:m.f.e,m:m.f.m,c:m.f.c},true)),'Shield',tag('福利 '+money(m.perks)+'/天','p-gold'))
  html+=tabs('规章制度 · '+s.rules.length,'员工福利 · '+s.perks.length)
  html+=muted('每日效果和订阅加成按实际启用时长折算，关闭或替换后仍结算已生效部分。'+(tab?'福利按实际人数计费，今日已累计 '+money((s.usage?.cost||0)/120)+'，下班扣款。':'996 与准点下班、周五早退互斥，弹性工时与截屏互斥，绩效公开与薪资保密互斥。'))
  html+=grid((tab?PERKS:RULES).map((p,i)=>box(between(strong(p.name),toggle(ids.includes(i),run(tab?'perk':'rule',i)))+
   strip(tab?tag('¥'+p.cost+'/人','p-gold'):'',effects(p.fx,true)),ids.includes(i)?'p-highlight':'')))
 }

 if(key==='boss'){
  if(s.boss)html=note(esc(s.boss)+' · '+esc(s.company),strip(tag(stageName(s)),tag(s.origin?origins[s.path][0]:'创始人','p-blue'),tag('信用 '+v.credit)),'Briefcase',button('修改名片',goto('identity')))+muted(s.origin?origins[s.path][1]+'。老板本人无需领取工资。':'')
  else html=box(between(strip('<input class="p-name" aria-label="公司名称" maxlength="12" value="'+esc(s.company)+'">',button('改名',()=>run('rename',container.querySelector('.p-name').value)(),'p-plain')),funds)+
   strip(tag('信用 '+v.credit),tag('Lv.'+v.level,'p-blue'),tag('已兑现 '+s.stats.kept),tag('已失信 '+s.stats.broken,'p-red')),'p-feature')
  if(s.origin&&!s.team.length)html+=note('亲力亲为','你一个人就能完成订单。首单到账后招到第一位员工，解锁团队管理。','Zap',button('去接单',goto('projects')))+button('创业纪事',goto('chronicle'),'p-plain')
  else {
  html+=tabs('画饼','能力进修','老板私藏','承诺簿')
  if(!tab){
   const a=s.pledge
   if(s.brokenUntil>s.day)html+=tag('失信余波，效率 −15% 至第 '+(s.brokenUntil-1)+' 天结束','p-red')
   if(a){
    const p=PROMISES[a.id]
    html+=note(p.name,'最晚第 '+a.due+' 天下班前兑现。当前效率 +'+a.bonus+'%，违约心情与信用各降 '+p.loss+'。','Clock',button('兑现 '+money(a.cost),run('fulfill')))
   }else{
    html+=muted('每天最多一次，按许诺时人数锁定费用。信用越高，兑现前效率加成越大。违约会同时扣心情和信用，效率降低 15% 持续 3 天。')
    html+=grid(PROMISES.map((p,i)=>box(between(strong(p.name),tag(p.days+' 天内','p-blue'))+
     muted('预算 '+money(p.cost*s.team.length)+' · 兑现心情 +'+p.mood+' · 违约各 −'+p.loss)+
     between(tag('效率 +'+Math.max(1,Math.round(p.mood*s.credit/50))+'%'),button('画饼',run('promise',i),'',s.lastPledge===s.day)))))
    if(s.lastPledge===s.day)html+=tag('今天说够了，明日再来。','p-gold')
   }
  }else if(tab===3){
   html+=s.memory.length?s.memory.map(x=>box(x)).join(''):muted('还没有记录。员工会记住最近 20 次兑现与失信。')
  }else{
   const list=tab===1?SKILLS:LUX,owned=tab===1?s.skills:s.lux
   html+=muted('由公司账户一次性支出，永久生效。')
   html+=grid(list.map((p,i)=>box(between(strong(p.name),button(owned.includes(i)?'已拥有':money(p.cost),run(tab===1?'skill':'lux',i),owned.includes(i)?'p-on':'',owned.includes(i)))+
    strip(effects(p.fx,true)))))
  }
 }
 }
 if(key==='finance'){
  html=note('可用现金 '+money(s.cash),'日固定开支 '+money(m.out)+'，已上线产品每天收入 '+money(m.passive)+'。','Wallet',tag('今日 '+money(net(s.today)),net(s.today)<0?'p-red':''))
  if(s.biz?.signed)html+=note('直客应收尾款 '+money(outstanding(s)),'累计实收 '+money(s.biz.collected)+'（含预付），到账后才计入收入。','HandCoins',button('去回款台',goto('projects',{tab:4})))
  html+=tabs('收支概览','自动托管','每日账本')
  if(tab===1&&s.origin&&!s.stats.jobs)html+=muted('第一单需要自己挑选。完成第一单后，你可以在这里调整自动接单。')
  function ledger(list){
   const entries=Object.entries(list).filter(([k,n])=>n)
   return entries.length?entries.map(([k,n])=>between(k,tag(money(n),n<0?'p-red':''))).join(''):muted('暂无收支')
  }
  if(!tab){
   const p=s.current==null?null:PROJECTS[s.current]
   const estimate=p&&!p.daily?Math.round(v.project.reward*120/Math.ceil(p.work*120/v.project.rate)):0
   html+=grid([box(h('每日固定项')+ledger({工资:-m.wages,房租:-m.rent,福利:-m.perks,订阅:m.passive})+
    between(strong('固定净额'),strong(money(m.passive-m.out)))),box(h('今日流水')+ledger(s.today))])
   html+=note('参考日净收益 '+money(m.passive+estimate-m.out),'假设按当前速度重复当前合同，折算每天回款 '+money(estimate)+'。不含临时加减项。','Coins')
   html+=muted('下班后结算固定项。余额不足时园区紧急外包仅补齐缺口，停发福利，开启自动接单，全员心情 −4、信用 −3。')
  }
  if(tab===1){
   if(!s.origin||s.stats.jobs)html+=note('自动接单','项目完成后，自动选择预计单位时间回款最高的已解锁合同。','Briefcase',toggle(s.auto,run('auto')))
   if(!s.origin||s.team.length)html+=note('自动休整','每日结算时，心情低于 42 或体力低于 36，自动支付每人 ¥600，心情 +20、体力 +22。','Heart',toggle(s.autoRest,run('autoRest')))
   html+=muted('120 秒为一个工作日，离线最多结算 12 小时。承诺照常到期，需在离开前手动兑现。')
  }
  if(tab===2){
   html+=s.history.length?s.history.map(row=>'<details class="p-box"><summary>第 '+row.day+' 天　净额 '+money(row.net)+'　结余 '+money(row.close)+'</summary>'+ledger(row.ledger)+'</details>').join(''):muted('每天下班后记账，保留最近 30 天。')
  }
 }
 if(key==='events'){
  if(pending(s))html+=note('项目待办 · '+pending(s)+' 件','客户在等回复，或有逾期款项需跟进。','Briefcase',button('去项目中心',goto('projects')))
  if(s.soc?.cases.length)html+=note('办公室风波 · '+s.soc.cases.length+' 件','当事人正在等你的回复。','Users',button('去处理',goto('social',{tab:3})))
  if(s.pledge)html+=note('待兑现 · '+PROMISES[s.pledge.id].name,'最晚第 '+s.pledge.due+' 天。','Clock',button('去兑现',goto('boss')))
  html+=between(strong('待办 '+s.events.length+' 件'),funds)
  html+=s.events.map(i=>{
   const e=EVENTS[i]
   return box(strip(dom('seal',ico(i<2?'Cat':e.follow?'Sparkles':'Mail',28)),h(e.name),e.follow?tag('续篇','p-gold'):'')+
    dom('story',e.text)+grid(e.options.map((o,j)=>button(strong(o.name)+strip(effects(o.fx),i===0?tag(j?'七天后再申请':'日心情 +0.8'):'',e.chain&&!j?tag('有后续','p-gold'):''),run('decide',i,j),'p-choice '+(j?'p-plain':'')))),'p-letter')
  }).join('')
  if(!pending(s)&&!s.events.length&&!s.soc?.cases.length)html+=note('今日份已读完','明天会收到新消息。'+(s.arcs.length?'还有 '+s.arcs.length+' 个故事正在继续。':''),'Check')
 }
 if(key==='logs'){
  html=note('营业第 '+s.day+' 天','已交付 '+s.stats.jobs+' 单合同 · 已拍板 '+s.stats.decisions+' 个决定。','Clock',button('去待办',goto('events')))
  html+=tabs('经营动态','没拉老板的群 · '+(s.chats?.length||0))
  if(tab){
    html+=muted('同事们在群里聊过的事，也许能解释今天的工作效率。最新消息在上方。')
    html+=(s.chats||[]).map(c=>dom('chatlog',muted(esc(c.when))+c.lines.map(m=>dom('chat',ui.avatar(m.id,38)+'<div><small>'+esc(m.name)+'</small><p>'+esc(m.text)+'</p></div>')).join(''))).join('')
  }else html+=s.logs.map(l=>dom('entry',tag('第 '+l.day+' 天 '+l.time,'p-blue')+dom('grow',esc(l.text)))).join('')
 }
 if(key==='awards'){
  const n=allGoals.filter(g=>g.day).length
  html=note('已解锁 '+n+' / '+allGoals.length,bar(n/allGoals.length*100,'p-sunny'),'Trophy')+
   tabs('全部','未解锁','已解锁')
  html+=grid(allGoals.filter(g=>!tab||(tab===2?g.day:!g.day)).map(g=>box(strip(dom('seal',ico(g.day?'Trophy':'Target',21)),dom('grow',strong(g.name)+muted(g.goal)),
   g.day?tag('第 '+g.day+' 天'):tag(Math.min(99,Math.floor(g.value/g.n*100))+'%','p-blue'))+(g.day?'':bar(g.value/g.n*100)),g.day?'p-feature':'')))
  if(tab===2&&!n)html+=muted('先完成一个决定试试。')
 }
 return {title,html:dom('scope',html),bind(root){
  container=root
  for(const el of root.querySelectorAll('[data-p]'))el.addEventListener('click',controls[Number(el.dataset.p)])
 }}
}
