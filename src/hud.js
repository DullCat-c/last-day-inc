import {pic,icon} from './art.js'
export const menu=[['hire','招聘'],['staff','员工'],['projects','项目'],['invest','投资'],['office','场地'],['rules','制度'],['finance','财务'],['boss','老板']]
export function scenery(){
 let b='<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">'
 let r=77777
 const rnd=()=>{r=r*16807%2147483647;return r/2147483647}
 function cloud(x,y,s){
   b+='<g opacity="0.65" transform="translate('+x+' '+y+') scale('+s+')" fill="white"><path d="M-80 0Q-95-27-52-25C-35-93 36-75 50-38Q92-47 103-14Q137-18 146 0Z"/><rect x="-140" y="-1" height="7" width="37" rx="4"/><rect x="44" y="13" width="70" height="5" rx="2"/></g>'
 }
 for(let [x,y,s] of [[80,258,1.25],[349,132,.57],[1144,198,1.16],[1550,140,.73],[1410,505,1.52],[60,591,1],[840,203,2],[299,334,.68]])cloud(x,y,s)
 for(let i=0;i<44;i++){
   let x=rnd()*1600,y=rnd()*530,s=rnd()*.65+.24
   b+='<path fill="white" opacity=".65" transform="translate('+x+' '+y+') scale('+s+')" d="M-11 0Q-1-2 0-15Q2-2 11 0Q2 1 0 15Q-1 1-11 0"/>'
 }
 for(let k=0;k<3;k++)for(let x=-75;x<1620;){
   const w=67+rnd()*108,h=440+k*181+rnd()*180,col=['#a9dafa','#8cc4ef','#80b6e2'][k]
   b+='<g transform="translate('+x+' '+h+')" opacity=".66"><rect width="'+w+'" height="700" y="0" fill="'+col+'" rx="5"/><rect x="11" y="-19" width="'+(w*.58)+'" height="22" rx="4" fill="'+col+'"/><rect x="1" width="'+(w*.21)+'" height="700" y="0" fill="#ffffff30"/>'
   for(let z=19;z<w-8;z+=23)for(let y=22;y<1000-h;y+=27)b+='<rect x="'+z+'" y="'+y+'" width="10" height="15" rx="2" fill="#ffffff47"/>'
   b+='</g>';x+=w+9
 }
 return b+'</svg>'
}
const tool=(id,s,title,cls='')=>'<button class="tool raised '+cls+'" data-go="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(s,21)+'</button>'
const stat=(go,art,title)=>'<button class="stat raised" title="'+title+'" aria-label="'+title+'" data-go="'+go+'">'+pic(art,37)+'<b id="'+art+'"></b></button>'
export function hud(){
 return `
 <div class="sky">${scenery()}</div>
 <div id="stage"></div><div class="floor-shadow"></div>
 <section class="brand">
  <h1>${pic('logo',55)}<span>这公司迟早<span>要完</span></span></h1>
  <button id="business" class="company raised" data-go="boss"><span id="businessFace"></span><span><strong id="firm"></strong><small id="owner"></small></span>${icon('ChevronRight',14)}</button>
  <button class="company raised" data-go="office"><b id="level"></b><span id="place"></span>${icon('ChevronRight',14)}</button>
  <button id="routine" class="company raised" data-go="schedule">${icon('Clock',16)}<span id="routineName"></span>${icon('ChevronRight',14)}</button>
  <button id="scoop" hidden data-go="scoop"><i></i><b></b><span></span></button>
 </section>
 <section class="top">
  ${stat('finance','cash','现金余额')}${stat('staff','team','员工与工位')}${stat('rules','mood','平均心情')}
  ${tool('sound','Volume2','切换音效')}${tool('settings','Settings','设置和存档')}
 </section>
 <div class="right">
   <button class="project raised" data-go="projects">
    <div><span>${icon('ClipboardList',17)}当前项目</span>${icon('ChevronRight',17)}</div>
    <strong id="projName"></strong><div class="progress"><i id="fill"></i></div>
    <div class="projmeta"><b id="pct"></b><b>${pic('cash',20)}<span id="reward"></span></b></div>
   </button>
   <div class="quick"><button class="mini raised" data-go="social">${pic('social',38)}<span>人际</span><b id="questions" hidden></b></button><button class="mini raised" data-go="events">${pic('mail',38)}<span>待办</span><b id="pending"></b></button>
   <button class="mini raised" data-go="awards">${pic('trophy',38)}<span>成就</span></button></div>
 </div>
 <section class="tools">
    <div class="floors" hidden><button data-go="prev">${icon('ChevronLeft')}</button><b id="floor"></b><button data-go="next">${icon('ChevronRight')}</button></div>
    ${tool('plus','Plus','放大')}${tool('minus','Minus','缩小')}${tool('reset','Focus','回到全景')}
 </section>
 <section class="left">
    <button data-go="logs" class="logs"><strong>${icon('MessageCircle',17)} 公司动态${icon('ChevronRight',16)}</strong><div id="lines"></div></button>
    <div class="time raised">
     <div><span id="sun">${pic('sun',30)}</span><b id="day"></b><time id="time"></time></div>
     <div class="speeds"><button data-go="pause" aria-label="暂停或继续" title="空格键暂停或继续">${icon('Pause',16)}</button>${[1,2,5].map(v=>'<button data-go="speed'+v+'">'+v+'×</button>').join('')}</div>
    </div>
 </section>
 <nav class="raised">${menu.map(([id,t])=>'<button data-go="'+id+'">'+pic(id)+'<span>'+t+'</span></button>').join('')}</nav>
 <button class="patrol raised" data-go="patrol">${pic('patrol',53)}<span>老板巡视</span></button>
 <div id="placing" hidden><strong></strong><span>点击空地，留出绿圈</span><button data-go="autoPlace">自动摆放</button><button data-go="rotate">转向 R</button><button data-go="store">收纳</button><button data-go="cancel">取消</button></div>
 <div id="hint" hidden></div><aside id="notify" role="status" hidden></aside>
 <div id="shade" hidden><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="caption">
  <header><button data-go="back" aria-label="返回">${icon('ArrowLeft',20)}</button><h2 id="caption"></h2><button data-go="close" aria-label="关闭">${icon('X',21)}</button></header>
  <div id="inner"></div></section></div>`
}
