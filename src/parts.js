import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const geos=new Map(),mats=new Map()
function geo(k,make){if(!geos.has(k))geos.set(k,make());return geos.get(k)}
export function mat(c){
  if(c?.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
  return mats.get(c)
}
export function group(p,x=0,y=0,z=0,a=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;p.add(g);return g
}
function mesh(p,g,c,x,y,z){
  const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m)
  m.receiveShadow=m.castShadow=true
  return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
  const g=r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geo('cube',()=>new T.BoxGeometry())
  const m=mesh(p,g,c,x,y,z);if(!r)m.scale.set(w,h,d)
  return m
}
export function ball(p,c,x,y,z,w,h=w,d=w){
  const m=mesh(p,geo('ball',()=>new T.SphereGeometry(1,16,10)),c,x,y,z);m.scale.set(w,h,d);return m
}
export function cyl(p,c,x,y,z,r,h,r2=r,n=20){
  const m=mesh(p,geo('c'+n+'-'+(r2/r),()=>new T.CylinderGeometry(1,r2/r,1,n)),c,x,y,z);m.scale.set(r,h,r);return m
}
export function ring(p,c,x,y,z,r,t){
  return mesh(p,geo('r'+r+'-'+t,()=>new T.TorusGeometry(r,t,6,24)),c,x,y,z)
}
export function limb(p,c,a,b,r){
  const m=cyl(p,c,0,0,0,r,1,r,10);link(m,...a,...b);return m
}
const v=new T.Vector3(),up=new T.Vector3(0,1,0)
export function link(m,x,y,z,X,Y,Z){
  m.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  v.set(X-x,Y-y,Z-z);m.scale.y=v.length();m.quaternion.setFromUnitVectors(up,v.normalize())
}
export function paint(w,h,draw,lit=false){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  draw(cv.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map:tex,transparent:true,depthWrite:false})
}
export function plane(p,material,x,y,z,w,h,flat=false){
  const m=mesh(p,geo('plane',()=>new T.PlaneGeometry()),material,x,y,z)
  m.scale.set(w,h,1);if(flat)m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=false;return m
}
let ao
export function shade(p,x,z,w,d,y=.009,alpha=.38){
  if(!ao)ao=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(let [o,a] of [[0,.92],[.48,.72],[.74,.37],[1,0]])g.addColorStop(o,'rgba(72,37,25,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  let m=ao.clone();m.opacity=alpha
  const a=plane(p,m,x,y,z,w,d,true);a.renderOrder=1;return a
}
// Collapse nonmoving geometry into a small number of coloured meshes.
const vertex=new T.MeshLambertMaterial({vertexColors:true})
export function pack(p){
  p.updateWorldMatrix(true,true)
  let inv=p.matrixWorld.clone().invert(),gs=[],out=[]
  p.traverse(m=>{
    if(!m.isMesh||m.material.map||m.material.transparent||!m.material.isMeshLambertMaterial||m.material.vertexColors)return
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));g.deleteAttribute('uv')
    const a=new Float32Array(g.attributes.position.count*3),{r,g:green,b}=m.material.color
    for(let i=0;i<a.length;i+=3){a[i]=r;a[i+1]=green;a[i+2]=b}
    g.setAttribute('color',new T.BufferAttribute(a,3));gs.push(g);out.push(m)
  })
  out.forEach(m=>m.removeFromParent())
  if(gs.length){
    const m=new T.Mesh(mergeGeometries(gs),vertex);m.receiveShadow=m.castShadow=true;p.add(m);m.userData.packed=true
  }
  return p
}
export function clearGroup(p){
 const textures=new Set()
 p.traverse(m=>{if(m.userData.packed)m.geometry.dispose()
 if(m.material?.map){if(m.material.map!==ao?.map)textures.add(m.material.map);m.material.dispose()}})
 textures.forEach(t=>t.dispose());p.clear()
}
export const navy=0x344664, white=0xfff9eb,wood=0xedaa6a, dark=0x85533e, green=0x2d9874,yellow=0xffb533,metal=0x697995
export function plant(p,x,y,z,s=1,c=white,type=0){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 shade(g,0,0,.94,.83)
 cyl(g,c,0,.24,0,.33,.48,.24);cyl(g,c,0,.45,0,.35,.1);cyl(g,0x693f30,0,.506,0,.3,.02)
 for(let j=0;j< (type?9:13);j++){
  const a=j*2.4,tilt=.25+j*.082,h=(type?.92:1.35)-j*.033
  const branch=group(g,0,.49,0,a)
  const k=type?.06:.24,rad=Math.sin(tilt)
  limb(branch,0x368153,[0,0,0],[rad*.5,h*.78,0],.018)
  let leaf=ball(branch,[0x22916a,0x65bf52,0x379952,0x99cc51][j%4],rad*(.39+k),h*.78,0,type?.11:.175,h*.43,.081)
  leaf.rotation.z=-tilt
 }
 return g
}
export function cup(p,x,y,z,c=white){
 let g=group(p,x,y,z);cyl(g,c,0,.12,0,.115,.23,.097);cyl(g,0x6b4235,0,.237,0,.092,.01);ring(g,c,.116,.122,0,.065,.019)
 return g
}
export function books(p,x,y,z,n,upright=true){
 let colors=[0x4698bb,0xf0b12f,0xf38c70,0x4fac8d,0xfdf1c8,0x566589]
 for(let i=0;i<n;i++){
  let h=.5+Math.sin(i*42)*.075
  if(upright){
   const X=x+i*.15
   box(p,colors[i%6],X,y+h*.5,z,.146,h,.4,.012)
   box(p,white,X,y+h*.69,z+.204,.08,.13,.012)
   ball(p,navy,X,y+.075,z+.206,.024,.024,.012)
  }else{
   const b=group(p,x,y+i*.085,z,.24*Math.sin(i+5))
   box(b,colors[(i+1)%6],0,.047,0,.57,.085,.405,.012);box(b,white,.012,.047,.012,.56,.05,.392)
  }
 }
}
