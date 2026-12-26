import {assigned,briefs,clients} from './contracts.js'
import {issueName} from './projects.js'
import {plotNow,titleOf} from './social.js'
import {stage} from './scene.js'
import {act,inspect,advance,social,view} from './sim.js'
import {panel} from './panels.js'
import {icon,avatar,pic} from './art.js'
import {hud} from './hud.js'
import {chat,news} from './chat.js'
import {phase,useBonus} from './routine.js'
import {registration,chronicle,schedule,guideCard} from './story.js'
import {nextGoal,stageName,unlock} from './startup.js'
import {esc,num,money,support,updateRow} from './support.js'
import {load,save,read,get,put,away,stale} from './save.js'

document.body.innerHTML=hud()
document.body.insertAdjacentHTML('beforeend','<aside id="coach" class="raised" hidden></aside>')
const $=s=>document.querySelector(s),by=id=>document.getElementById(id)
let g=load(get('slot',1)),chair,screen=[],placing='',sound=get('sound',true),audio,toastId,modal=false,changed=true,stamped=0,tick=performance.now(),hiddenAt=0,warning=false
function effect(type='tap'){
 if(!sound||!window.AudioContext||(!audio&&!navigator.userActivation?.hasBeenActive))return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const t=audio.currentTime,a=audio.createOscillator(),gain=audio.createGain()
  a.type=type==='pet'?'triangle':'sine'
  a.frequency.setValueAtTime(({tap:490,cash:1440,pet:680,save:530})[type]||480,t)
  a.frequency.exponentialRampToValueAtTime(({tap:255,cash:1920,pet:940,save:850})[type]||330,t+.07)
  const d=type==='tap'?.067:.17
  gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.054,t+.006);gain.gain.exponentialRampToValueAtTime(.001,t+d)
  a.connect(gain);gain.connect(audio.destination);a.start(t);a.stop(t+d+.01)
 }catch{}
}
function toast(s){
 if(!s)return
 clearTimeout(toastId);by('notify').textContent=s;by('notify').hidden=false
 toastId=setTimeout(()=>by('notify').hidden=true,2600)
}
let conflict=false
function stopOldWindow(){
 if(conflict)return
 conflict=true
 const dialog=document.createElement('dialog')
 dialog.className='raised';dialog.style.padding='20px'
 dialog.innerHTML='<h3>这个存档已在别处更新</h3><p>本窗口已停止写入。关闭另一个窗口，再读取最新进度。</p><div class="setrow"><button>读取最新存档</button></div>'
 dialog.oncancel=e=>e.preventDefault()
 dialog.querySelector('button').onclick=()=>location.reload()
 document.body.append(dialog);dialog.showModal()
}
window.addEventListener('storage',()=>{if(stale(g))stopOldWindow()})
function persist(){
 if(conflict)return
 const saved=save(g)
 if(!saved){
  if(stale(g))return stopOldWindow()
  if(!warning){warning=true;toast('浏览器禁止保存，退出会丢失进度。请使用普通窗口。')}
 }
 stamped=Date.now()
 return saved
}
window.saveBeforeExit=()=>persist()===true
function setupUpdates(){
 const bridge=globalThis.chrome?.webview
 if(!bridge||location.origin!=='https://office.localhost')return
 bridge.addEventListener('message',event=>{
  const data=event.data
  if(!data||!data.phase)return
  const announce=data.phase==='ready'&&g.updates?.phase!=='ready'
  g.updates=data
  const row=by('updateRow')
  if(row)row.innerHTML=updateRow(g)
  $('[data-go="settings"]')?.classList.toggle('updateReady',data.phase==='ready')
  if(announce)toast('已下载新版，打开设置即可查看。')
 })
 bridge.postMessage('status')
}
function floors(i=chair?.floor||0){
 const n=Math.max(1,Math.ceil(g.s.team.length/8))
 $('.floors').hidden=n<2;by('floor').textContent=(i+1)+'F / '+n
}
let seen
function guideUI(){
 const s=g.s,goal=nextGoal(s),tip=by('coach')
 const active=!!(s.guide&&goal&&!modal&&!placing)
 tip.hidden=!active
 document.body.classList.toggle('inTour',active)
 const old=$('.tourTarget')
 if(old&&(!active||old.dataset.go!==goal[0]))old.classList.remove('tourTarget')
 if(!active)return
 const signature=JSON.stringify([goal,s.boss,s.look])
 if(tip.dataset.index!==signature){tip.innerHTML=guideCard(s);tip.dataset.index=signature}
 $('[data-go="'+goal[0]+'"]')?.classList.add('tourTarget')
}
function locked(key){
 const msg=unlock(g.s,key)
 if(!msg)return false
 toast(msg);return true
}
function gate(){
 if(g.s.registered===false)return 'found'
 if(!g.s.origin&&!g.s.identified&&!g.s.boss)return 'welcome'
 return null
}
function begin(){
 screen=[]
 if(gate())open(gate())
 else{close();report()}
}
function reaction(s){
 const x={notice:s.biz?.notice||0,serial:s.soc?.reaction?.serial,rules:s.rules.slice(),perks:s.perks.slice(),jobs:s.stats.jobs,promise:s.pledge,kept:s.stats.kept,broken:s.stats.broken,adopted:s.adopted,products:s.products.length,patrol:s.stats.patrol,raises:s.stats.raises,fired:s.stats.fired,hires:s.stats.hires,lux:s.lux.length}
 news(s,seen,x)
 if(seen&&chair){
  if(x.notice>seen.notice){toast(s.biz.message);chair.onProject?.(s)}
  else if(x.serial&&x.serial!==seen.serial)chair.respond(s.soc.reaction)
  else if(!seen.adopted&&x.adopted)chair.react('joy','欢迎橘总入职！')
  else if(x.jobs>seen.jobs||x.products>seen.products)chair.react('joy','搞定！收工！')
 }
 seen=x
}
function render(){
 const s=g.s,v=view(s),pr=v.project
 function write(id,value){let b=by(id);if(b.textContent!==String(value))b.textContent=value}
 write('level','Lv.'+v.level)
 const solo=s.origin&&!s.team.length
 write('firm',s.company||'筹备中')
 write('owner',(s.boss||'创始人')+' · '+stageName(s))
 if(by('businessFace').dataset.id!==String(v.look)){by('businessFace').innerHTML=avatar(v.look,36);by('businessFace').dataset.id=v.look}
 by('mood').parentElement.hidden=solo
 by('team').parentElement.hidden=solo
 by('routine').hidden=solo
 $('.brand [data-go=office]').disabled=!!unlock(s,'office')
 $('body').classList.toggle('homeMode',s.theme===8)
 const opts=['hire','staff','office','rules','invest','social']
 for(const key of opts){
   const el=$('nav [data-go="'+key+'"]')||$('.quick [data-go="'+key+'"]'),msg=unlock(s,key)
   el.classList.toggle('notYet',!!msg);el.title=msg
   el.hidden=!!(msg&&key!=='hire')
 }
 $('.quick [data-go=events]').hidden=!!(solo&&!v.pending)
 const job=v.jobs?.find(d=>d.issue||!d.ids.length&&!d.rescue),bill=s.biz?.bills.find(d=>d.overdue)
 const direct=job||bill||v.jobs?.[0]||s.biz?.bills[0]
 const debt=direct&&direct.left!=null
 const label=direct?(debt?direct.overdue?'拖欠尾款':'等待打款':job?issueName(job):'直客项目 '+v.jobs.length):pr?'当前项目':s.stats.jobs?'项目中心':'第一笔生意'
 $('.project>div:first-child span').innerHTML=icon(job||bill?'AlarmClock':'ClipboardList',17)+label
 $('.project').classList.toggle('attention',!!(job||bill))
 write('level','Lv.'+v.level)
 write('place',v.place)
 write('cash',money(v.cash))
 write('team',v.team.length+'/'+v.cap);write('mood',v.mood)
 write('day',v.day<100?'第 '+v.day+' 天':v.day+'天');write('time',v.time)
 write('pending',v.pending+(s.pledge?1:0));by('pending').hidden=!v.pending&&!s.pledge
 write('projName',pr?.name||(solo?'挑选一份订单':'选择新项目'))
 write('pct',pr?Math.floor(pr.pct)+'%':'待开工')
 write('reward',pr?'+'+num(pr.reward):'接单')
 by('fill').style.width=(pr?.pct||0)+'%'
 $('.project').title=pr?'约剩 '+pr.seconds+' 秒，点击管理项目':'点击接单'
 if(direct){
  const percent=debt?100:Math.floor(direct.done/direct.total*100)
  write('projName',debt?clients[direct.c].name:briefs[direct.t].name)
  write('pct',direct.issue?'待回复':debt?'应收':percent+'%')
  write('reward',num(debt?direct.left:direct.price))
  by('fill').style.width=percent+'%'
  $('.project').title=clients[direct.c].name+' · '+briefs[direct.t].name+'，点击跟进'
 }
 let elapsed=s.elapsed-s.patrol
 $('.patrol span').textContent=elapsed>=60?'老板巡视':elapsed<30?'巡视中 '+(30-elapsed)+'s':'休息 '+(60-elapsed)+'s'
 $('.patrol').title='立即找回 ¥200，效率提升 20%，持续 30 秒'
 for(const b of $('.speeds').children)b.classList.toggle('active',b.dataset.go===(g.paused?'pause':'speed'+g.speed))
 if(solo){
  const wait=Math.max(0,(s.rushUntil||0)-s.elapsed)
  $('.patrol span').textContent=!pr?'去接第一单':wait?'歇一歇 '+wait+'s':'亲自赶工'
  if(!pr&&s.stats.jobs)$('.patrol span').textContent='去接单'
  $('.patrol').title='老板自己上阵，立即推进 8 秒工作量'
 }
 if(solo&&assigned(s,0)){
  $('.patrol span').textContent='跟进项目'
  $('.patrol').title='查看工期和客户消息'
 }
 const tool=solo?'projects':'patrol'
 if($('.patrol').dataset.pic!==tool){$('.patrol svg').outerHTML=pic(tool,53);$('.patrol').dataset.pic=tool}
 let lines=v.logs.slice(0,3).map(l=>'<div>'+esc(l.text)+'</div>').join('')
 if(by('lines').innerHTML!==lines)by('lines').innerHTML=lines
 write('routineName',phase(s.elapsed,s).name)
 const h=s.soc,plot=plotNow(s,chair?.floor||0),alert=by('scoop')
 write('questions',h.cases.length)
 by('questions').hidden=!h.cases.length
 alert.hidden=!plot
 if(plot){
  const names=plot.ids.map(id=>s.team.find(t=>t.id===id)?.name).filter(Boolean)
  alert.querySelector('b').textContent=titleOf(plot.kind)
  alert.querySelector('span').textContent=names.slice(0,2).join(' × ')+(names.length>2?'等':'')
  alert.title=plot.text
  alert.dataset.kind=plot.kind
 }
 if(chair){chair.sync(v,g.layout);reaction(s)}
 floors()
 guideUI()
 changed=false
}
function open(key,arg,back=false){
 if(gate()&&key!==gate())return
 if(locked(key))return
 if(placing)changePlace('')
 const cur=screen.at(-1)
 if(!back&&cur?.key===key){
   if(key!=='staff'||cur.arg!=null||arg==null)screen.pop()
   if(key==='staff'&&arg==null&&screen.at(-1)?.key==='staff')screen.pop()
 }
 if(!back)screen.push({key,arg})
 const registrationPage=['found','welcome','identity'].includes(key)
 by('shade').classList.toggle('storyOpen',registrationPage)
 by('shade').classList.toggle('filing',registrationPage)
 const slots=registrationPage?[1,2,3].map(i=>[i,read(i)?.s.company]).filter(([i,c])=>i!==g.slot&&c):[]
 const empty=registrationPage?[1,2,3].find(i=>i!==g.slot&&!get(i)):null
 const p=registrationPage?registration(g.s,key,ui,empty,slots):
   key==='schedule'?schedule(g.s,ui,chair?.floor||0):
   key==='chronicle'?chronicle(g.s):support(g,key,arg,sound)||panel(g.s,key,arg,ui)
 modal=true
 by('hint').hidden=true
 by('shade').hidden=false
 by('caption').textContent=p.title
 by('inner').innerHTML=p.html
 by('inner').scrollTop=0
 $('[data-go=back]').hidden=screen.length<2
 p.bind?.(by('inner'));persist();render()
}
function close(){
 if(gate())return
 modal=false;screen=[];by('shade').hidden=true;by('inner').replaceChildren()
 persist();render();tick=performance.now()
}
function back(){
 if(screen.length<=1)return close()
 screen.pop()
 const prev=screen.at(-1);open(prev.key,prev.arg,true)
}
function changePlace(item){
 placing=item||'';by('placing').hidden=!item;document.body.classList.toggle('placing',!!item)
 $('#placing strong').textContent=item||''
 chair?.place(item)
 guideUI()
}
const ui={open,close,toast,icon,avatar,register(founding,d){
 const r=act(g.s,founding?'found':'identity',d)
 if(!r.ok)return r.msg
 close();effect('cash');toast(r.msg);report()
},status(id){return chair?.status(id)},use(name){close();if(g.layout[name]&&chair){chair.change(g.layout[name].floor);toast(chair.request(name)+(g.paused?'，请先恢复时间':''))}else changePlace(name)},focus(id){close();chair?.focus(id)},place(item){close();changePlace(item)},action(id,kind){
 if(kind==='wave'&&chair){
  render()
  const floor=Math.floor(g.s.team.findIndex(t=>t.id===id)/8)
  if(floor!==chair.floor)chair.change(floor)
 }
 chair?.action(id,kind)
}}
const callbacks={
 notice:toast,
 mark(id,k,t){
   const s=g.s
   if(s.attendance?.day!==s.day)s.attendance={day:s.day,people:{}}
   const row=s.attendance.people[id]??={}
   if(!row[k]){
    row[k]=t
    if(k==='in'||k==='out')effect('save')
   }
 },
 used(id,name){
   const s=g.s,reward=useBonus(s,id,name)
   const x=s.visits[name]
   if(x&&reward){s.logs.unshift({day:s.day,time:x.time,text:x.employee+'使用了'+name+'。'});s.logs.length=Math.min(s.logs.length,90)}
   changed=true;return reward
 },
 chat(...args){chat(g.s,...args)},
 select(id){open('staff',id)},boss(){open('boss')},pet(){effect('pet')},floor:floors,
 social(a,b,k){toast(social(g.s,a,b,k))},
 decor(name){open('office',name)},
 invalid(){toast('需要留出通道和使用位置，按 R 转向或换块空地')},
 stash(name){toast('通道调整，'+name+' 已收纳，可在场地里重新摆放')},
 move(name,pos){g.layout[name]=pos;changePlace('');render();persist();chair.request(name);toast(name+' 已摆好，已安排体验'+(g.paused?'，请恢复时间':''))},
 hover(s,e){const el=by('hint');el.hidden=!s||modal;if(!el.hidden){el.textContent=s;el.style.left=Math.min(innerWidth-170,e.clientX+16)+'px';el.style.top=e.clientY+17+'px'}}
}
function switchSlot(i,fresh=false){
 if(!fresh)persist()
 const updates=g.updates
 seen=null;g=load(i,fresh);g.updates=updates;if(chair){chair.change(0);chair.sync(view(g.s),g.layout,true)}
 begin()
}
function report(){if(g.report&&g.report.seconds>=60)open('report',g.report);g.report=null}
function setSound(){for(let e of document.querySelectorAll('.tool[data-go=sound]'))e.innerHTML=icon(sound?'Volume2':'VolumeX',21)}
function go(k){
 if(!k)return
 if(k==='updateCheck'||k==='updateAuto'||k==='updateNow'||k==='updatePage'){
  const cmd={updateCheck:'check',updateAuto:g.updates?.auto?'manual':'auto',updateNow:'install',updatePage:'releases'}[k]
  if(cmd==='install'&&!persist())return
  globalThis.chrome?.webview?.postMessage(cmd)
  return
 }
 if(k==='intro'||k==='endTour'){
  if(g.s.origin){g.s.guide=k==='intro';close();return}
  return open('guide')
 }
 if(k==='tourAction'){
  const next=nextGoal(g.s)
  if(next[0]==='projects'&&g.s.team.length>=3)return open('projects',{tab:1})
  return go(next[0])
 }
 if(k==='back')return back()
 if(k==='close')return close()
 if(k==='full'){
  const req=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  req.then(()=>{if(modal)open('settings')}).catch(()=>toast('当前窗口无法全屏'));return
 }
 if(k==='save'){persist();if(!warning)toast('存档已保存');return open('settings')}
 if(k==='social'||k==='scoop'){
  const floor=chair?.floor||0,plot=plotNow(g.s,floor)
  return open('social',{floor,id:plot?.ids[0],tab:k==='scoop'?1:0})
 }
 if(k==='chatlog')return open('logs',{tab:1})
 if(k==='autoPlace')return chair?.fitItem()
 if(k==='rotate')return chair?.rotate()
 if(k==='sound'){sound=!sound;put('sound',sound);setSound();if(modal)open('settings');toast(sound?'音效已开启':'音效已关闭');return}
 if(k.startsWith('switch'))return switchSlot(+k.slice(6))
 if(k==='confirmReset')return switchSlot(g.slot,true)
 if(k==='cancel'||k==='store'){
  if(k==='store')delete g.layout[placing]
  changePlace('');persist();return
 }
 if(k==='plus'||k==='minus')return chair?.zoomBy(k==='plus'?1.17:.855)
 if(k==='reset')return chair?.reset()
 if(k==='prev'||k==='next'){
   const n=Math.max(1,Math.ceil(g.s.team.length/8))
   return chair?.change((chair.floor+(k==='next'?1:-1)+n)%n)
 }
 if(k==='patrol'){
  if(!g.s.team.length){
   if(assigned(g.s,0))return open('projects',{tab:3})
   if(g.s.current==null)return open('projects',{tab:0})
   const ready=!(g.s.rushUntil>g.s.elapsed)
   toast(inspect(g.s));if(ready){chair?.rush();effect('cash')}
   persist();render();return
  }
  const can=g.s.elapsed-g.s.patrol>=60
  toast(inspect(g.s));if(can){chair?.inspect();effect('cash')}
 }else if(k==='pause')g.paused=!g.paused
 else if(k.startsWith('speed')){g.paused=false;g.speed=+k.slice(-1)}
 else return open(k)
 persist();render()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button')
 if(b){effect();go(b.dataset.go)}else if(e.target===by('shade'))close()
})
document.addEventListener('keydown',e=>{
 if(placing&&e.key.toLowerCase()==='r'){chair.rotate();return}
 if(e.key==='Escape'){if(placing)changePlace('');else if(modal)back();return}
 if(modal||placing||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 const k={' ':'pause','1':'speed1','2':'speed2','5':'speed5','f':'reset','F':'reset'}[e.key]
 if(k){e.preventDefault();go(k)}
})
function hide(){
 if(hiddenAt)return
 hiddenAt=Date.now();persist()
}
function resume(){
 if(!hiddenAt)return
 const delta=(Date.now()-hiddenAt)/1000
 hiddenAt=0;tick=performance.now()
 if(!g.paused&&!gate()){g.report=away(g.s,delta);if(modal&&delta>=1)close();report()}
 persist();render()
}
window.addEventListener('pagehide',hide)
window.addEventListener('pageshow',resume)
document.addEventListener('visibilitychange',()=>document.hidden?hide():resume())
function frame(t){
 requestAnimationFrame(frame)
 if(hiddenAt||document.hidden||conflict)return
 const seconds=Math.max(0,(t-tick)/1000)
 if(seconds<.015)return
 tick=t
 const run=!g.paused&&!modal&&!placing
 if(run){
  const old=g.s.elapsed,jobs=g.s.stats.jobs,earned=g.s.badges.filter(Boolean).length
  advance(g.s,seconds*g.speed)
  if(jobs<g.s.stats.jobs){effect('cash');toast(g.s.logs.find(l=>l.text.startsWith('交付《'))?.text)}
  if(earned<g.s.badges.filter(Boolean).length)toast(g.s.logs.find(l=>l.text.startsWith('解锁成就'))?.text)
  if(g.s.elapsed!==old)changed=true
 }
 if(changed)render()
 if(Date.now()-stamped>8000)persist()
 if(!modal)chair?.update(run?Math.min(.12,seconds)*Math.pow(g.speed,.39):0,g.s,run?seconds*g.speed:0)
}
function init(){
 setupUpdates()
 setSound()
 try{
  chair=stage(by('stage'),callbacks);render();chair.update(.023,g.s)
 }catch(e){
  console.error(e);toast('无法加载 3D 画面，请在 Edge 或 Chrome 中开启硬件加速再打开。')
  if(!chair)by('stage').innerHTML='<div class="setrow" style="position:absolute;top:45%;left:20%;right:20%">请在支持 WebGL 2 的浏览器中打开游戏，并开启硬件加速。</div>'
 }
 render();begin();tick=performance.now()
 requestAnimationFrame(frame)
}
init()
