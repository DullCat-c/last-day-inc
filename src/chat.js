import {PERKS,RULES,PROMISES,LUX} from './content.js'
function record(s,a,b,first,answer){
 if(s.team.length<2)return
 const one=s.team.find(e=>e.id===a)||s.team[(s.elapsed+s.day)%s.team.length]
 const two=s.team.find(e=>e.id===b&&e!==one)||s.team.find(e=>e!==one)
 const h=9+Math.floor(s.elapsed%120/12),m=s.elapsed%12*5
 const p=(e,text)=>({name:e.name,id:e.id,text})
 s.chats??=[]
 s.chats.unshift({when:'第 '+s.day+' 天　'+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'),lines:[p(one,first),p(two,answer)]})
 s.chats.length=Math.min(35,s.chats.length)
}
export function chat(s,a,b,line,answer){
 if(s.chats?.[0].lines[0].text!==line)record(s,a,b,line,answer)
}
export function news(s,seen,x){
 if(s.team.length<2)return
 if(!s.chats?.length)record(s,5,2,(s.boss||'')+'老板说，今天一定能准点下班。','我信，他已经在收拾包了。')
 if(!seen)return
 const say=(a,b)=>record(s,null,null,a,b)
 const perk=x.perks.find(i=>!seen.perks.includes(i)),rule=x.rules.find(i=>!seen.rules.includes(i))
 if(x.hires>seen.hires)record(s,s.team.at(-1).id,null,'大家好！请问每天几点下班？','好问题。你先把'+(s.boss||'')+'老板屏蔽。')
 else if(x.fired>seen.fired)say('人事又发纸箱了。','我决定把私人物品装进一个袋子里。')
 else if(x.raises>seen.raises)say('听说今天有人加工资了。','能传授一下怎么走进老板办公室吗？')
 else if(x.lux>seen.lux)say('老板新买了「'+LUX[s.lux.at(-1)].name+'」！','咱再努努力，明年他还能换。')
 else if(rule!=null){
  if(rule===0)say('996 的通知收到了吗？','收到，正在搜离公司最近的床。')
  else if(rule===1)say('每小时自动截一次屏。','那我把桌面壁纸换成工作表格。')
  else say('新规定「'+RULES[rule].name+'」。','我去问问这算不算需求变更。')
 }else if(perk!=null)say('真的有「'+PERKS[perk].name+'」了！','谁去看看老板是不是被盗号了？')
 else if(x.kept>seen.kept)say('上次说的福利真给了。','我撤回刚才的表情包。')
 else if(x.broken>seen.broken)say('上次老板承诺的事，今天又没影了。','我已经把截图做成桌面了。')
 else if(!seen.promise&&x.promise)say('老板原话「'+PROMISES[x.promise.id].name+'」。','存好了，到时候就拿这张截图。')
 else if(!seen.adopted&&x.adopted)say('橘总拿到正式工牌了！','它的零食能报销，我的不能。')
 else if(x.patrol>seen.patrol)say('警报！老板巡视！','收到，游戏已切成项目看板。')
 else if(x.products>seen.products)say('刚上线就有人付费了！','先确认一下是不是测试账号。')
}
