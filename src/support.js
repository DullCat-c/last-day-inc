import {icon,pic} from './art.js'
import {read} from './save.js'
import {view} from './sim.js'
export const esc=s=>String(s).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
export const num=n=>Math.round(n).toLocaleString('en-US')
export const money=n=>(n<0?'−':'')+'¥'+num(Math.abs(n))
const btn=(k,t,alt=false)=>'<button class="'+(alt?'ghost':'')+'" data-go="'+k+'">'+t+'</button>'
const row=(name,txt,end='',art='')=>'<div class="setrow">'+(art?pic(art,40):'')+'<div><b>'+name+'</b><small>'+txt+'</small></div>'+end+'</div>'
export function updateRow(g){
 const u=g.updates,link='https://github.com/DullCat-c/last-day-inc/releases/latest'
 if(!globalThis.chrome?.webview||location.origin!=='https://office.localhost')return row('单文件版 · v1.5.1','网页离线运行。下载新版后，关闭旧页面并在原路径替换文件。','<a class="versionLink" href="'+link+'" target="_blank" rel="noopener noreferrer">下载新版</a>','projects')
 const busy=u?.phase==='checking'||u?.phase==='downloading'
 const ready=u?.phase==='ready'
 const label=ready&&!u.auto?'新版已就绪。自动更新已关闭，仅在选择重启时安装。':u?.label||'正在连接桌面更新服务…'
 const buttons=u?btn('updateAuto','自动更新 · '+(u.auto?'开':'关'),true)+btn('updatePage','发布页',true)+(ready?btn('updateNow','保存并重启'):busy?'<span class="versionLink">请稍候</span>':btn('updateCheck','检查更新')):''
 return row('Windows 版 · v'+esc(u?.version||'1.5.1'),esc(label),buttons,'projects')
}
export function support(g,key,arg,sound){
 if(key==='settings'){
  let html=row('老板手册 · 1.5','打开了解经营规则与快捷操作。',btn('guide','看玩法')+(g.s.team.length>1?btn('chatlog','员工群聊',true):'')+btn('full',document.fullscreenElement?'退出全屏':'全屏',true)+btn('sound',sound?'关闭音效':'开启音效',true),'logo')
  html+='<div id="updateRow">'+updateRow(g)+'</div>'
  html+=row('创业纪事','回顾开业以来的里程碑，或重新打开创业提示。',btn('chronicle','查看故事')+(g.s.origin?btn('intro','创业提示',true):''),'projects')
  for(let i=1;i<=3;i++){
   const record=read(i),v=record&&view(record.s),active=g.slot===i
   html+=row('存档 '+i+'　'+(v?(esc(v.company)||'待登记')+(v.boss?' · '+esc(v.boss):'')+' · 第 '+v.day+' 天':'空位')+(active?'　✓ 当前':''),v?money(v.cash)+'　'+v.team.length+' 名员工　'+new Date(record.stamp).toLocaleString('zh-CN'):'自己取名，带着 ¥1,000 和一张书桌开张。',active?btn('save','立即保存'):btn('switch'+i,v?'继续经营':'新建公司'),active?'cash':'office')
  }
  html+=row('本机自动存档','每隔 8 秒及决策后自动保存。存档跟随浏览器配置和游戏文件路径。暂停后退出将停止离线结算。',btn('restart','重开当前档',true))
  return {title:'设置与存档',html}
 }
 if(key==='restart')return {title:'重开当前存档？',html:row('将覆盖存档 '+g.slot+' 的经营进度','这一步无法撤销，其他存档不受影响。',btn('back','返回',true)+btn('confirmReset','确定重开'))}
 if(key==='guide')return {title:'老板手册',html:[
  ['从一张桌子出发','在「项目」选一份小单。老板能独自干活，点「亲自赶工」立即推进 8 秒。首单赚到钱才会有简历。','projects'],
  ['去找客户','首单完成后，进项目中心跑客户。报价、预付和工期可以一起谈。客户还价后再试一次，谈崩会丢单。','projects'],
  ['安排项目组','对口员工能加快进度，产品经理减少改需求，测试降低延期风险，财务帮助回款。老板可兼任一岗，另可外包一岗。项目组内成员不参加快单和自研。','staff'],
  ['守住尾款','交付 18 秒后到付款日。遇到拖欠，去回款台打电话、折价结清或发律师函。不处理也会在 180 秒后自动追回应付余额。','finance'],
  ['招第一个人','在「招聘」里选人面试，确认签约费和日薪，再开价。签下第一人后可以租工作室、做福利和管理团队。','hire'],
  ['慢慢扩大','前两单各开放一个招聘名额，此后每交付两单再开一个。两名员工解锁人际与自研，三名开放投资与大办公室。空位不会自动填人。','office'],
  ['办公室里可以做什么？','点空地让老板走过去，点员工看档案，点猫和它玩。拖动平移、滚轮缩放，按 F 返回全景。右下角的巡视有 30 秒效率加成，60 秒可用一次。','patrol'],
  ['茶水间的秘密','右上角「人际」能看关系网、秘密群聊和办公室风波。点击头像，选一位同事结对或调解。决策会影响信任、工作表现和下次碰头的内容。小圈子、恋人和吵架的同事会留下各自的记录。','social'],
  ['经营与现金流','首单自己挑，之后默认自动接单。项目可以切换，原有进度保留。自研产品带来每日订阅费，投资到期结算。工资、福利和租金按天扣，财务里能看明细、调自动策略。','projects'],
  ['休息也是生产力','心情或体力过低，员工可能辞职。在员工档案安排休息，或者在制度面板开福利。老板画饼能提效，记得及时兑现。','staff'],
  ['扩张与装修','场地影响工位上限和效率，每 8 人一层。家具购入后立即生效，可点摆放，把它放在当前楼层空地上。再次点家具可调整位置。','office'],
  ['时间与保存','1 倍速下 2 分钟过一天。空格暂停，1、2、5 切倍速，Esc 返回。打开面板时暂时停表，退出或切后台按 1 倍速运行，最多 12 小时。','sun']
 ].map(([t,d,a])=>row(t,d,'',a)).join('')}
 if(key==='report'){
  const {seconds,days,income,net,cost,quit,jobs,pending,lost}=arg
  const duration=(seconds>=3600?Math.floor(seconds/3600)+' 小时 ':'')+Math.floor(seconds/60)%60+' 分 '+seconds%60+' 秒'
  const [love,fights,groups,peace]=arg.people||[0,0,0,0]
  const people=row('茶水间快报','新恋人 '+love+' 对 · 新小圈子 '+groups+' 个 · 争吵 '+fights+' 次 · 和好 '+peace+' 次。',btn('scoop','看小报',true),'social')
  const biz=arg.business
  const summary=biz?row('直客项目 · 交付 '+biz.delivered+' 单','离线实收 '+money(biz.collected)+'，目前待收 '+money(biz.left)+'。',btn('projects','跟进项目'),'projects'):''
  return {title:'老板，您回来了！',html:summary+row('离线经营 '+duration,'公司又撑过了 '+days+' 个工作日，交付了 '+jobs+' 份订单。','','sun')+row('现金变化　'+(net>0?'+':'')+money(net),'收入 '+money(income)+'　支出 '+money(cost),btn('finance','查账'),'finance')+row('待办 '+pending+' 件 · 离职 '+quit+' 人',lost?'有 '+lost+' 项承诺过期了，注意员工心情。':'你不在时发生的趣事，都记在了公司动态里。',btn('logs','看动态',true)+btn('events','去处理'),'mail')+people}
 }
}
