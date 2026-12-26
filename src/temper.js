// 对社交、冲突、管理压力的反应按 0–4 分级。新同事的性格随简历固定。
const types=[
 ['热心肠','谁落了单都想拉一把，吵架时常常第一个劝和。',4,1,2,'help','你先歇着，我来。','大家先别急，我去问问。','老板今天挺有人情味。'],
 ['慢热派','不爱凑热闹，会默默给熟人留座。很讨厌被盯着。',0,1,4,'read','我在群里回就好。','想找个没人看的角落。','那我就多留一杯。'],
 ['浪漫派','记得同事的口味，容易心动，也很怕冷战。',2,1,3,'coffee','今天的晚霞，给谁看呢？','约好的电影又泡汤了。','下班还能赶上电影！'],
 ['好胜派','有业绩就想站到台前，对排名和别人晋升很敏感。',4,4,1,'work','这单让我来！','行，那就比比谁先交。','下一次我还要拿第一。'],
 ['八卦通','热衷组局，消息比人事传得快，爱在小群里吐槽。',4,2,3,'phone','我有个瓜，保熟。','小群里说，别截图！','快看，公司真发了！'],
 ['直脾气','不怕当面指出问题，受不了偏心，吵完也愿意说开。',2,4,4,'angry','先把话说清楚。','这我可得说两句。','这回我服气。'],
 ['佛系派','午休比排名重要，压力大时会带着同伴偷闲。',1,0,2,'sleep','睡一觉再说。','醒来能下班吗？','这才叫生活。'],
 ['行动派','喜欢动手解决问题，愿意和新人一起攻关。',3,2,1,'stretch','我先跑个小样。','先干完再找老板聊。','来，试试新办法。']
].map(([name,description,out,fire,sense,idle,line,bad,good],i)=>({name,description,out,fire,sense,idle,line,bad,good,i}))
export function persona(t){
 const tr=t.traits||[0,0]
 return types[t.id<=6?t.id-1:(t.id+tr[0]*3+tr[1]*5)%types.length]
}
export const pairKey=(a,b)=>a<b?a+'-'+b:b+'-'+a
export const cap=x=>Math.max(0,Math.min(100,x))
export const trust=t=>t.trust??62
export function house(s){
 if(!s.soc){
  s.soc={salt:s.seed>>>0,links:{},groups:[],recent:[],cases:[],plots:{},requests:[],counter:0,handled:0,groupsMade:0,dates:0,fights:0,settled:0}
 }
 return s.soc
}
export const link=(s,a,b)=>s.soc?.links[pairKey(a,b)]||{heat:0,spark:0}
export const affinity=(s,a,b)=>s.contacts[pairKey(a,b)]||0
export const gang=(s,a)=>s.soc?.groups.find(g=>g.ids.includes(a))
export function relationship(s,a,b){
 const p=link(s,a,b),n=affinity(s,a,b)
 if(p.love&&p.heat>=25)return ['情侣冷战','red']
 if(p.love)return ['恋人','pink']
 if(p.until>s.day)return ['前任',p.heat>=20?'red':'gray']
 if(p.heat>=45)return ['死对头','red']
 if(p.heat>=20)return ['闹别扭','red']
 if(p.spark)return [p.spark>=2?'互有好感':'心动','pink']
 if(gang(s,a)?.ids.includes(b))return ['自己人','violet']
 return n>=75?['挚友','green']:n>=25?['搭档','green']:['同事','gray']
}
export function pressure(s){
 const value=s.rules.reduce((v,id)=>v+([0,1,5].includes(id)?4:[2,3,6,9,15,17,25].includes(id)?1:[7,10,11,27].includes(id)?-2:0),0)
 return Math.min(12,Math.max(-5,value+((s.brokenUntil||0)>s.day?5:0)-Math.min(5,s.perks.length)))
}
export function stance(s,t){
 const p=persona(t)
 const load=pressure(s)
 if(t.restUntil>s.elapsed)return ['带薪休整',0]
 if((t.trained===s.day||s.rules.includes(0)||s.rules.includes(17))&&p.i===3&&t.energy>25)return ['争着表现',6]
 if(t.mood<30||trust(t)<33||load*p.sense>=15)return [p.fire>=3?'憋着火':'消极怠工',-8]
 if(t.energy<35)return ['无心工作',-4]
 if(trust(t)>=75||t.lastRaise===s.day)return [p.out>=3?'主动帮忙':'埋头冲刺',5]
 if(load>=3&&p.sense>=2)return [p.out>=3?'想找人吐槽':'想躲清静',-3]
 if((s.perks.length||load<0)&&p.out>=2)return ['乐于协作',3]
 return ['状态平稳',0]
}
// Derived day rolls never consume the economic simulation's random stream.
export function roll(s,k){
 let v=((s.soc?.salt??s.seed)^Math.imul(s.day,0x6c8e9cf5)^Math.imul(k,0x9e3779b1))>>>0
 v=Math.imul(v^(v>>>16),0x7feb352d)
 v=Math.imul(v^(v>>>15),0x846ca68b)
 return ((v^(v>>>16))>>>0)/4294967296
}
export function rhythm(s){
 const r=(k,n)=>Math.floor(roll(s,k)*n)
 const meet=12+r(1,6),lunch=37+r(2,8),after=lunch+13+r(3,3)
 const early=s.day%7===5&&s.rules.includes(11)
 const exit=early?89:s.rules.includes(0)?102:s.rules.includes(10)?97:98+r(4,4)
 const first=lunch-12-r(5,2)
 const noon=after+r(6,3),last=Math.min(exit-12,76+r(7,9))
 const skip=s.rules.includes(8)&&s.day%7===3||s.day>1&&roll(s,8)<.17
 const slots=[first]
 if(last-noon>=12&&(s.day===1||roll(s,9)<.83))slots.push(noon)
 slots.push(last)
 return {meet,lunch,after,exit,first,noon,last,slots,skip}
}
