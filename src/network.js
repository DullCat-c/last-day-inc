import {affinity,gang,house,link,persona,relationship,stance,trust} from './temper.js'
import {titleOf,plotNow} from './social.js'
import {stories} from './gossip.js'
import {esc} from './support.js'
const side=(s,id)=>Math.max(0,Math.floor(s.team.findIndex(t=>t.id===id)/8))
const colors={gray:'#aec3cb',violet:'#966cdd',green:'#19967f',red:'#ef7041',pink:'#ec5281'}
const badge=(name,c='green')=>'<em class="rel '+c+'">'+name+'</em>'
export function network(s,sub,ui,{button,goto,run}){
 const {icon,avatar}=ui,h=house(s),tab=sub.tab||0
 const floor=Math.min(Math.ceil(s.team.length/8)-1,sub.id?side(s,sub.id):sub.floor||0)
 const team=s.team.slice(floor*8,floor*8+8),t=team.find(a=>a.id===sub.id)||team[0]
 const opt={tab,floor,id:t.id}
 const show=x=>goto('social',{...opt,...x})
 const face=(id,size=36)=>avatar(id,size)
 const name=id=>esc(s.team.find(a=>a.id===id)?.name||'已离职')
 const locate=(id)=>button(icon('Eye',15)+'看工位',()=>ui.focus(id),'p-plain')
 const row=(a,b)=>'<div class="p-between">'+a+b+'</div>'
 const px=persona(t),[stanceText,buff]=stance(s,t),g=gang(s,t.id)
 const labels=['关系网','办公室小报','秘密群聊','等你拍板'+(h.cases.length?' '+h.cases.length:'')]
 let html='<div class="p-tabs netTabs">'+labels.map((n,i)=>button(n,show({tab:i}),tab===i?'p-active':'p-tab')).join('')+'</div>'
 const prop=(id)=>show({id,tab:0})
 const scene=plotNow(s,floor)
 if(tab===0){
  const list=team.filter(a=>a!==t).sort((a,b)=>{
   const score=x=>{const p=link(s,t.id,x.id);return (p.love?200:0)+p.heat*2+p.spark*30+affinity(s,t.id,x.id)}
   return score(b)-score(a)
  })
  const b=list.find(x=>x.id===sub.other)||list[0]
  const width=360,height=312
  const positions=team.map((a,i)=>{
   const theta=2*Math.PI*i/team.length-(team.length%2?Math.PI/2:Math.PI/2-Math.PI/team.length)
   return [180+(team.length===1?0:131)*Math.cos(theta),149+(team.length===1?0:111)*Math.sin(theta)]
  })
  let paths='',nodes=''
  team.forEach((a,i)=>{
   const [x,y]=positions[i]
   for(let j=0;j<i;j++){
    const u=team[j]
    const [x2,y2]=positions[j],c=relationship(s,a.id,u.id)[1],close=t===a||t===u
    if(c==='gray'&&!close)continue
    const sw=c==='gray'?1.6:close?4:2.8
    const dash=c==='red'?'7 5':c==='gray'?'3 6':c==='violet'?'4 4':'none'
    const dx=x2-x,dy=y2-y,cx=(x+x2)/2-dy*.092,cy=(y+y2)/2+dx*.092
    paths+='<path d="M'+x+' '+y+' Q'+cx+' '+cy+' '+x2+' '+y2+'" stroke="'+colors[c]+'" stroke-width="'+sw+'" opacity="'+(close?1:.55)+'" stroke-dasharray="'+dash+'"/>'
    if(close&&(c==='pink'||c==='red'))paths+='<text text-anchor="middle" font-size="23" font-weight="900" stroke="#fffdf7" stroke-width="5" paint-order="stroke" fill="'+colors[c]+'" x="'+(x/4+x2/4+cx/2)+'" y="'+(y/4+y2/4+cy/2+7)+'">'+(c==='pink'?'♥':'!')+'</text>'
   }
   nodes+='<div class="peg '+(t===a?'chosen':'')+'" style="left:'+x/width*100+'%;top:'+y/height*100+'%">'+button(face(a.id,49)+'<b>'+name(a.id)+'</b>',show({id:a.id,other:t.id}),'pin')+'</div>'
  })
  const switcher=Array.from({length:Math.ceil(s.team.length/8)},(_,i)=>button(i+1+'F',show({floor:i,id:null,other:null}),i===floor?'':'p-plain')).join('')
  html+='<div class="network"><div class="mapBox">'+row('<strong>'+icon('Users',18)+' 同事关系</strong>','<div class="deck">'+switcher+'</div>')+
   '<div class="web"><svg viewBox="0 0 360 312" fill="none" stroke-linecap="round">'+paths+'</svg>'+nodes+'</div>'+
   '<div class="legend">'+[['green','搭档'],['pink','心动 / 恋人'],['red','矛盾'],['violet','同圈']].map(([c,n])=>badge(n,c)).join('')+'</div></div>'
  html+='<div class="personCard"><div class="p-row">'+face(t.id,54)+'<div><h3>'+name(t.id)+' '+badge(px.name,'violet')+'</h3><small>'+esc(t.role)+' · '+esc(ui.status?.(t.id)||'其他楼层')+'</small></div></div>'+
   '<p>'+px.description+'</p>'+row('<b>信任老板</b>','<span>'+Math.round(trust(t))+' / 100</span>')+
   '<div class="p-bar"><i style="width:'+trust(t)+'%"></i></div>'+
   '<div class="p-row">'+badge(stanceText+(buff?'　效率 '+(buff>0?'+':'')+buff+'%':''),buff<0?'red':'green')+(g?badge(esc(g.name),'violet'):'')+'</div>'+
   '<div class="thought">“'+esc(t.thought?t.thought.delta<0?px.bad:t.thought.delta>0?px.good:px.line:px.line)+'”<small>'+(t.thought?'第 '+t.thought.day+' 天 · '+esc(t.thought.why)+'　信任 '+(t.thought.delta>0?'+':'')+t.thought.delta:'入职印象 · '+px.name)+'</small></div>'+
   row(button('员工档案',goto('staff',t.id)),locate(t.id))+'</div></div>'
  if(b){
   const p=link(s,b.id,t.id),rel=relationship(s,t.id,b.id)
   html+='<div class="pairbox"><div class="p-row">'+list.map(x=>button(face(x.id,25)+name(x.id),show({other:x.id}),b===x?'':'p-plain')).join('')+'</div>'
   html+=row('<div class="p-row"><strong>'+name(t.id)+' × '+name(b.id)+'</strong>'+badge(...rel)+'<b>亲密 '+affinity(s,b.id,t.id)+'</b><b>火气 '+p.heat+'</b></div>',button(h.coached===s.day?'今日已安排':(p.heat>=20?'私下调解':'安排结对')+' ¥350',run('respond',[t.id,b.id],'coach',{...opt,other:b.id}),'',h.coached===s.day))
   const r=h.recent.find(r=>r.ids.includes(t.id)&&r.ids.includes(b.id)&&r.kind!=='policy')
   html+='<small>'+(r?'第 '+r.day+' 天 · '+esc(r.text):'两人还没有一起经历过什么。')+'</small>'
   html+='<small>每天可安排一组，亲密 +6，调解还会让火气 −14。下次空闲时见面。'+(p.love?' 两人从第 '+p.love+' 天开始交往。':'')+'</small></div>'
  }else html+='<div class="p-dim">这一层只有一个人。再招一名同事，就能看见他们之间的故事了。</div>'
  if(h.groups.length)html+='<h3>公司里的小圈子</h3><div class="p-grid">'+h.groups.map(c=>'<div class="p-box">'+badge(c.name,'violet')+'　成立于第 '+c.since+' 天<div class="p-row">'+c.ids.map(id=>button(face(id,23)+name(id),prop(id),'p-plain')).join('')+'</div></div>').join('')+'</div>'
  html+='<div class="p-dim">点头像切换视角。每 25 点亲密给个人效率 +1%，与一人闹矛盾 −3%，小圈子成员另有 +2%。</div>'
 }
 if(tab===1){
  if(scene)html+=row('<div class="p-row">'+badge('正在发生','red')+esc(scene.text)+'</div>',locate(scene.ids[0]))
  if(!h.recent.length)html+='<div class="p-box">大家刚到公司。等一会儿，第一条消息就会从工位传出来。</div>'
  html+=h.recent.map(r=>'<div class="newsRow">'+
   '<div><small>第 '+r.day+' 天　'+r.time+'</small>'+badge(titleOf(r.kind),['date','love','sweet'].includes(r.kind)?'pink':['fight','split','rant'].includes(r.kind)?'red':'green')+
   '<p>'+esc(r.text)+'</p></div><div class="stack">'+r.ids.slice(0,3).map(id=>s.team.some(x=>x.id===id)?button(face(id,38),prop(id),'pin'):face(id,38)).join('')+'</div></div>').join('')
 }
 if(tab===2){
  html+=row('<strong>没拉老板的群</strong>','<small>同事们觉得你看不到。</small>')
  html+=(s.chats||[]).map(c=>'<div class="p-chatlog"><small>'+esc(c.when)+'</small>'+c.lines.map(m=>'<div class="p-chat">'+face(m.id,40)+'<div><small>'+esc(m.name)+'</small><p>'+esc(m.text)+'</p></div></div>').join('')+'</div>').join('')
 }
 if(tab===3){
  if(!h.cases.length)html+='<div class="p-box p-feature"><h3>暂时风平浪静</h3><p>你已处理 '+h.handled+' 件办公室风波。有人来求助时，「人际」上会显示红点。</p></div>'
  for(const c of h.cases){
   const [a,b]=c.ids,[type,title,text,...options]=stories[c.index]
   const line=text.replaceAll('A',name(a)).replaceAll('B',name(b))
   html+='<div class="p-box p-letter">'+row('<div class="p-row">'+face(a)+face(b)+'<h3>'+title+'</h3></div>',badge('最晚第 '+c.due+' 天','red'))+
    '<div class="p-story">'+line+'</div><div class="p-grid">'+options.map(([label,cost,trust,tie,heat,kind],i)=>{
     const ship=(key,n)=>n?badge(key+' '+(n>0?'+':'')+n,(key==='火气'?n>0:n<0)?'red':'green'):''
     return button('<strong>'+label+(cost?'　¥'+cost:'')+'</strong><div class="p-row">'+ship('信任',trust)+ship('亲密',tie)+ship('火气',heat)+'</div><small>后续 · '+titleOf(kind)+'</small>',run('respond',c.id,i,opt),'p-choice '+(i?'p-plain':''))
    }).join('')+'</div></div>'
  }
  html+=row('<small>过期由当事人自行处理，不会自动扣钱。</small>',button('看后续',show({tab:1}),'p-plain'))
 }
 return html
}
