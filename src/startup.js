import {LEASES,PROJECTS} from './content.js'
export const portraits=[0,-1,-2,-3,-4,-5]
export const origins=[
 ['技术出身','老板本人产出 +25%','Zap'],
 ['销售出身','合同报价 +8%','TrendingUp'],
 ['人事出身','签约费省 25%','Users']
]
export const home=8,studio=9
export const applicantSlots=s=>s.origin?Math.max(s.peak||0,s.team.length):36
const targets=Array.from({length:36},(_,i)=>Math.max(1,i*2))
export const needed=n=>targets[n]??0
export function nextCap(s){
 if(!s.origin)return 36
 const unlocked=targets.filter(n=>s.stats.jobs>=n).length
 return Math.max(applicantSlots(s),unlocked)
}
export const fee=(s,salary)=>Math.ceil(salary*(s.origin&&s.path===2?1.5:2))
export const placeCost=(s,i)=>s.origin&&i===0?6800:LEASES[i].cost
export const officeList=s=>s.origin?[8,9,0,1,2,3,4,5,6,7]:[0,1,2,3,4,5,6,7]
export function unlock(s,key){
 if(!s.origin)return ''
 const peak=applicantSlots(s)
 if(key==='hire'&&!s.stats.jobs)return '交付第一笔订单后开放招聘'
 if(['rules','staff','promise'].includes(key)&&!s.team.length)return '先招到第一位员工'
 if(key==='office'&&!peak)return '招到第一位员工后就能租办公室'
 if(key==='decor'&&s.theme===home)return '搬出出租屋后就能添置家具'
 if(key==='social'&&s.team.length<2)return '至少两名员工才能产生同事关系'
 if(key==='research'&&peak<2)return '招到第二位员工后可以研发产品'
 if(key==='invest'&&peak<3)return '团队达到三名员工后开放投资'
 return ''
}
export function leaseLock(s,i){
 const p=LEASES[i]
 if(!p||!officeList(s).includes(i))return '场地暂不可用'
 if(p.cap<s.team.length)return '空间不足'
 if(!s.origin)return ''
 if(s.theme!==home&&i===home)return '已退租'
 if(i===studio&&!applicantSlots(s))return '先招一人'
 if(i!==home&&i!==studio&&applicantSlots(s)<3)return '招满三人解锁'
 return ''
}
export function hireLock(s){
 const n=s.team.length
 if(n>=LEASES[s.theme].cap)return s.theme===home?'出租屋只能坐两个人，先租间工作室':'工位满了，先去换场地'
 if(n>=nextCap(s))return '再交付 '+(needed(n)-s.stats.jobs)+' 单就能招聘第 '+(n+1)+' 人'
 return ''
}
export function projectLock(s,i){
 if(i>=16)return s.origin?'':'未开放'
 if(!s.origin)return ''
 if(PROJECTS[i].daily)return unlock(s,'research')
 return applicantSlots(s)<1?'首位员工入职后开放':''
}
export const stageName=s=>!s.origin?'公司经营':!s.team.length?'独自创业':s.theme===home?'两人搭档':s.theme===studio?'小小工作室':s.team.length<9?'创业团队':'成长企业'
export const clean=(v,n)=>Array.from(String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').trim()).slice(0,n).join('')
export const founderRate=s=>s.origin?(s.path===0?150:120):0
export function nextGoal(s){
 const n=s.team.length,places=LEASES[s.theme].cap,jobs=s.stats.jobs
 if(!s.origin)return null
 if(!jobs&&s.current==null)return ['projects','第一笔生意','亲自选一份小单，交付后才能招第一位员工。','挑个订单']
 if(!jobs)return ['patrol','老板，自己上！','你在独自赶第一单。点「亲自赶工」加快进度，也可以等它自动交付。','亲自赶工']
 if(!n)return ['hire','招一号员工','首单已到账。比较候选人的专长和日薪，只能选一位入职。','挑选简历']
 if(n===1&&places===1&&!s.biz?.signed&&s.cash<1800)return ['projects','老板，去跑客户吧','去附近免费拜访，谈妥预付和工期。你也可以继续做快单，攒够 ¥1,800 换工作室。','找客户']
 if(n===1&&places===1)return ['office','给团队找个家','出租屋挤不下第三个人。攒够 ¥1,800 搬去临街工作室，日租 ¥120。','去看房']
 if(n<3&&n>=nextCap(s))return ['projects','为下个工位接单','已交付 '+jobs+' / '+needed(n)+' 单。老客户会续单，也可以换一份合同。','看订单']
 if(n===1)return ['hire','再找一位搭档','第二位员工入职后，解锁同事关系和自研产品。','继续招聘']
 if(n===2)return ['hire','第三把椅子','招满三人，开放投资、创业孵化园和员工小圈子。','继续招聘']
 if(s.theme===studio)return ['office','搬出工作室','带着三位员工入驻创业孵化园，扩展到八个工位。','看场地']
 if(!s.products.length)return ['projects','做自己的产品','有了团队，试试做一款能持续带来订阅收入的产品。','去研发']
 return ['chronicle','公司还活着！','看看你从出租屋走了多远。经营到第 30 天，揭晓与房东的赌约。','创业纪事']
}
