import {box,group,ball,cyl,limb,pack,navy,white,green,yellow,metal} from './parts.js'
export function accessories(body,id){
 // Local pivots follow the animated palms. Only the props in hand are drawn.
 const parts={}
 const make=key=>parts[key]=group(body)
 const bag=make('bag')
 box(bag,0x965335,0,-.227,0,.18,.382,.639,.056)
 box(bag,0xc87c43,.078,-.159,0,.076,.211,.661,.033)
 box(bag,yellow,.124,-.216,0,.018,.075,.093)
 for(let k of [-1,1])box(bag,navy,0,-.013,k*.109,.057,.135,.044)
 box(bag,navy,0,.05,0,.057,.047,.243)
 const card=make('card')
 box(card,white,0,.062,0,.205,.287,.038,.022)
 box(card,green,0,.115,.026,.184,.113,.013)
 box(card,yellow,0,.063,-.03,.181,.204,.013)
 const bowl=make('bowl')
 cyl(bowl,id%2?0xf2684e:0x348dc1,0,.072,0,.224,.194,.12)
 cyl(bowl,white,0,.173,0,.239,.052)
 ball(bowl,white,0,.186,0,.216,.082,.215)
 for(let i=0;i<6;i++)ball(bowl,[green,yellow,0xfa754b][i%3],.123*Math.cos(i),.241,.127*Math.sin(i),.062,.042,.057)
 const chop=make('chop')
 for(let k of [-1,1])limb(chop,0xa4562b,[.13,.118,.042*k],[-.235,-.024,.02*k],.015)
 ball(chop,0xffac3d,-.236,-.036,0,.054)
 const book=make('book')
 for(let k of [-1,1]){
  const page=group(book,.138*k,.048,.013,-k*.24)
  box(page,k===1?0x4d85bf:0x5896d7,0,0,0,.287,.386,.043,.012)
  box(page,white,0,0,-.037,.249,.35,.039)
  box(page,white,0,.068,.027,.194,.079,.017)
 }
 const marker=make('pen')
 limb(marker,0xff4f46,[.083,-.086,0],[-.069,.159,.118],.029)
 const tap=make('wash')
 for(let i=0;i<5;i++)ball(tap,i%2?white:0x93ddfe,.162*Math.cos(i),.079*Math.sin(i),0,.063)
 const can=make('can')
 cyl(can,0x36c2ac,0,-.04,0,.187,.301)
 limb(can,0x25ae9e,[0,-.053,.111],[0,.126,.403],.054)
 box(can,navy,0,.151,-.034,.06,.175,.087,.036)
 const snack=make('snack')
 ball(snack,0xf95037,0,.08,0,.134,.135,.129)
 ball(snack,green,.06,.214,0,.08,.031,.038)
 const gift=make('gift')
 box(gift,0xff7d91,0,.05,0,.414,.31,.349,.043)
 box(gift,0xffb6c8,0,.206,0,.447,.081,.374,.02)
 box(gift,0xfff1bf,0,.086,0,.072,.339,.385,.008)
 for(let k of [-1,1])ball(gift,0xffefaa,k*.081,.278,0,.093,.051,.048).rotation.z=k*.53
 const heart=make('heart')
 for(let k of [-1,1])ball(heart,0xff355e,k*.082,.03,0,.125,.191,.091).rotation.z=-k*.584
 ball(heart,white,-.112,.126,.074,.038)
 const rage=make('rage')
 for(const k of [-1,1])for(const l of [-1,1]){
  limb(rage,0xff4424,[.06*k,.06*l,0],[.21*k,.035*l,0],.031)
  limb(rage,0xff4424,[.06*k,.06*l,0],[.035*k,.21*l,0],.031)
 }
 Object.values(parts).forEach(pack)
 function show(key,x,y,z,rx=0,ry=0,rz=0){
   const g=parts[key];g.visible=true;g.position.set(x,y,z);g.rotation.set(rx,ry,rz)
 }
 return {clear(){for(const g of Object.values(parts))g.visible=false},show}
}
