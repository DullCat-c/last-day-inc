import {portraits,origins,clean,nextGoal} from './startup.js'
import {pic,icon,avatar} from './art.js'
import {phasesFor,phase} from './routine.js'
import {esc} from './support.js'

const cat=`<svg class="catbox" viewBox="0 0 310 287" xmlns="http://www.w3.org/2000/svg">
<ellipse cx="151" cy="262" rx="128" ry="16" fill="#57a798" opacity=".5"/>
<g stroke="#293c55" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path d="M248 231Q293 233 282 188Q273 166 289 160Q308 163 303 213Q300 253 253 255" fill="#ffa244"/>
<path d="M295 190l-12 3M296 210l-12 2" stroke="#db6a2c" stroke-width="8"/>
<path d="M63 127L33 70l158-18 43 70" fill="#cf8954"/>
<path d="M41 161L24 81l58-9 28 76" fill="#fffaf0"/><path d="M41 96l30-5M44 109l35-6" stroke="#8da5bc"/>
<path d="M45 137l159-17 59 22-6 102-164 21-47-29Z" fill="#c98544"/>
<path d="M81 153C57 98 86 63 93 62L104 18Q109 9 145 40Q163 34 184 41Q222 2 226 25L231 77C258 109 228 159 207 170" fill="#ffad4e"/>
<path d="M103 54l6-22 19 16M199 50l17-20 2 30" fill="#fa8052" stroke="none"/>
<path d="M97 136c8-32 41-17 59-41 26 26 52 6 61 40v28H98" fill="#fff4d6" stroke="none"/>
<g fill="#263850"><ellipse cx="123" cy="90" rx="4" ry="7"/><ellipse cx="189" cy="90" rx="4" ry="7"/></g>
<path d="M150 99l6 4 6-4zm6 4q-5 14-16 5m16-5q5 14 16 5" fill="none" stroke-width="4"/>
<path d="M106 103h7m86 0h7" stroke="#f47d54" stroke-width="7"/>
<path d="M141 47l2 12m15-15v18m16-15-2 12" stroke="#dc6e31" stroke-width="7"/>
<path d="M99 157l164-15-6 104-164 19Z" fill="#ffbf68"/>
<path d="M45 137L6 161l58 21 35-25 164-15 25 41-162 15-27-41z" fill="#ffdb8c"/>
<path d="M96 138q-11 0-10 15 1 21 22 12 18 10 23-8 2-21-17-20m84-8q-17 0-15 19c1 14 12 17 21 9 19 8 27-10 16-25" fill="#fff4dc"/>
<g transform="rotate(-7 173 221)"><rect x="121" y="207" width="103" height="38" rx="5" fill="#fff5d4" stroke-width="3"/><text x="172" y="234" text-anchor="middle" font-size="22" font-weight="900" stroke="none" fill="#425671">易 碎 品</text></g>
<g class="keyring" fill="#ffdc49" transform="rotate(-12 76 186)"><path d="M42 204l-7 40 11 2 1-9 11 2 3-10-11-2 5-21z"/><circle cx="51" cy="194" r="17"/><circle cx="51" cy="194" r="5" fill="#fff9c7" stroke-width="3"/></g>
<path d="M56 16l6 16 15 6-15 5-6 16-5-16-16-5 16-6zm210 48 5 12 11 5-11 4-5 12-4-12-11-4 11-5z" fill="#ffec72" stroke-width="3"/>
</g></svg>`
export function registration(s,mode,ui,empty,slots){
 const founding=mode==='found',old=mode==='welcome'
 const boss=s.boss||'',company=s.company||''
 let look=s.look||0,path=s.path||0
 const html=`<div class="register">
  <section class="foundArt"><h1>${pic('logo',47)}<span>这公司迟早<span>要完</span></span></h1>
  <div class="briefStory">${founding?'前公司倒闭那天，你搬回了最后一箱杂物。房东听说你要创业，笑着说，“这公司迟早要完。”':'你的老公司和所有员工都还在。给自己补一张名片，继续经营这家公司。'}</div>
  ${cat}
  <div class="badgePreview"><span id="facePreview">${avatar(look,58)}</span><div><small>创始人　/　001</small><strong id="bossPreview">${esc(boss)||'老板姓名'}</strong><span id="coPreview">${esc(company)||'公司名称'}</span></div></div>
  </section>
  <form class="regBody" id="identityForm" autocomplete="off">
  <div class="regTop"><span>${founding?'开业登记　/　第一天':old?'原有存档　/　第 '+s.day+' 天':'创始人档案'}</span>${mode==='identity'?'<button type="button" data-go="back" aria-label="返回">'+icon('X')+'</button>':''}</div>
  <h2>${founding?'今天，你当老板。':old?'欢迎回来，老板。':'修改名片'}</h2>
  <p>${founding?'一张书桌，¥1,000 启动资金。第一单，自己来。':esc(s.company)+' · '+s.team.length+' 名员工 · 余额 ¥'+s.cash.toLocaleString('zh-CN')}</p>
  <label for="bossInput">老板姓名 <small>最多 8 字</small></label>
  <div class="field">${icon('Users',19)}<input id="bossInput" placeholder="你希望大家怎么称呼你？" maxlength="8" value="${esc(boss)}"><button type="button" data-roll="boss">换一个</button></div>
  <label for="companyInput">公司名称 <small>最多 12 字</small></label>
  <div class="field">${icon('Building2',19)}<input id="companyInput" placeholder="给你的第一块招牌起个名" maxlength="12" value="${esc(company)}"><button type="button" data-roll="company">换一个</button></div>
  <label>老板形象</label><div class="faces">${portraits.map((id,i)=>'<button aria-label="形象 '+(i+1)+'" type="button" data-look="'+id+'" aria-pressed="'+(look===id)+'">'+avatar(id,44)+'</button>').join('')}</div>
  ${founding?'<label>创业前的老本行 <small>选定后长期生效</small></label><div class="roles">'+origins.map(([name,hint,ic],i)=>'<button type="button" data-path="'+i+'" aria-pressed="'+(i===path)+'">'+icon(ic,17)+name+'<small>'+hint+'</small></button>').join('')+'</div>':''}
  <div class="warnName" role="status"></div>
  <button class="signButton" type="submit" id="signUp">${founding?'挂牌开业':old?'继续经营':'保存名片'} ${icon('ChevronRight',18)}</button>
  ${old&&empty?'<button class="altSlot" type="button" data-go="switch'+empty+'">从零创业 · 使用空存档 '+empty+'，保留原公司</button>':''}
  ${founding&&slots.length?'<div class="resumeCo">'+slots.map(([n,c])=>'<button type="button" data-go="switch'+n+'">返回 · '+esc(c)+'</button>').join('')+'</div>':''}
  </form></div>`
 return {title:'创始人登记',html,bind(root){
  const form=root.querySelector('#identityForm'),a=form.querySelector('#bossInput'),b=form.querySelector('#companyInput')
  const refresh=()=>{
   root.querySelector('#bossPreview').textContent=clean(a.value,8)||'老板姓名'
   root.querySelector('#coPreview').textContent=clean(b.value,12)||'公司名称'
   root.querySelector('#facePreview').innerHTML=avatar(look,58)
   form.querySelector('.warnName').textContent=''
  }
  const pick=(arr,value)=>{const list=arr.filter(x=>x!==value);return list[Math.floor(Math.random()*list.length)]}
  a.oninput=b.oninput=refresh
  for(const el of form.querySelectorAll('[data-roll]'))el.onclick=()=>{
   if(el.dataset.roll==='boss')a.value=pick(['余大有','田甜','沈有才','陆小雨','包盈利','许不慌','顾一帆','纪知秋'],a.value)
   else b.value=pick(['周五互联','下班万岁','大有钱途','准点科技','一口气工作室','月底就富','早睡创意','甲方说得对'],b.value)
   refresh()
  }
  for(const key of ['look','path'])for(const el of form.querySelectorAll('[data-'+key+']'))el.onclick=()=>{
   if(key==='look')look=+el.dataset[key];else path=+el.dataset[key]
   form.querySelectorAll('[data-'+key+']').forEach(e=>e.setAttribute('aria-pressed',String(e===el)))
   refresh()
  }
  form.onsubmit=e=>{
   e.preventDefault()
   const err=ui.register(founding,{boss:a.value,company:b.value,look,path})
   if(err){form.querySelector('.warnName').textContent=err;(!a.value.trim()?a:b).focus()}
  }
 }}
}
export function guideCard(s){
 const [target,title,detail,cta]=nextGoal(s)
 return '<div class="tourTop">'+avatar(s.look,33)+'<span>'+esc(s.boss)+'的创业手记</span><button data-go="endTour" title="收起提示" aria-label="收起提示">'+icon('X',16)+'</button></div><strong>'+title+'</strong><p>'+detail+'</p><div class="tourActions"><button data-go="chronicle">里程碑</button><button class="startTour" data-go="tourAction">'+cta+icon('ChevronRight',14)+'</button></div>'
}
export function schedule(s,ui,floor){
 const list=s.team.slice(floor*8,floor*8+8),current=phase(s.elapsed,s)
 const records=s.attendance?.day===s.day?s.attendance.people:{}
 if(!list.length)return {title:'老板日程',html:'<div class="p-box">'+avatar(s.look,48)+' '+esc(s.boss)+' · 创始人<p>第一笔生意由你自己签。没有员工就没有工资，每天也不用打卡。</p><button class="p-btn" data-go="projects">查看订单</button></div>'}
 const rows=list.map(t=>{
  const r=records[t.id]||{}
  return `<div class="clockRow"><span>${avatar(t.id,33)} ${esc(t.name)}</span><b>${esc(ui.status(t.id)||'工作中')}</b><span>${r.in||'—'}</span><span>${r.out||'—'}</span></div>`
 }).join('')
 const stages=phasesFor(s).map(p=>`<div class="stepDay ${current.start===p.start?'now':''}"><span>${p.time}</span><b>${p.name}</b></div>`).join('')
 return {title:'第 '+s.day+' 天 · '+(floor+1)+' 楼日程',html:`<div class="dayStrip">${stages}</div>
 <div class="todayTip">${icon('Clock')} ${current.description}</div>
 <div class="clockList"><div class="clockRow"><span>同事</span><span>当前活动</span><span>签到</span><span>签退</span></div>${rows}</div>
 <p class="p-dim">这里记录本层今天实际看到的刷卡。离线或正在其他楼层时不补打卡，工资照常结算。</p>
 <div class="tourActions"><button class="storyLink" data-go="chronicle">${icon('BookOpen')} 创业纪事</button><button class="startTour" data-go="close">回办公室</button></div>`}
}
export function chronicle(s){
 const team=s.peak||s.team.length,win=s.day>=30&&s.products.length>0
 const name=esc(s.boss)||'老板'
 const milestones=[
  [true,'序章 · 钥匙在我手里',s.origin?'被裁那天，'+name+'把纸箱放进出租屋。房东指着门口的招牌笑了，“这公司迟早要完。” 你和他打赌，撑到第 30 天，还要做出自己的产品。':'你和老同事们曾跟房东打赌，撑到第三十天，做出自己的产品。',''],
  [s.stats.jobs>0,'01 · 第一笔回款',s.firstJob?'「'+esc(s.firstJob)+'」终于交付了。你盯着到账短信，打开了招聘网站。':'有人愿意为我们的工作付钱。','交付第一笔合同'],
  [team>=1,'02 · 第二把椅子',s.firstHire?'“'+name+'老板，我坐哪儿？” '+esc(s.firstHire)+'站在门口。你把纸箱挪开，拼好了第二张桌子。':'从这天开始，有人和你一起加班了。','亲自招到第一位员工'],
  [s.theme!==8,'03 · 第一次搬家','新办公室还没通网，大家已经在讨论在哪里吃午饭了。','搬出出租屋'],
  [team>=2,'04 · 他们有自己的群了','第一条消息是“老板在群里吗？” 你决定假装没看见。','招到第二位员工'],
  [team>=3,'05 · 第一次站队','今天的第一场争论是下午茶点咖啡还是奶茶。三个人居然分成了三个派别。','组建三人团队'],
  [s.products.length>0,'06 · 有人愿意续费','第一笔订阅到账，你在旧纸箱上写了两个字，留念。','上线一款自研产品'],
  [win,'终章 · 一块新牌匾','房东拎着一块木板上了楼。正面写着“这公司迟早要完”，背面偷偷添了一行小字，“今天也没完。”','经营至第 30 天，且上线至少一款自研产品']
 ]
 return {title:'创业纪事 · '+milestones.filter(x=>x[0]).length+' / '+milestones.length,html:'<div class="bookTitle">'+avatar(s.look||0,52)+'<div><b>'+esc(s.company)+' · '+name+'</b><p>第 '+s.day+' 天　已交付 '+s.stats.jobs+' 单　自研 '+s.products.length+' 款</p></div></div>'+
 milestones.map(([on,title,text,need])=>'<article class="chapter '+(on?'':'locked')+'"><b>'+title+'</b><p>'+(on?text:'解锁条件　'+need)+'</p></article>').join('')+
 '<div class="tourActions">'+(s.origin?'<button data-go="intro">开启创业提示</button>':'')+'<button class="startTour" data-go="close">继续经营</button></div>'}
}
