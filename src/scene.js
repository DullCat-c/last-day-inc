import {assigned,briefs} from './contracts.js'
import {annex,activeDecor} from './annex.js'
import {createLife} from './life.js'
import {route,dist,hit,bounds,activity,facilitySpot,door,punch,wc} from './routine.js'
import * as T from 'three'
import {flat,ownerSeat,secondSeat,room,desk,seat,prop} from './models.js'
import {group,pack,clearGroup,box,wood,white,navy} from './parts.js'
import {person,kitten} from './actors.js'
import {FURN} from './content.js'
const {sin,cos,PI,min,max,abs,round}=Math
const clamp=(x,a,b)=>min(b,max(a,x)),rand=a=>a[Math.floor(Math.random()*a.length)]
const bench=[[-6.55,-.5,.86,2.65],[-4.98,-.52,.6,.62],[-6.82,3.69,.65,1.72],[-6.6,-3.8,.6,1.16],[-1.2,-4.46,5.85,.77],[7.24,4.74,.74,.53],[5.96,4.79,.47,.39],[6.95,-3.76,.38,.39],[8.52,-4.6,.78,.48],[8.475,1.37,1.745,.744],[10.92,1.32,.34,.98],[10.94,4.455,.49,.53]]
const keepClear=[[8.57,0,2.85,3.22],[5.87,-2.25,.72,2.78],[-1.24,4.075,1.78,.499],[9.2,-4.07,2.22,.97],[4.5,-3.04,1.34,.29]]
const size={sofa:[1.5,.61],desk:[.96,.55],shelf:[1.17,.48],screen:[1.13,.43],board:[1.13,.43],light:[.42,.39],plant:[.48,.48],fridge:[.64,.65],coffee:[.54,.77],game:[.65,.81]}
const sched={phone:'刷手机',work:'工作中',sleep:'趴桌补觉',stretch:'伸懒腰',talk:'讨论需求',wave:'打招呼',joy:'欢呼',walk:'走动中',chat:'聊八卦',help:'帮同事',coffee:'喝咖啡',highfive:'击掌庆祝',angry:'生闷气',cry:'委屈',watch:'巡视中'}
const say={work:['这个需求我熟！','先提交再说…','还有两行就写完','今天准点下班。','甲方又改了？！'],phone:['就刷五分钟…','老板没看见吧？','偷偷点个奶茶'],stretch:['腰都坐直了！','活动一下～'],chat:['中午吃什么？','听说要涨薪？','这个我真知道！'],talk:['需求又变了？','这版真的能上？'],coffee:['续命成功！','再来一杯～'],help:['我教你个快捷键','这样就好啦！'],watch:['都忙着呢？','我就随便看看…'],wave:['嗨，老板好！','老板早！'],sleep:['Z z z …'],joy:['好耶！'],angry:['哼！'],cry:['太难了…'],highfive:['合作愉快！']}
export function stage(el,ui){
 const gfx=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 gfx.domElement.id='office';el.append(gfx.domElement)
 gfx.shadowMap.enabled=true;gfx.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,7,-7,.1,110)
 const buildings=group(scene),desks=group(scene),extras=group(scene),cast=group(scene),preview=group(scene)
 const marker=new T.Mesh(new T.RingGeometry(.31,.4,36),new T.MeshBasicMaterial({color:0x23bcaf,transparent:true,opacity:.87}))
 marker.rotation.x=-PI/2;marker.visible=false;scene.add(marker)
 let markerTime=0,dirty=true
 const sun=new T.DirectionalLight(0xfff2d9,2.02)
 sun.position.set(-3.5,12,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:38});sun.shadow.normalBias=.018;sun.shadow.bias=-.00021;sun.shadow.radius=2
 const sky=new T.HemisphereLight(0xfff9f4,0xffddf1,1.77)
 const fill=new T.DirectionalLight(0xceeaff,.95);fill.position.set(7,6,-4)
 scene.add(sky,sun,fill)
 let w,h,span,zoom=1,ox=0,oy=0,heading=.615,angle=.515,clock=0,people=[],cat,boss,floor=0,blocks=[],layout,version='',decorSig='',current,moveItem,drop,pointed,drag,patrol=0,labels=[],angleItem=0,flashLights,freeSpots=[]
 const small=()=>current?.theme===8
 const life=createLife({note,ui})
 const ndc=new T.Vector3(),rc=new T.Raycaster(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0)
 function sizeCamera(){
  dirty=true
  const aspect=w/h,compact=w<780,wide=aspect>2.12
  span=max((compact?23.1:24.6)/aspect,compact?17.52:wide?17.91:h<840?17.66:17.31)/zoom
  if(small())span=max(16.6/aspect,h<730?14.72:13.96)/zoom
  const layoutY=compact?.005:.038
  const cx=(compact?0:-.035)*span*aspect+ox,cy=span*layoutY+oy
  const center=small()?-.93:0
  camera.position.set(2+sin(heading)*cos(angle)*34,34*sin(angle)+1.62,center+cos(heading)*cos(angle)*34)
  camera.lookAt(2,1.62,center)
  Object.assign(camera,{left:-span*aspect*.5-cx,right:span*aspect*.5-cx,top:span*.5-cy,bottom:-span*.5-cy})
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function resize(){
  w=el.clientWidth;h=el.clientHeight;const dpr=min(2,max(1.15,window.devicePixelRatio))
  gfx.setPixelRatio(min(dpr,Math.sqrt(5100000/(w*h))));gfx.setSize(w,h)
  sizeCamera()
 }
 resize();window.addEventListener('resize',resize)
 function at(pos,dh=0){
  ndc.copy(pos);ndc.y+=dh;ndc.project(camera);return {x:(ndc.x+1)*.5*w,y:(1-ndc.y)*.5*h}
 }
 function note(a,text,life=3,kind='',delay=0){
  if(!a)return
  dirty=true
  labels.filter(l=>l.a===a).forEach(l=>l.exp=Math.min(l.exp,clock+delay))
  if(!text)return
  const e=document.createElement('div');e.className='speech '+kind;e.textContent=text;el.append(e)
  e.hidden=true
  labels.push({a,e,exp:clock+delay+life,start:clock+delay})
 }
 let hands
 const slots=()=>current.team.slice(floor*8,(floor+1)*8)
 function entry(item,loc){
  const i=FURN.findIndex(f=>f.name===item),kind=FURN[i]?.kind||'plant'
  const [a,d]=(loc.r%2?[...size[kind]].reverse():size[kind]),s=kind==='sofa'?.78:.88
  return {item,kind,i,s,rect:[loc.x,loc.z,a*s,d*s]}
 }
 function blockList(){
  const b=small()?[[-2.43,-.85,.63,1.55],[-2.58,2.65,.63,.56],[-2.656,-2.93,.37,.36],[.62,-4.426,3.126,.564],[6.04,2.65,1.23,.476],[6.65,.611,.68,.81],[.43,.38,1.067,.52],[.43,-.62,.38,.32,0],[-3.34,0,.25,5.4],[7.49,0,.33,5.5],[1.9,3.64,5.4,.17]]:bench.slice()
  if(small()&&!people.length)b.push([3.618,.077,1.065,.921])
  people.forEach(a=>{b.push([a.seat.x,a.seat.z+1,1.056,.525]);b.push([a.seat.x,a.seat.z,.345,.292,a.id])})
  return b
 }
 function walk(a,dest,kind,duration=4,rot=0){
   if(!a)return
   a.queue=route(a.root.position,dest,blocks.filter(b=>b[4]!==a.id))
   a.task={kind,duration,rot};a.left=0
 }
 function act(a,kind,duration,rot=0,mute=false){
  a.kind=kind;a.left=duration;a.rot=rot
  if(!mute&&say[kind]&&(Math.random()<.65||kind==='watch')&&labels.filter(l=>l.exp>clock).length<2)note(a,rand(say[kind]),min(duration,3.5))
 }
 function sync(v,l,force=false){
  dirty=true
  layout=l;current=v
  floor=clamp(floor,0,max(0,Math.ceil(v.team.length/8)-1))
  let sk=[floor,v.theme,v.company,v.boss,v.look,v.cat,slots().map(t=>t.id).join('.')].join('|')
  if(version!==sk||force){
   version=sk;decorSig='';markerTime=0
   for(let g of [buildings,desks,cast])clearGroup(g)
   labels.forEach(l=>l.e.remove());labels=[]
   if(small()){hands=flat(buildings,v);flashLights=()=>{}}else {hands=room(buildings,v);flashLights=annex(buildings)}
   sizeCamera()
   people=slots().map((e,i)=>{
    if(!small())desk(desks,i)
    const a=Object.assign(person(cast,e.id),{id:e.id,seat:small()?secondSeat:seat(i),e,queue:[],phase:i*2.341,step:0})
    a.root.position.set(a.seat.x,0,a.seat.z)
    act(a,'work',4+Math.random()*10,0,true)
    return a
   })
   boss=Object.assign(person(cast,v.look||0),{id:0,queue:[],phase:2,step:0})
   boss.root.position.set(-3.57,0,4.05);act(boss,'wave',4,.77,true)
   if(small()){boss.root.position.set(ownerSeat.x,0,ownerSeat.z);boss.root.rotation.y=0;act(boss,'work',6,0,true)}
   if(v.cat){cat={...kitten(cast),id:-1,left:3,queue:[],rot:1.229};cat.root.position.set(.58,0,4.19);cat.root.rotation.y=1.223;if(small())cat.root.position.set(2.1,0,2.46)}
   else cat=null
   ui.floor?.(floor)
  }
  if(v.time){
   const [hh,mm]=v.time.split(':').map(Number),t=hh+mm/60,late=clamp((t-15)/4,0,1)
   hands[0].rotation.z=-PI*t/6;hands[1].rotation.z=-PI*mm/30
   sun.color.set(0xfff2d9).lerp(new T.Color(0xff965c),late)
   sun.position.set(-3.5-(t-9)*.197,12-6*late,5)
   sky.color.set(0xfff9f4).lerp(new T.Color(0xd4d1ff),late)
   document.documentElement.style.setProperty('--evening',late)
  }
  people.forEach((a,i)=>a.e=slots()[i])
  const ds=version+JSON.stringify(l)+v.furniture.join('/')+moveItem
  if(ds!==decorSig){
   decorSig=ds;clearGroup(extras);blocks=blockList();freeSpots=[]
   for(let name of v.furniture){
     const loc=l[name];if(!loc||loc.floor!==floor||name===moveItem)continue
     let {kind,rect,i,s}=entry(name,loc)
     if(!canUse(name,loc,rect)){delete l[name];ui.stash?.(name);continue}
     const obj=prop(extras,kind,loc.x,loc.z,i,(loc.r||0)*PI/2)
     if(kind==='coffee'){
       for(const m of obj.children)m.position.y+=.828
       box(obj,wood,0,.402,0,.933,.804,.864,.04)
       box(obj,white,0,.397,.442,.783,.668,.051,.016)
       box(obj,navy,0,.59,.49,.249,.039,.071,.012)
     }
     obj.scale.setScalar(s);obj.userData.item=name;pack(obj);blocks.push(rect)
     const fx=activeDecor(obj,kind,i)
     freeSpots.push({...facilitySpot(name,loc),fx})
   }
   life.configure(people,blocks,freeSpots)
  }
 }
 function canUse(name,loc,rect){
  const [x,z,a,d]=rect,p=facilitySpot(name,loc),obstacles=[...blocks,rect]
  if(x-a<=-7.39||x+a>=11.39||abs(z)+d>=5.2||hit(x,z,blocks,a,d)||hit(x,z,keepClear,a,d)||!bounds(p)||hit(p.x,p.z,obstacles,.26))return false
  if(freeSpots.some(spot=>hit(spot.x,spot.z,[rect],.33)||dist(p,spot)<.82))return false
  // New placements must leave a path from the door to every workstation and use point.
  const reach=(goal,b)=>dist(route(door,goal,b).at(-1)||door,goal)<.36
  return reach(p,obstacles)&&freeSpots.every(r=>reach(r,obstacles))&&people.every(t=>reach(t.seat,obstacles.filter(r=>r[4]!==t.id)))
 }
 function decide(a){
   if(a===cat){
    const pos=small()?rand([{x:3.4,z:2.45},{x:-.774,z:2.37},{x:4.34,z:-2.42},{x:-1,z:-2.63}]):rand([{x:3,z:4.31},{x:-4,z:3.78},{x:5.85,z:-2.05},{x:.17,z:.497},{x:-4.16,z:-2.54}])
    walk(a,pos,'cat',Math.random()*6+1,Math.random()*3-1.5);return
   }
   if(a===boss){
    if(small()){walk(a,ownerSeat,'work',10,0);return}
    const pos=patrol>clock?rand([{x:4.86,z:.511},{x:1.87,z:4.02},{x:-3.779,z:-2.911},{x:-3,z:.5}]):rand([{x:-3.69,z:3.78},{x:5.65,z:-2.17},{x:-4.78,z:1.951},{x:5.79,z:1.05}])
    walk(a,pos,patrol>clock?'watch':'wave',patrol>clock?2:8,rand([-.41,.67,1.2]));return
   }
 }
 function update(dt,s,gameDelta=0){
  if(!dt&&!dirty)return
  dirty=false
  clock+=dt
  marker.visible=markerTime>clock
  if(marker.visible)marker.scale.setScalar(.92+.17*sin(clock*7))
  flashLights(...life.update(s,gameDelta,s.elapsed-s.patrol<30,boss.root.position))
  for(const a of people){
    if(!a.root.visible)continue
    const r=a.rot-a.root.rotation.y
    a.root.rotation.y+=Math.atan2(sin(r),cos(r))*min(1,14*dt)
    const walking=a.queue.length>0
    a.animate(clock+a.phase,walking?'walk':a.kind,!walking&&a.sit,walking?1:0,a.carry)
  }
  for(let a of [boss,cat]){
   if(!a)continue
   let pos=a.root.position,walks=!!a.queue.length
   if(small()&&a===boss&&!walks&&!a.task&&dist(pos,ownerSeat)<.12){
    const task=!s.team.length&&s.rushUntil>s.elapsed?'work':s.current==null&&!assigned(s,0)?'phone':clock%18>16?'coffee':clock%18>14.65?'stretch':'work'
    a.kind=task;a.root.rotation.y*=max(0,1-10*dt);a.animate(clock,task,true);continue
   }
   if(walks){
     let next=a.queue[0],d=dist(next,pos),r=(a===cat?1.41:1.814)*dt
     if(d>.01)a.rot=Math.atan2(next.x-pos.x,next.z-pos.z)
     if(d<=r){pos.set(next.x,0,next.z);a.queue.shift()}
     else{pos.x+=(next.x-pos.x)*r/d;pos.z+=(next.z-pos.z)*r/d}
     if(!a.queue.length&&a.task){act(a,a.task.kind,a.task.duration,a.task.rot);a.task=null}
   }else if(dt){
    if(a.task){act(a,a.task.kind,a.task.duration,a.task.rot);a.task=null}
    a.left-=dt;if(a.left<0)decide(a)
   }

   let r=a.rot-a.root.rotation.y
   a.root.rotation.y+=Math.atan2(sin(r),cos(r))*min(1,11*dt)
   if(a===cat){a.animate(clock,walks);continue}
   a.animate(clock+a.phase,walks?'walk':a.kind,false,walks?1:0)
  }
  const live=[]
  labels=labels.filter(l=>{
   if(l.exp<=clock||!l.a.root.parent||!l.a.root.visible){l.e.remove();return false}
   if(l.start>clock)return true
   let pos=at(l.a.root.position,l.a===cat?1.1:['gift','shy'].includes(l.a.kind)?3.46:2.89)
   while(live.some(o=>abs(o.x-pos.x)<126&&abs(o.y-pos.y)<45))pos.y-=48
   live.push(pos);l.e.hidden=false
   l.e.style.left=pos.x+'px';l.e.style.top=pos.y+'px';return true
  })
  gfx.render(scene,camera)
 }
 function pick(x,y){
  const all=[...people,boss,cat].filter(Boolean),m=h/span
  let target=null,best=Infinity
  for(let a of all){
   if(!a.root.visible)continue
   let pos=at(a.root.position,a===cat?.47:1.51),d=Math.hypot(pos.x-x,(pos.y-y)*.74)
   if(d<best&&d<max(19,.686*m)){best=d;target=a}
  }
  return target
 }
 function mouse(e){rc.setFromCamera({x:e.clientX/w*2-1,y:1-e.clientY/h*2},camera)}
 function hitItem(e){mouse(e);let o=rc.intersectObjects(extras.children,true)[0]?.object;while(o&&!o.userData.item)o=o.parent;return o?.userData.item}
 function validSpot(loc){
   const {rect}=entry(moveItem,loc)
   return canUse(moveItem,loc,rect)&&![...people,boss,cat].filter(t=>t?.root.visible).some(t=>hit(t.root.position.x,t.root.position.z,[rect],.21))
 }
 function fitItem(){
   if(!moveItem)return
   const name=moveItem
   for(let [x,z] of [[3.5,3.65],[3.5,4.5],[2,4.35],[-4.9,2.8],[2,1.9],[-5,3.9],[4.12,1.84],[.95,4.58],[4.9,4.43],[8.84,4.56],[1.17,2.28],[3.33,2.67],[-5.35,-2.41],[4.22,-2.72]]){
    for(let i=0;i<4;i++){
     const loc={x,z,floor,r:(angleItem+i)%4}
     if(!validSpot(loc))continue
     place(null);ui.move(name,loc);return
    }
   }
   ui.notice('常用位置都满了，试试手动旋转摆放或换一层楼')
 }
 function indicate(e){
  if(!current)return
  if(moveItem){
    dirty=true
    mouse(e);const pt=rc.ray.intersectPlane(floorPlane,new T.Vector3());if(!pt)return
    const x=round(pt.x*4)/4,z=round(pt.z*4)/4
    const loc={x,z,r:angleItem,floor}
    const valid=validSpot(loc)
    preview.position.set(x,0,z);preview.visible=valid;el.style.cursor=valid?'copy':'not-allowed'
    drop=valid?loc:null;return
  }
  const a=pick(e.clientX,e.clientY)
  el.style.cursor=a||hitItem(e)?'pointer':'grab'
  if(a!==pointed){
   pointed=a
   const job=a&&current.jobs?.find(d=>d.ids.includes(a.id))
   const name=a===boss?(current.boss||'我的')+' · 老板':a?.e?.name
   const task=job?briefs[job.t].name+' · ':''
   ui.hover?.(!a?'':a===cat?'橘总 · 首席卖萌官':name+' · '+task+(a.e&&life.describe(a)||sched[a.kind]||'工作中'),e)
  }
 }
 function place(item){
  moveItem=item;angleItem=layout[item]?.r||0;preview.rotation.y=angleItem*PI/2;drop=null;clearGroup(preview);preview.visible=false
  if(item){const {kind,i,s}=entry(item,{});prop(preview,kind,0,0,i).scale.setScalar(s)
    const m=new T.Mesh(marker.geometry,marker.material);m.rotation.x=-PI/2;m.position.set(0,.081,facilitySpot(item,{x:0,z:0}).z);preview.add(m)
   }
  sync(current,layout)
 }
 function zoomBy(d){zoom=clamp(zoom*d,.68,2.36);sizeCamera()}
 el.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY>0?.91:1.11)},{passive:false})
 el.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox,oy};el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
  if(drag&&(drag.pan||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)){
   drag.pan=true;ox=clamp(drag.ox+(e.clientX-drag.x)*span/h,-12,12);oy=clamp(drag.oy-(e.clientY-drag.y)*span/h,-9,9);sizeCamera()
  }else indicate(e)
 }
 el.onpointerleave=()=>{pointed=null;ui.hover?.('')}
 el.onpointercancel=()=>{drag=null}
 el.onpointerup=e=>{
   if(!drag||drag.pan){drag=null;return}
   drag=null;indicate(e)
   if(moveItem){if(drop){const name=moveItem,pos=drop;place(null);ui.move(name,pos)}else ui.invalid();return}
   const a=pick(e.clientX,e.clientY)
   if(a===boss)ui.boss()
   else if(a&&a===cat){note(cat,rand(['喵！','准点下班喵～','小鱼干呢？']),3,'gold');cat.left=0;ui.pet?.()}
   else if(a)ui.select(a.id)
   else {
     const obj=hitItem(e)
     if(obj)return ui.decor(obj)
     const pt=rc.ray.intersectPlane(floorPlane,new T.Vector3())
     if(pt&&(!small()||pt.x>=-2.74&&pt.x<=6.9&&pt.z<=3.11)&&bounds(pt)&&!hit(pt.x,pt.z,blocks,.29)){
      marker.position.set(pt.x,.087,pt.z);markerTime=clock+2;dirty=true
      walk(boss,{x:pt.x,z:pt.z},'watch',5,.52)
     }
   }
 }
 function reset(){zoom=1;ox=oy=0;sizeCamera()}
 return {sync,update,reset,zoomBy,place,fitItem,rotate(){angleItem=(angleItem+1)%4;preview.rotation.y=angleItem*PI/2;drop=null;dirty=true},request:life.request,
   status(id){const a=people.find(a=>a.id===id);return a?(life.describe(a)||sched[a.kind]||"工作中"):""},get floor(){return floor},change(n){floor=n;reset();sync(current,layout)},
   focus(id){let idx=current.team.findIndex(t=>t.id===id);if(idx<0)return;floor=Math.floor(idx/8);sync(current,layout);reset();let a=people.find(a=>a.id===id),p=at(a.root.position,1.26);ox=(w*.5-p.x)*span/h;oy=(p.y-h*.5)*span/h;zoom=1.75;sizeCamera();note(a,a.e.name+' · '+a.e.role,4)},
   action(id,kind){let a=people.find(a=>a.id===id);if(a&&!a.job&&a.root.visible&&!a.queue.length){act(a,kind,4,.38);a.idle=4}},
   respond(reaction){
    let speech=0
    for(const r of reaction.items){
     const a=people.find(a=>a.id===r.id)
     if(!a||!a.root.visible||a.queue.length||a.job)continue
     act(a,r.kind,3,.41,true)
     a.idle=3.2
     if(speech<2)note(a,r.text,2.85,r.kind==='joy'?'gold':'secret',speech++*.75)
    }
   },
   react(kind,text){
    const free=people.filter(a=>!a.job&&a.root.visible&&!a.queue.length&&dist(a.seat,a.root.position)<.2)
    if(!free.length)return
    for(const a of free){act(a,kind,3,.41,true);a.idle=3}
    note(rand(free),text,3.1,'gold')
   },
   onProject(s){
    const d=s.biz.active.find(d=>d.id===s.biz.messageId)
    if(!d)return
    const group=d.ids.map(id=>id===0?boss:people.find(a=>a.id===id)).filter(a=>a?.root.visible)
    if(!group.length)return
    const chat=d.issue==='scope'?['又说只改一点点…','这都第几版了？']:d.issue==='delay'?['工期要来不及了！','先给客户打电话！']:d.checks?['按新计划来！','我去跟甲方确认。']:['接到《'+briefs[d.t].name+'》了！','我来帮忙！']
    group.slice(0,2).forEach((a,i)=>note(a,chat[i],3.1,'gold',i*.7))
   },
   rush(){if(small())walk(boss,ownerSeat,'work',10);note(boss,'全速赶工！',2.15,'gold')},
   inspect(){if(small()){walk(boss,{x:2.43,z:1.82},'watch',3,-2.99);note(boss,'进度还顺利吗？',2,'gold');return}patrol=clock+14;boss.left=0;boss.queue=[];note(boss,'来，看看进度！',3,'gold')},
   stats(){return gfx.info.render}
 }
}
