import {group,box,cyl,ball,ring,limb,paint,plane,shade,pack,plant,cup,books,navy,white,wood,dark,green,yellow,metal} from './parts.js'
const pi=Math.PI,oak=0xffcd8a,teal=0x46b5ad,sky=0x81cedb
export const seat=i=>({x:[-2.79,-.59,1.96,4.16][i%4],z:i<4?-1.72:1.52})
function windows(p,x,w,n){
 const a=group(p,x,2.4,.04)
 const city=paint(1024,320,(c,w,h)=>{
  let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#83d7ff');grad.addColorStop(.8,'#e2f6ff');c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<9;i++){
   c.fillStyle='#ffffffbd';c.beginPath();c.ellipse(i*147,40+Math.sin(i*542)*45,53,15,0,0,pi*2);c.fill()
  }
  for(let i=0;i<22;i++){
   const x=i*52-18,b=95+(Math.cos(i*583)+1)*75
   c.fillStyle=['#acd9ef','#c1e1f3','#95cbeb'][i%3];c.fillRect(x,b,62,240)
   c.fillStyle='#ffffff60';c.fillRect(x,b,8,240)
   for(let j=0;j<3;j++)for(let k=0;k<9;k++)c.fillRect(x+16+j*13,b+14+k*25,8,13)
  }
  c.fillStyle='#faffff50'
  for(let x of [10,100,430,510,810]){c.beginPath();c.moveTo(x,0);c.lineTo(x+50,0);c.lineTo(x-100,h);c.lineTo(x-150,h);c.fill()}
 })
 plane(a,city,0,0,.015,w,2.38)
 for(let i=0;i<=n;i++)box(a,white,-w/2+i*w/n,0,.055,.105,2.46,.18,.018)
 for(let i of [-1.18,.75,1.17])box(a,white,0,i,.08,w+.12,.09,.16,.016)
 box(a,oak,0,-1.23,.145,w+.26,.12,.47,.025)
 for(let i=0;i<4;i++)box(a,0xfff0c7,0,1.16-i*.135,.22,w+.24,.098,.19,.018).rotation.x=-.28
 limb(a,dark,[w/2-.18,.7,.24],[w/2-.18,-.2,.24],.013);ball(a,wood,w/2-.18,-.21,.24,.05,.09,.05)
}
function cupboard(p,x,y,z,w,h,d,doors=3){
 box(p,0xaf7647,x,y+h/2,z,w-.1,h,d-.06,.04)
 box(p,oak,x,y+h-.04,z,w,.1,d,.027)
 for(let i=0;i<doors;i++){
  const X=x-w/2+(i+.5)*w/doors
  box(p,0xffe1aa,X,y+h*.476,z+d*.5,w/doors-.036,h-.14,.068,.019)
  box(p,dark,X,y+h*.76,z+d*.5+.06,.21,.045,.058,.018)
 }
}
export function prop(p,kind,x,z,idx=0,angle=0){
 const g=group(p,x,0,z,angle),c=[teal,0xff8b58,0x7c99e3,0xf6b739][idx%4]
 if(kind==='plant'){
  if(idx===1){
   shade(g,0,0,1.08,.82)
   cyl(g,0xde7850,0,.25,0,.346,.51,.24)
   cyl(g,0x935036,0,.51,0,.31,.04)
   box(g,green,0,1.034,0,.38,1.199,.399,.177)
   for(const k of [-1,1]){
    box(g,green,k*.247,1+k*.11,0,.39,.194,.212,.09)
    box(g,0x4aa66a,k*.398,1.155+k*.11,0,.183,.498,.203,.084)
   }
   ball(g,0xf1717b,.079,1.638,.044,.125)
  }else{
   plant(g,0,0,0,idx===2?1.21:1,idx%2?c:white)
   if(idx===3)for(let k of [-1,1])plant(g,.349*k,0,.184,.498,white,1)
  }
 }
 if(kind==='sofa'){
  shade(g,0,0,3.6,1.95)
  for(let k of [-1,1])for(let j of [-1,1])cyl(g,dark,k*1.17,.14,.38*j,.075,.26)
  box(g,0x237a80,0,.39,0,2.96,.39,1.17,.145)
  box(g,c,0,.91,-.42,2.94,1.01,.39,.145)
  for(let k of [-1,1]){
   box(g,c,1.35*k,.69,.015,.36,.76,1.24,.14)
   box(g,c,.59*k,.61,.14,1.16,.27,.94,.11)
   box(g,c,.59*k,1,-.265,1.16,.79,.29,.12).rotation.x=-.14
   let a=box(g,k>0?white:yellow,.93*k,1,.075,.54,.57,.26,.105);a.rotation.z=k*-.24;a.rotation.x=-.24
  }
 }
 if(kind==='coffee'){
  shade(g,0,0,1.1,1);box(g,navy,0,.43,0,.79,.83,.66,.087);box(g,metal,0,.45,.29,.71,.69,.185,.05)
  box(g,navy,0,.374,.39,.58,.47,.06);box(g,0xd4dbe0,0,.13,.492,.69,.065,.36,.025)
  box(g,idx%2?c:0x344659,0,.707,.465,.74,.23,.32,.035)
  cyl(g,0x573d32,0,.94,-.05,.244,.24,.17);cyl(g,navy,0,1.064,-.05,.26,.052)
  for(let i=0;i<3;i++)ball(g,[0x90e1c2,white,yellow][i],-.17+.17*i,.73,.631,.04,.04,.02)
  cup(g,0,.17,.5)
 }
 if(kind==='fridge'){
  shade(g,0,0,1.9,1.35);box(g,white,0,1,0,1.19,2,.95,.123)
  for(let k of [1,-1]){
   box(g,idx?c:0xbadfdc,0,k>0?1.62:.636,.48,1.17,k>0?.729:1.18,.16,.073)
   box(g,white,-.435,k>0?1.55:.969,.612,.077,.354,.102,.031)
  }
  box(g,0xffdf6e,.213,1.612,.567,.321,.311,.024).rotation.z=.147;ball(g,0xf06c41,.2,1.74,.59,.05,.05,.022)
 }
 if(kind==='shelf'){
  shade(g,0,0,2.53,1.13);box(g,0xa36339,0,1,-.28,2.21,2,.1)
  for(let i of [-1,1])box(g,wood,i*1.06,1,0,.108,2,.69,.028)
  for(let i=0;i<4;i++)box(g,oak,0,.063+i*.65,0,2.24,.118,.75,.02)
  books(g,-.854,.124,0,7);books(g,.43,.124,0,4,false)
  books(g,-.53,.78,0,3,false);books(g,-.051,.78,0,6)
  books(g,-.85,1.43,0,4)
  for(let i of [0,.59]){
    box(g,i?0xffce71:0x77c2c5,i+.072,1.67,0,.534,.454,.514,.03);box(g,white,i+.072,1.7,.265,.2,.086,.018)
  }
  plant(g,-.62,2.074,0,.51,white,1);books(g,.432,2.075,0,2,false)
 }
 if(kind==='screen'||kind==='board'){
  for(let k of [-1,1]){
   box(g,navy,.8*k,.069,0,.12,.117,.69,.037);box(g,metal,.8*k,.56,0,.066,1,.068)
   shade(g,.8*k,0,.38,1)
  }
  box(g,navy,0,1.44,0,2.2,1.41,.128,.061);box(g,kind==='board'?white:c,0,1.44,.064,2.073,1.28,.039)
  for(let i=0;i<5;i++)box(g,kind==='board'?c:white,i*.316-.61,1.095+i*.069,.108,.18,.319+i*.138,.023)
 }
 if(kind==='game'&&idx===21){
  shade(g,0,0,1.58,1.68)
  for(let k of [-1,1])for(let j of [-1,1])box(g,navy,.48*k,.412,j*.58,.135,.874,.135)
  box(g,wood,0,.936,0,1.231,.28,1.5,.046)
  box(g,green,0,1.087,0,1.132,.04,1.388)
  for(let i=0;i<4;i++){
   const z=(i-1.5)*.308
   limb(g,metal,[-.762,1.2,z],[.762,1.2,z],.022)
   for(let k of [-1,1])box(g,i%2?sky:0xff6644,k*.241,1.21,z,.085,.168,.087)
  }
  ball(g,white,.12,1.18,.134,.07)
 }else if(kind==='game'){
  shade(g,0,0,1.54,1.25)
  box(g,c,0,1,0,1.15,2,.91,.069);box(g,navy,0,1.33,.46,1,.771,.057,.032)
  box(g,0x426b91,0,1.33,.5,.87,.64,.03)
  for(let j=0;j<7;j++)box(g,0xffea74,(j%3)*.153-.167,1.25+Math.sin(j*43)*.12,.546,.08,.08,.017)
  box(g,yellow,0,1.88,.46,1.18,.29,.4,.055);box(g,c,0,.896,.44,1.15,.18,.84,.039)
  for(let j=0;j<3;j++)ball(g,j===0?0xed5543:yellow,-.34+j*.31,1,.7,.088,j?.04:.152,.088)
 }
 if(kind==='light'){
  shade(g,0,0,1,.88);cyl(g,navy,0,.055,0,.35,.11);cyl(g,wood,0,.92,0,.046,1.78);cyl(g,idx?c:0xffcf64,0,1.95,0,.283,.57,.52)
  ball(g,white,0,1.69,0,.238,.14,.238)
 }
 if(kind==='desk'&&idx===30){
  shade(g,0,0,1.821,1.51)
  box(g,c,0,1.238,-.389,1.482,2.476,.147,.076)
  for(let k of [-1,1])box(g,c,k*.701,1.239,0,.099,2.478,.825,.048)
  box(g,navy,0,2.473,0,1.593,.183,.925,.064)
  box(g,white,0,2.336,.378,.871,.104,.083,.04)
  box(g,navy,0,1.47,-.278,.477,.656,.108)
  box(g,sky,0,1.577,-.217,.322,.287,.037)
 }else if(kind==='desk'){
  shade(g,0,0,2.14,1.6);cupboard(g,0,0,0,1.8,.87,1,2);books(g,-.5,.884,0,3,false);plant(g,.51,.88,0,.45,c,1)
  box(g,metal,0,.92,.298,.704,.063,.298,.023)
  if(idx===29)for(let k of [-1,1]){
    box(g,navy,k*.36,1.28,-.18,.716,.605,.095,.036)
    box(g,sky,k*.36,1.28,-.128,.631,.516,.018)
  }
 }
 return g
}
function clock(p,x,y){
 const g=group(p,x,y,.086)
 cyl(g,navy,0,0,0,.523,.148,.523,40).rotation.x=pi/2
 cyl(g,white,0,0,.078,.46,.03,.46,40).rotation.x=pi/2
 for(let j=0;j<12;j++){let a=j*pi/6;box(g,navy,.384*Math.sin(a),.384*Math.cos(a),.101,.032,.078,.02).rotation.z=-a}
 const hands=[group(g),group(g)]
 limb(hands[0],navy,[0,0,.12],[0,.241,.12],.025);limb(hands[1],navy,[0,0,.125],[0,.327,.125],.022)
 hands.forEach(pack)
 ball(g,0xef6e39,0,0,.142,.053)
 return hands
}
function wall(p,x,z,w,a,color){
 const g=group(p,x,0,z,a)
 box(g,0x336f82,0,1.94,-.18,w+.32,4.08,.38,.066)
 box(g,color,0,1.984,-.041,w+.11,3.93,.124)
 box(g,0x69b3b3,0,.52,.036,w+.05,1.04,.09)
 for(let i=0;i<w;i++)box(g,0x449c9e,-w/2+i+.5,.5,.086,.028,1,.02)
 box(g,white,0,1.025,.106,w+.06,.1,.146,.02)
 box(g,0x439794,0,.097,.119,w+.06,.193,.179,.026)
 box(g,0x8cd4d2,0,3.984,-.17,w+.38,.136,.484,.04)
 return g
}
export function room(p,v){
 const colors=[0xffefd3,0xffe4b6,0xf8d9c9,0xbee5df,0xfff1c4,0xe3d6ed,0xbdddf1,0xffeddc]
 const floor=group(p)
 box(floor,0x244463,2,-.56,0,19.54,.4,10.98,.16)
 box(floor,0x59839b,2,-.35,0,19.65,.464,11.06,.138)
 box(floor,0xffd69b,2,-.126,0,19.64,.25,11.054,.083)
 box(floor,0xdaa66e,2,-.02,0,19.5,.04,10.9)
 for(let i=0;i<19;i++){
  let left=-7.734
  while(left<11.73){
   let w=Math.min(11.735-left,left< -7.73?1.37+(i*19%8)*.347:3.33)
   box(floor,[0xffdda9,0xffdfa8,0xffe3af,0xffd8a3,0xffe1ac][Math.floor((i+left*143+2000)%5)],left+w/2,.001,i*.57-5.13,w-.012,.01,.559)
   left+=w
  }
 }
 pack(floor).children.at(-1).castShadow=false
 const a=group(p),back=wall(a,2,-5.16,19,0,v.theme===9?0xffdfc8:colors[v.theme]||colors[0]),left=wall(a,-7.38,0,10.36,pi/2,0xfff4db)
 windows(left,-.48,8.4,4);windows(back,-6.68,4.5,2)
 for(let k=0;k<3;k++)plant(left,-3.6+k*2.73,1.236,.375,.385,[yellow,teal,white][k],1)
 const hands=clock(back,1.376,2.98)
 const sign=paint(1000,300,(ctx,w,h)=>{
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='1000 190px Microsoft YaHei'
   ctx.lineWidth=8;ctx.lineJoin='round'
   for(let i=0;i<2;i++){
    ctx.fillStyle=ctx.strokeStyle=i?'#245570':'#e9ad70';ctx.strokeText(v.company,w/2,154-i*11,970);ctx.fillText(v.company,w/2,154-i*11,970)
   }
 })
 plane(back,sign,-1.09,2.675,.136,3.71,1.16)
 const badge=group(back,-3.47,2.63,.12,.09)
 box(badge,navy,0,0,.01,1.014,.824,.154,.114)
 box(badge,yellow,0,.04,.102,.966,.786,.162,.117)
 for(let i of [-1,1]){
   ball(badge,navy,.192*i,.085,.194,.046,.09,.03)
   ball(badge,0xff8845,.318*i,-.039,.2,.069,.036,.02)
 }
 box(badge,navy,0,-.083,.19,.142,.042,.018,.016)
 box(badge,navy,0,.459,0,.43,.16,.15,.069);box(badge,wood,0,.43,.054,.28,.085,.15)
 const door=group(back,3.85,0,.14)
 box(door,0x92634b,0,1.49,0,1.92,3,.18,.063)
 box(door,0x398388,0,1.429,.101,1.686,2.832,.104,.028)
 box(door,0x90d7dc,0,1.92,.173,1.204,1.224,.055,.043)
 box(door,white,0,1.936,.222,.7,.304,.059,.021)
 box(door,0xffb237,-.552,1.039,.27,.34,.072,.14,.037)
 box(door,navy,0,3.24,0,.943,.32,.2,.045)
 box(door,0x86efbc,0,3.24,.111,.779,.199,.037,.01)
 box(a,0x449e98,5.84,.019,-4.17,2.1,.032,1.24,.024)
 for(let k=0;k<3;k++)box(a,0xffeab4,5.09+k*.19,.042,-4.17,.068,.012,1)
 // Break room and kitchen
 prop(a,'shelf',-6.41,-3.86,0,pi*.5)
 prop(a,'fridge',-4.64,-4.39)
 cupboard(a,-1.4,.03,-4.47,5.01,1,.91,6)
 const coffee=prop(a,'coffee',-.26,-4.52);coffee.position.y=1.043
 for(let j=0;j<3;j++)cup(a,-2.78+j*.45,1.057,-4.29,[teal,yellow,white][j])
 plant(a,-3.4,1.05,-4.54,.59,white,1)
 const water=group(a,1.77,0,-4.44)
 box(water,white,0,.724,0,.796,1.427,.767,.085);box(water,navy,0,1.02,.383,.63,.464,.06,.028)
 for(let k of [-1,1])box(water,k>0?sky:0xff764d,k*.127,1.147,.455,.117,.117,.14,.024)
 cyl(water,0x55b3e9,0,1.88,0,.318,.671);ball(water,0x64bbf3,0,2.177,0,.318,.172,.318)
 cyl(water,0x2d94c5,0,1.552,0,.219,.178)
 for(let k=0;k<2;k++)cyl(water,0x9addfa,0,1.73+k*.283,0,.331,.042)
 prop(a,'shelf',3.45,-4.515)
 // lounge
 box(a,0xe88b49,-5.64,.021,-.53,3.16,.031,3.96,.04)
 box(a,0xffb75c,-5.64,.041,-.53,3.045,.015,3.826)
 for(let k of [-1,1])box(a,0xffedbb,-5.644,.052,-.53+1.686*k,2.97,.012,.099)
 prop(a,'sofa',-6.525,-.51,0,pi*.5)
 prop(a,'light',-6.71,1.626)
 let table=group(a,-4.93,0,-.505)
 shade(table,0,0,1.653,1.754,.063)
 for(let k=0;k<3;k++)limb(table,dark,[0,.58,0],[Math.sin(2.094*k)*.448,.048,Math.cos(2.094*k)*.448],.058)
 cyl(table,oak,0,.612,0,.637,.127,.637,32)
 cup(table,.273,.682,.082,white);plant(table,-.206,.685,-.08,.372,white,1)
 prop(a,'shelf',-6.902,3.335,0,pi*.5)
 plant(a,-6.63,0,4.834,1.064,yellow)
 plant(a,7.496,0,-4.618,.69,white)
 plant(a,5.974,0,4.834,.822,teal)
 const pr=group(a,7.277,0,4.774,-.26)
 cupboard(pr,0,.02,0,1.306,.741,.823,2)
 box(pr,white,0,1.068,0,1.104,.62,.82,.076);box(pr,navy,0,1.141,.414,.827,.174,.054);box(pr,white,0,1.088,.618,.649,.021,.432)
 box(pr,metal,0,1.383,0,1.127,.096,.891,.038);ball(pr,0x5afd84,.398,1.28,.419,.051,.029,.02)
 for(let [x,z,w,d] of [[-2,-4.34,6,1.95],[3.38,-4.44,2.79,1.49],[7.277,4.774,1.979,1.395]])shade(a,x,z,w,d)
 pack(a)
 return hands
}
export function desk(p,index,pos=seat(index)){
 const {x,z}=pos,g=group(p,x,.018,z+1)
 shade(g,0,0,2.95,1.85,.01,.29)
 for(let j of [-1,1]){
  box(g,0xf8edd7,.931*j,.443,0,.114,.861,.983,.024)
  box(g,navy,.931*j,.075,0,.126,.096,1,.012)
 }
 box(g,0xe1a96d,0,.824,0,2.193,.123,1.138,.035)
 box(g,0xffdfad,0,.901,0,2.192,.065,1.144,.026)
 box(g,0xd79c62,0,.492,.401,1.848,.672,.093)
 box(g,0xf9cf90,0,.541,.451,1.823,.559,.052)
 box(g,0x698fa4,.136,.947,-.262,1.147,.018,.47,.01)
 box(g,0xf4f2ee,-.008,.974,-.27,.713,.054,.256,.018)
 for(let j=0;j<3;j++)box(g,metal,-.024,1.006,-.337+.07*j,.592,.009,.026)
 ball(g,white,.537,.992,-.262,.074,.052,.1)
 let m=group(g,-.214,.95,.063,-.088)
 box(m,metal,0,.026,0,.453,.046,.359,.025);box(m,metal,0,.297,0,.098,.526,.076)
 box(m,navy,0,.576,0,1.173,.693,.112,.052);box(m,0xe6e8e2,0,.582,.054,1.157,.67,.096,.044)
 box(m,0x56b4dc,0,.579,-.062,1.093,.603,.01);ball(m,0x61748a,0,.578,.108,.086,.085,.013)
 box(m,0xe6e8e2,.071,.628,.121,.063,.054,.012,.015)
 if(index%3===0)plant(g,.778,.945,.19,.365,white,1)
 else if(index%3===1)books(g,.708,.945,.181,2,false)
 else {cyl(g,yellow,.783,1.072,.226,.112,.255);for(let j=0;j<4;j++)limb(g,[navy,teal,white,0xd84224][j],[.779,1.162,.228],[.67+.082*j,1.36+j*.038,.223],.021)}
 if(index%2)cup(g,-.861,.936,-.112,[0xff8056,white,sky,yellow][(index-1)/2])
 if(index%2===0)box(g,0xffc349,-.614,1.31,.212,.218,.211,.021).rotation.z=-.118
 // ergonomic task chair
 let t=group(g,.043,0,-1)
 shade(t,0,0,1.63,1.401)
 for(let j=0;j<5;j++){
   let k=group(t,0,0,0,pi*2*j/5)
   box(k,navy,0,.171,.222,.085,.091,.449,.029);ball(k,0x293544,0,.104,.439,.077)
 }
 cyl(t,metal,0,.36,0,.081,.444)
 box(t,navy,0,.555,0,.823,.148,.738,.071);box(t,0x578590,0,.64,0,.816,.125,.731,.059)
 box(t,navy,0,.966,-.34,.853,.768,.155,.076);box(t,0x52828b,0,.983,-.297,.805,.693,.148,.064)
 pack(g)
}
// The first room has just two possible desks. The second is assembled on signing.
export const ownerSeat={x:.43,z:-.62},secondSeat={x:3.24,z:-.62}
function plaque(p,x,y,z,label,w,h,color='#284660'){
 const m=paint(1024,200,(c,b,h)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='900 154px Microsoft YaHei'
  c.fillStyle=color;c.fillText(label,b/2,h*.48,b-40)
 })
 plane(p,m,x,y,z,w,h)
}
function carton(p,x,y,z,rot=0){
 const a=group(p,x,y,z,rot)
 box(a,0xd79950,0,.35,0,1.05,.69,.899,.035)
 box(a,0xf1b362,0,.69,0,1.09,.112,.933,.022)
 box(a,0xffdd8c,0,.75,0,.2,.011,.933)
 box(a,0xffdd8c,0,.624,.471,.2,.255,.013)
 box(a,white,-.23,.282,.451,.354,.212,.02)
 for(let i=0;i<3;i++)box(a,navy,-.241,.345-i*.055,.47,.253,.021,.012)
}
export function flat(p,v){
 const a=group(p)
 box(a,0x314b65,2,-.45,-.93,10.98,.49,9.14,.156)
 box(a,0x68babc,2,-.19,-.93,11.03,.218,9.16,.096)
 box(a,wood,2,-.088,-.93,11.035,.134,9.15,.042)
 for(let i=0;i<16;i++){
  const z=-5.204+i*.57
  let x=-3.509
  while(x<7.49){
   const w=Math.min(7.51-x,x< -3.49?1.33+(i%4)*.51:3.17)
   box(a,[0xffdaa5,0xffe0b5,0xffe8bb][(i+Math.floor(x)+6)%3],x+w/2,-.013,z,Math.max(.008,w-.012),.033,.56)
   x+=w
  }
 }
 const back=wall(a,2,-5.16,10.5,0,0xffe7be),left=wall(a,-3.22,-.93,8.65,pi/2,0xffedd8)
 windows(left,.32,5.52,3)
 for(const i of [-1,1])plant(left,1.92*i,1.236,.37,.365,i>0?teal:white,1)
 const hands=clock(back,2.115,2.883)
 const door=group(back,3.87,0,.13)
 box(door,0x905133,0,1.5,0,1.92,3.026,.153,.063)
 box(door,0x3d9992,0,1.42,.096,1.71,2.862,.071,.025)
 box(door,0x93e0db,0,1.928,.137,1.216,.933,.068,.032)
 box(door,white,0,1.934,.182,.808,.355,.05,.021)
 box(door,yellow,-.546,1.18,.201,.37,.08,.11,.027)
 box(door,teal,0,.015,.865,1.901,.031,1.097,.03)
 box(door,navy,.959,1.38,.36,.333,.498,.221,.042)
 box(door,0xb7ffa7,.959,1.46,.479,.226,.181,.022,.017)
 const sign=group(back,-.626,2.67,.15)
 box(sign,0x955731,0,0,0,4.079,1.212,.191,.09)
 box(sign,0xfff6d1,0,0,.113,3.902,1.037,.052,.04)
 plaque(sign,0,0,.15,v.company||'招牌待定',3.611,.806)
 for(let side of [-1,1])ball(sign,wood,side*1.83,0,.146,.039)
 prop(a,'shelf',-1.83,-4.438)
 cupboard(a,1.583,0,-4.47,4.185,.97,1,4)
 plant(a,3.02,.98,-4.49,.585,yellow)
 books(a,1.44,.981,-4.41,4)
 const coffee=prop(a,'coffee',.162,-4.502);coffee.position.y=.982
 cup(a,.944,.986,-4.159,teal)
 prop(a,'light',-2.65,-2.928)
 prop(a,'sofa',-2.408,-.868,0,pi/2)
 plant(a,-2.561,0,2.646,1.235,white)
 box(a,0x217e87,1.887,.012,-.24,5.98,.029,3.14,.02)
 box(a,0x84dad2,1.887,.036,-.24,5.871,.022,3.024,.02)
 for(let k of [-1,1])box(a,white,1.887,.053,-.24+k*1.353,5.75,.01,.055)
 desk(a,0,ownerSeat)
 plaque(a,ownerSeat.x,.585,ownerSeat.z+1.49,v.boss||'创始人',1.596,.417,'#693a24')
 if(v.team.length){
  desk(a,1,secondSeat)
  plaque(a,secondSeat.x,.585,secondSeat.z+1.49,v.team[0].name,1.596,.417,'#693a24')
 }else{
  carton(a,3.12,.058,-.31,-.15);carton(a,4.075,.058,.47,.12)
  books(a,3.09,.809,-.37,2,false)
 }
 carton(a,6.679,0,2.69,.09);carton(a,5.532,0,2.556,-.175);carton(a,6.592,.749,2.578,-.19)
 plant(a,5.566,.767,2.663,.697,white,1)
 const board=group(a,6.65,0,.63,-.08)
 prop(board,'board',0,0,0).scale.setScalar(.805)
 for(let i=0;i<3;i++)box(board,[yellow,0xff855d,0x90d1ff][i],-.513+i*.268,1.459,.138,.189,.168,.025,.018).rotation.z=.15-i*.18
 pack(a)
 return hands
}
