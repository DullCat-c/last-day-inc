import {group,box,cyl,ball,limb,paint,plane,shade,pack,plant,cup,books,navy,white,wood,dark,yellow,metal} from './parts.js'
import {chairs} from './routine.js'
const green=0x42ab99,sky=0x9ce3ef,red=0xf47354
function label(p,x,y,z,w,h,s,color='#244264',bg='#fff5d4'){
 const m=paint(384,112,(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H)
  c.font='900 78px Microsoft YaHei';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,W/2,H/2+3,W-23)
 })
 plane(p,m,x,y,z,w,h)
}
export function annex(p){
 const a=group(p)
 // The reader and the door each have a live two-state light.
 const reader=group(a,6.89,0,-3.76,-.97)
 shade(reader,0,0,1.26,.93)
 box(reader,navy,0,.084,0,.714,.146,.607,.062)
 box(reader,green,0,.907,0,.433,1.64,.384,.067)
 box(reader,yellow,0,1.641,0,.838,1.07,.423,.091)
 box(reader,navy,0,1.681,.216,.729,.89,.054,.041)
 box(reader,sky,0,1.784,.257,.527,.389,.033,.025)
 label(reader,0,1.8,.279,.511,.245,'打卡','#14496a','#c2f9f4')
 for(let k=0;k<3;k++)box(reader,white,.146*(k-1),1.438,.26,.093,.074,.019)
 const beep=group(p,6.89,0,-3.76,-.97)
 box(beep,0x43ff90,0,2.214,0,.522,.152,.275,.047)
 // Water basin, mirror, soap, paper towel and an enclosed WC.
 const door=group(a,10.35,0,-4.933)
 box(door,navy,0,1.48,0,1.875,2.96,.2,.054)
 box(door,0x619bb4,0,1.416,.124,1.68,2.799,.113,.047)
 box(door,0x8ac5d3,0,1.447,.198,1.46,2.576,.064,.047)
 box(door,white,0,2.127,.27,1.101,.663,.111,.056)
 label(door,0,2.158,.335,1.03,.523,'WC')
 box(door,yellow,.537,1.16,.328,.281,.071,.143,.029)
 box(door,navy,0,3.343,.026,1.454,.456,.17,.061)
 const vacant=group(p),occupied=group(p)
 label(vacant,10.35,3.345,-4.8,1.257,.324,'空 闲','#ffffff','#269577')
 label(occupied,10.35,3.345,-4.8,1.257,.324,'使用中','#ffffff','#de6240')
 box(a,0x6ebcbc,8.561,.491,-4.619,1.49,.981,.812,.047)
 box(a,white,8.561,1.014,-4.566,1.594,.196,1.051,.072)
 box(a,sky,8.676,1.118,-4.48,.882,.057,.602,.034)
 box(a,white,8.554,2.138,-5.016,1.386,1.416,.138,.067)
 box(a,sky,8.554,2.138,-4.939,1.246,1.285,.059,.057)
 box(a,white,8.67,2.132,-4.9,.142,1.138,.015).rotation.z=-.38
 box(a,white,8.85,2.277,-4.9,.057,.836,.015).rotation.z=-.38
 cyl(a,metal,8.703,1.33,-4.811,.058,.411)
 box(a,metal,8.703,1.539,-4.687,.112,.097,.307,.04)
 cyl(a,0xf6896b,8.012,1.293,-4.634,.115,.336)
 box(a,white,8.039,1.5,-4.627,.171,.089,.056)
 // A shared meeting and lunch table on a woven indigo rug.
 box(a,0x598bab,8.518,.018,1.393,4.736,.029,4.415)
 box(a,0x91c8d4,8.518,.038,1.393,4.578,.013,4.257)
 for(let k of [-1,1])for(let n=0;n<2;n++)box(a,white,8.518,.049,1.393+k*(1.89-.105*n),4.55,.01,n?.039:.063)
 shade(a,8.5,1.39,4.22,2.761,.067)
 for(let k of [-1,1]){
  box(a,0x70513e,8.489+1.215*k,.508,1.361,.173,.873,1.031,.035)
  box(a,0x3f5971,8.489+1.215*k,.124,1.361,.334,.143,1.269,.043)
 }
 box(a,0xc97a45,8.494,.929,1.373,3.477,.19,1.518,.088)
 box(a,0xffdea0,8.494,1.035,1.373,3.493,.101,1.526,.051)
 box(a,green,8.49,1.1,1.37,3.375,.012,.266)
 plant(a,8.536,1.128,1.326,.318,white,1)
 books(a,9.803,1.129,1.406,2,false)
 cup(a,7.129,1.121,1.357,green)
 for(let [i,h] of chairs.entries()){
  let t=group(a,h.x,.046,h.z,h.rot),c=i%2?0xffa54e:green
  shade(t,0,0,1.39,1.36,.019)
  for(let k of [-1,1])for(let j of [-1,1])limb(t,dark,[.261*k,.601,.242*j],[.339*k,0,.309*j],.04)
  box(t,c,0,.571,.009,.903,.167,.838,.075)
  box(t,c,0,.845,-.353,.893,.581,.125,.058)
  box(t,0xfff0c1,0,.891,-.425,.169,.062,.032,.011)
 }
 // Marker pad for the rotating meeting host.
 const pad=group(a,10.913,0,1.279,-.81)
 for(let i of [-1,1])limb(pad,metal,[.54*i,.03,0],[.47*i,1.76,0],.046)
 box(pad,navy,0,1.392,0,1.654,1.488,.138,.061)
 box(pad,white,0,1.392,.09,1.534,1.378,.042)
 for(let i=0;i<4;i++)box(pad,i%2?green:yellow,-.51+.319*i,1.058+.078*i,.13,.166,.388+i*.156,.025)
 box(pad,red,.41,1.826,.14,.33,.239,.029).rotation.z=.13
 plant(a,10.969,0,4.475,.931,yellow)
 pack(a)
 return (flash,busy)=>{beep.visible=flash;vacant.visible=!busy;occupied.visible=busy}
}
export function activeDecor(parent,kind,index){
 const fx=group(parent)
 if(index===21){
  ball(fx,yellow,0,1.27,-.18,.091)
 }else if(kind==='game'){
  for(let i=0;i<3;i++)box(fx,i===1?0xff4264:0x97ff6b,(i-1)*.218,1.371,.571,.139,.131,.04)
 }else if(kind==='light'){
  ball(fx,0xffee91,0,1.589,0,.322,.242,.324)
  for(let k of [-1,1])for(let j=0;j<3;j++)box(fx,yellow,k*.665,1.799+.291*j,0,.21,.055,.066).rotation.z=k*(j-1)*.68
 }else if(kind==='coffee'){
  for(let i=0;i<3;i++)ball(fx,white,.046*i,1.281+i*.058,.581,.039)
 }else if(kind==='board'||kind==='screen'){
  for(let i=0;i<3;i++)box(fx,red,-.463+i*.284,1.76-i%2*.14,.164,.219,.211,.03).rotation.z=.13*i
 }else if(kind==='fridge'){
  box(fx,navy,0,1.612,.65,1,.658,.064)
  for(let i=0;i<4;i++)cyl(fx,[red,sky,white,yellow][i],-.339+i*.228,1.61,.74,.086,.302)
  box(fx,0xbee5dc,.521,1.62,1.118,.125,.717,1.025,.044)
 }else if(kind==='plant'){
  for(let i=0;i<4;i++)ball(fx,0x57b7ff,.154*(i-1.5),.715+.11*(i%2),.305,.038,.076,.039)
 }else if(index===30){
  box(fx,0x57ef89,0,2.469,.473,.81,.093,.049)
 }else if(kind==='desk'){
  box(fx,navy,0,1.223,0,1.273,.725,.061,.023)
  box(fx,sky,0,1.223,.046,1.181,.648,.012)
  for(let i=0;i<4;i++)box(fx,white,-.083,1.041+i*.113,.072,.64+.17*sinIndex(i),.037,.012)
 }
 pack(fx);fx.visible=false
 return fx
}
const sinIndex=i=>Math.sin(i*7)
