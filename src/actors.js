import {group,box,cyl,ball,ring,limb,link,shade,pack,cup,navy,white,yellow,metal} from './parts.js'
import {accessories} from './props.js'
const pi=Math.PI,{sin,cos}=Math
export const styles=id=>{
 if(id<0){
  const [hair,shirt,bob,bun,specs]=[
   [0x542d3b,0x028e92,true,true,false],[0x6b3829,0x31519a,false,false,false],
   [0x272c42,0xce5263,true,false,true],[0x252841,0x437c5c,false,false,true],[0xb5492e,0x7c55a6,true,false,false]
  ][-id-1]
  return {hair,shirt,bob,bun,specs,hat:false,skin:0xffcda1}
 }
 const hair=[0x393240,0x8e472f,0x24283b,0xe27639,0x60382d,0x55324a,0x2f3543,0xa75545,0x633c38,0x533426,0x493639,0x473b4e]
 const shirt=[0x253d60,0xf48f39,0x3d92e8,0xf96775,0x46b895,0x9870da,0xf7b72a,0x42938b,0xf6f4dc,0xec7068,0x689ec4,0x428ac8]
 let i=id?(id-1)%11+1:0
 return {hair:hair[i],shirt:shirt[i],bun:id%6===1,bob:id%2===1,specs:id%4===2||!id,hat:id%6===6-3,skin:[0xffc59a,0xffd2a9,0xffc297][id%3]}
}
export function person(p,id){
 const {hair,shirt,bun,bob,specs,hat,skin}=styles(id)
 const root=group(p),body=group(root),torso=group(body),skull=group(body),head=group(skull),eyes=group(skull)
 const pants=id%2?0x454663:0x364767,ink=0x342337
 const blob=shade(root,0,0,1.36,.947,.071,.47)
 ball(torso,pants,0,.055,0,.301,.167,.226)
 cyl(torso,shirt,0,.319,0,.246,.502,.323)
 ball(torso,shirt,0,.538,0,.276,.168,.233)
 box(torso,white,0,.603,.161,.245,.167,.129,.052)
 if(id<=0||id%4===0){
  box(torso,white,0,.382,.249,.158,.396,.081,.024)
  if(id<=0)ball(torso,yellow,.185,.516,.209,.048,.052,.025)
  box(torso,id>0?0x29756e:0xf56443,0,.355,.31,.079,.328,.031,.014)
  ball(torso,id>0?0x29756e:0xf56443,0,.531,.282,.053)
 }else{
  for(let k of [-1,1])limb(torso,navy,[k*.16,.62,.171],[0,.349,.294],.014)
  box(torso,white,0,.276,.305,.18,.142,.039,.021)
  box(torso,navy,0,.288,.329,.115,.022,.012)
 }
 pack(torso)
 // Sculpted fringe and rounded chibi head
 box(head,skin,0,0,0,1.033,.953,.91,.377)
 ball(head,hair,0,.172,-.114,.579,.53,.527)
 for(let k of [-1,1]){
  ball(head,skin,k*.501,-.088,.002,.086,.121,.1)
  ball(head,0xf48674,k*.291,-.168,.416,.082,.041,.027).rotation.y=k*.42
  ball(head,hair,k*.454,.162,.109,.095,.271,.181).rotation.z=-k*.138
  if(bob){
   ball(head,hair,.446*k,-.008,-.126,.149,.452,.321)
   if(bun)ball(head,hair,k*.4,.007,.303,.073,.224,.084).rotation.z=k*.143
  }
  ball(eyes,ink,k*.207,0,.449,.041,.078,.026)
  ball(eyes,white,k*.207+.01,.029,.472,.012)
  if(specs)ring(head,0x323049,.215*k,-.048,.476,.158,.021)
  if(id===5||id===9){
    ball(head,hair,k*.509,.013,-.254,.204,.217,.232)
    ball(head,yellow,k*.55,.164,-.152,.065)
  }
 }
 if(specs)box(head,ink,0,-.039,.479,.104,.026,.035)
 for(let j=0;j<5;j++){
  const X=(j-2)*.185,tilt=(bob?-.42:.52)
  let lock=ball(head,hair,X,.366+cos(j*1.6+id)*.045,.309-.343*X*X,.162,.258+sin(j+id)*.041,.164)
  lock.rotation.z=tilt-X*.3
 }
 if(bun||id===7){
  ball(head,id===1?yellow:0xf66248,0,.522,-.25,.223,.162,.235)
  ball(head,hair,.01,.633,-.296,.259,.242,.248)
 }
 if(!bob&&id){
  for(let j=0;j<3;j++)ball(head,hair,(j-1)*.172,.565+.039*j,-.015,.123,.183,.13).rotation.z=-.69
 }
 if(hat){
  ball(head,0xffbf39,0,.502,-.056,.601,.287,.521)
  ball(head,0xf37927,0,.468,-.026,.63,.132,.553)
  ball(head,yellow,0,.786,-.04,.073)
  box(head,white,0,.493,.531,.194,.123,.051,.022)
 }
 if(id%6===0&&id){
  ring(head,navy,0,.157,0,.562,.041)
  for(let k of [-1,1]){
   ball(head,navy,k*.555,-.055,.041,.133,.185,.179)
   ball(head,yellow,k*.625,-.051,.041,.081,.118,.121)
  }
 }
 pack(head);pack(eyes)
 const smile=group(skull,0,-.203,.459)
 for(let k of [-1,1])limb(smile,ink,[0,0,0],[k*.061,.026,0],.015)
 const mouth=ball(skull,ink,0,-.197,.462,.046,.062,.024)
 let arms=[],legs=[]
 for(let k of [-1,1]){
  arms.push([cyl(body,shirt,0,0,0,.123,1,.104,12),ball(body,shirt,0,0,0,.106),cyl(body,skin,0,0,0,.084,1,.084,12),ball(body,skin,0,0,0,.107,.107,.115)])
  legs.push([cyl(root,pants,0,0,0,.128,1,.107,12),cyl(root,pants,0,0,0,.111,1,.098,12),box(root,id?white:navy,0,.109,0,.228,.191,.371,.092)])
 }
 const phone=group(body);box(phone,navy,0,0,0,.221,.377,.043,.021);box(phone,0x59d7fb,0,0,-.025,.189,.31,.013);ball(phone,metal,.066,.131,.03,.023)
 const mug=cup(body,0,0,0,id%2?0xffce58:white)
 const gear=id?accessories(body,id):null
 function animate(t,a,sitting,pace=0,carry=false){
  gear?.clear()
  const dining=a==='eat',note=['listen','lamp','read'].includes(a),slack=a==='slack'
  const bite=(1+sin(t*3.8))*.5
  let walking=pace>0,work=a==='work',nap=a==='sleep',talk=a==='talk'||a==='help'||a==='chat',joy=a==='joy'||a==='highfive',stretch=a==='stretch',up=stretch||joy
  const speed=sin(t*12),s=sin(t*3.3+id),b=sin(t*8),f=cos(t*12)
  const y=sitting?(a==='relax'?.645:.751):.847+(walking?.042*Math.abs(f):joy?.27*Math.abs(b):0)
  const typing=(work&&sitting)||a==='type'||a==='gaming'
  body.position.set(0,y,nap?-.054:0);body.rotation.x=nap?.527:typing?.098+sin(t*4)*.024:walking?.132:.023*s
  body.rotation.z=stretch?.158*sin(t*2):walking?.06*speed:.024*s
  body.scale.y=1+.009*s
  if(a==='relax')body.rotation.x=-.31
  if(a==='wash'||a==='water')body.rotation.x=.246
  skull.position.set(0,1.115+.016*s+(talk?.027*b:0),0)
  skull.rotation.set(nap?.46:a==='phone'?.387:typing?.124+s*.053:a==='coffee'?-.183:talk?.107*b:stretch?-.245:.048*s,
    nap?.47:typing?-.162+.103*sin(t*1.73):walking?.045*s:.186*sin(t*1.63),
    nap?.34:a==='angry'?.147*b:-.061*s)
  if(note||dining||slack||a==='wash')skull.rotation.x=.258+.053*s
  if(a==='listen')skull.rotation.y=-.54+.2*s
  if(a==='present')skull.rotation.y=.59*s
  if(a==='argue'){
    body.rotation.x=.13+.12*b
    skull.rotation.set(.08*b,.15*s,.105*b)
    gear.show('rage',.52,1.82+.095*s,.15,.05,-.36,.23*b)
  }
  if(a==='whisper'||a==='peek'){
   body.rotation.x=.164
   skull.rotation.y=(a==='peek'?.82:.38)*sin(t*3.8)
   skull.rotation.z=.078*s
  }
  if(a==='shy'||a==='gift'){
   skull.rotation.z=(a==='shy'?-.24:.1)+.045*s
   skull.rotation.x=a==='shy'?.258+.068*s:-.087
   gear.show('heart',.195*s,2.18+.098*s,.08,-.16,s*.27,.105*b)
  }
  if(a==='agree')skull.rotation.x=.213+.186*sin(t*5)
  eyes.position.y=-.056;eyes.scale.y=nap||a==='relax'||(t+id*2)%3.5<.125||joy?.104:1
  mouth.visible=((talk||a==='present'||a==='raise')&&b>-.4)||(dining&&bite>.72)||a==='angry'||stretch;smile.visible=!mouth.visible;smile.rotation.z=a==='angry'||a==='cry'?pi:0
  if(a==='argue'||a==='whisper'||a==='shy'){mouth.visible=b>.04;smile.visible=!mouth.visible}
  if(a==='argue'){eyes.scale.y=.55;smile.rotation.z=pi}
  phone.visible=a==='phone'||slack||a==='calling';mug.visible=a==='coffee'
  for(let j=0;j<2;j++){
   const k=j*2-1
   const [thigh,calf,foot]=legs[j]
   const lift=walking?.18*Math.max(0,k*f):0,step=walking?k*speed*.352:0
   const knee=sitting?.381:.454+lift*.66
   const nz=sitting?.393:step*.42+.057+lift*.79
   link(thigh,k*.163,y+.06,0,k*.163,knee,nz)
   link(calf,k*.163,knee,nz,k*.163,.127+lift,sitting?.477:step)
   foot.position.set(k*.163,.134+lift,sitting?.545:step+.044);foot.rotation.x=step*.56
   const [sleeve,elbow,wrist,hand]=arms[j]
   let X=.394*k,Y=.043+.024*s,Z=.153-(walking?k*speed*.426:0)
   if(typing){X=k*.22;Y=.369+sin(t*19+k)*.045;Z=.689+.056*sin(t*9+k)}
   if(nap){X=.29*k;Y=.478;Z=.312}
   if(up||(a==='wave'&&j)){X=k*(.698+.105*sin(t*10));Y=1.16+(stretch?.172:.118*b);Z=.176}
   if(a==='highfive'){X=k*.282;Y=.824+.114*b;Z=.442+.162*b}
   if(talk&&(j||s>0)){X=k*(.506+.146*s);Y=.558+.19*sin(t*7+k);Z=.411}
   if(a==='phone'){X=k*.127;Y=.519+.027*s;Z=.542;phone.position.set(0,Y+.116,Z+.048);phone.rotation.x=.31}
   if(a==='coffee'&&j){X=.309;Y=.685+.126*s;Z=.585;mug.position.set(X-.088,Y-.043,Z);mug.rotation.x=-.13*s}
   if(a==='argue'){X=k*(.406+.12*s);Y=j?.74+.244*b:.38;Z=j?.58+.16*b:.222}
   if(a==='gift'){X=k*.257;Y=.484+.045*s;Z=.587+.095*s;if(j)gear.show('gift',0,Y,Z)}
   if(a==='shy'){X=k*.337;Y=.815+.063*s;Z=.498}
   if(a==='agree'&&j){X=.086*k;Y=.433+.076*b;Z=.69}
   if(a==='whisper'&&j){X=.218;Y=.86+.035*s;Z=.559}
   if(a==='peek'&&!j){X=-.34;Y=1.386+.073*s;Z=.543}
   if(a==='angry'){X=k*.45;Y=.287+.087*b;Z=.317}
   if(typing&&!sitting){Y=.128+.04*sin(t*18+k);Z=.582;X=k*.215}
   if(carry&&!j){X=-.506;Y=.038;Z=-.05+(walking?.171*speed:0);gear.show('bag',X,Y,Z,.144*speed)}
   if(a==='in'||a==='out'){
    if(j){X=.155;Y=.638+.095*b;Z=.614+.098*s;gear.show('card',X,Y,Z+.074,0,.25,-.093)}
   }
   if(dining){
    X=j?.178-.015*bite:-.188;Y=j?.602+.303*bite:.418+.021*s;Z=j?.715-.176*bite:.627
    if(j)gear.show('chop',X,Y,Z,0,.18,s*.142)
    else gear.show('bowl',X,Y,Z)
   }
   if(note){X=.265*k;Y=.579+.027*b;Z=.534;if(j)gear.show('book',0,Y,Z,-.53,.07*s)}
   if(a==='present'||a==='raise'||a==='brief'){
    if(j){X=.461+.145*s;Y=a==='raise'?1.415+.118*b:.829+.167*s;Z=a==='raise'?.147:.557;gear.show('pen',X,Y,Z,0,0,s*.46)}
    else{X=-.328;Y=.363;Z=.405}
   }
   if(slack){X=k*.233;Y=.534+.041*s;Z=.662;phone.position.set(0,Y+.077,Z);phone.rotation.set(.231,0,1.57)}
   else if(a==='phone')phone.rotation.z=0
   if(a==='wash'){X=.078*k+.048*sin(t*13);Y=.311+.039*sin(t*15+k);Z=.714+.065*sin(t*11+k);if(j)gear.show('wash',0,Y,Z,0,t*3)}
   if(a==='water'){X=.193*k;Y=.587+.027*s;Z=.454;if(j)gear.show('can',0,Y,Z,.834+.22*s)}
   if(a==='calling'&&j){X=.59;Y=.804+.044*s;Z=.145;phone.position.set(X-.031,Y+.135,Z+.022);phone.rotation.set(-.22,1.48,.031)}
   if(a==='football'){X=k*(.395+.064*b);Y=.22+.079*s;Z=.656+.112*sin(k*t*11)}
   if(a==='write'&&j){X=.168+.313*s;Y=.554+.158*b;Z=.7;gear.show('pen',X,Y,Z)}
   if(a==='snack'&&j){X=.245;Y=.513+.298*bite;Z=.536;gear.show('snack',X,Y,Z)}
   if(a==='touch'||a==='fetch'||a==='pour'){X=k*.201;Y=.409+.105*s;Z=.593+.073*b}
   if(a==='relax'){X=k*.25;Y=.214;Z=.34}
   const ex=.42*k+X*.238,ey=.242+Y*.349,ez=Z*.41-.026
   link(sleeve,k*.253,.531,0,ex,ey,ez);elbow.position.set(ex,ey,ez);link(wrist,ex,ey,ez,X,Y,Z);hand.position.set(X,Y,Z)
  }
  blob.material.opacity=joy?.26:.47
 }
 return {root,animate}
}
export function kitten(p){
 const g=group(p),head=group(g,0,.512,.279),ginger=0xff982a
 shade(g,0,0,.95,1.34,.071)
 ball(g,ginger,0,.349,-.103,.261,.246,.429)
 box(head,ginger,0,0,0,.702,.547,.546,.217)
 ball(head,white,0,-.086,.187,.27,.171,.128)
 for(let k of [-1,1]){
  cyl(head,ginger,.218*k,.282,0,.01,.284,.146,4).rotation.z=-.238*k
  cyl(head,0xf47969,.218*k,.262,.043,.01,.184,.114,4).rotation.z=-.238*k
  ball(head,navy,k*.139,-.01,.294,.033,.051,.018);ball(g,white,k*.173,.157,.139,.099,.15,.098)
  for(let i=0;i<2;i++)limb(head,navy,[k*.21,-.093-i*.04,.27],[k*.384,-.081-i*.07,.248],.008)
 }
 ball(head,0xae5143,0,-.093,.319,.033,.021,.014)
 for(let k=-1;k<2;k++)ball(head,0xcb6427,.087*k,.207,.201,.026,.088,.044)
 const tail=group(g,0,.397,-.394)
 for(let i=0;i<6;i++)ball(tail,i>4?white:i%2?0xf37b21:ginger,0,i*.095,-.135-.171*sin(i*.47),.087,.121,.087)
 const legs=[]
 for(let i=0;i<4;i++)legs.push(ball(g,white,i%2?.142:-.142,.139,i<2?-.312:.127,.093,.129,.095))
 return {root:g,animate(t,w){
  head.rotation.y=sin(t*2)*.317;head.rotation.z=cos(t*1.5)*.134;tail.rotation.z=sin(t*4)*.714
  legs.forEach((m,i)=>{m.position.z=(i<2?-.312:.127)+(w?.127*sin(t*12+(i===0||i===3?0:pi)):0)})
 }}
}
