import * as T from '../../vendor/three/three.module.min.js'
import {LENGTH,SECTION} from './circuit.js'
import {coats} from '../ui.js'
// The home stadium. The tiers are built by arena.js, the public sits here.
const {PI,min,max,floor,ceil,sin}=Math
export const HOME=LENGTH-SECTION
export const tiers=[0,1,2,3,4].map(r=>({x:5.25+r*.85,y:.92+r*.74}))
export const CLOSE=LENGTH+23
const cloth=[0xf2e3bf,0xe6d2a4,0xc9573f,0x2c7a70,0xe0a63f,0x44678c,0x8b4a68,0xb9c39a,0xfff4da]
const skins=[0xc58a62,0xa86c47,0xd9a27a,0x8b5637]
function merge(parts){
 // Positions, normals and a tint for WebGL. The CPU renderer reads the first two.
 const pos=[],nor=[],tint=[],limb=[],index=[]
 for(const {g,at=[0,0,0],shade=1,arm=0} of parts){
  const start=pos.length/3,p=g.attributes.position,n=g.attributes.normal
  const from=g.index?.array??Array.from({length:p.count},(_,i)=>i)
  for(let i=0;i<p.count;i++){
   pos.push(p.getX(i)+at[0],p.getY(i)+at[1],p.getZ(i)+at[2]);nor.push(n.getX(i),n.getY(i),n.getZ(i))
   tint.push(shade,shade,shade);limb.push(arm)
  }
  for(const i of from)index.push(i+start)
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 out.setAttribute('color',new T.Float32BufferAttribute(tint,3));out.setAttribute('limb',new T.Float32BufferAttribute(limb,1))
 out.setIndex(new T.BufferAttribute(new Uint16Array(index),1))
 return out
}
export function stands(scene,soft){
 const step=soft?2.3:.92,rows=soft?[0,2,4]:[0,1,2,3,4],reach=soft?48:72
 const capacity=2*rows.length*ceil((reach+16)/step)+rows.length*ceil(19/step)+8
 const robe=merge([{g:new T.CylinderGeometry(.155,.25,.86,6,1,true),at:[0,.43,0]}])
 const head=merge([
  {g:new T.IcosahedronGeometry(.14,0).rotateX(.3),at:[0,1.0,.035]},
  {g:new T.IcosahedronGeometry(.152,0).rotateX(-.5),at:[0,1.05,-.035],shade:.17},
  {g:new T.BoxGeometry(.075,.47,.08),at:[.185,.585,0],arm:1},
  {g:new T.BoxGeometry(.075,.47,.08),at:[-.185,.585,0],arm:-1}])
 const banner=merge([{g:new T.BoxGeometry(.035,1.05,.035),at:[.3,1.25,.06],shade:.8},{g:new T.BoxGeometry(.5,.32,.02,4,1,1),at:[.55,1.6,.06],shade:1.6}])
 const uniforms={clock:{value:0},joy:{value:0},woe:{value:0},colours:{value:0}}
 function material(flag){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.customProgramCacheKey=()=>'stand-'+flag
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='attribute vec2 seat; attribute float limb; uniform float clock,joy,woe,colours;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float up=smoothstep(seat.y*.75,seat.y*.75+.25,joy)*(1.-woe),beat=clock*(5.4+seat.y*2.)+seat.x;
 `+(flag?`float w=clock*3.1+seat.x; vec2 e=transformed.xy-vec2(.3,.75);
 transformed.z+=sin(w*2.3-transformed.x*7.)*.07*smoothstep(.3,.8,transformed.x);
 float a=.32*sin(w); e=vec2(e.x*cos(a)-e.y*sin(a),e.x*sin(a)+e.y*cos(a));
 transformed.xy=vec2(.3,.75)+e*colours;`:`if(limb!=0.){
  vec2 q=transformed.xy-vec2(limb*.18,.8);
  float a=limb*mix(mix(.16,2.62+.3*sin(beat*1.7),up),3.42,woe);
  q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*mix(1.,.72,woe);
  transformed.xy=q+vec2(limb*.18,.8);
 }
 transformed.z+=woe*.16*transformed.y;`)+`
 transformed.x+=sin(clock*1.15+seat.x)*.035*transformed.y;
 transformed.y+=-.27*(1.-up)+up*.17*abs(sin(beat));`)
  }
  return m
 }
 const meshes=[[robe,false],[head,false],...(soft?[]:[[banner,true]])].map(([g,flag])=>{
  const m=new T.InstancedMesh(g,material(flag),capacity)
  m.setColorAt(0,new T.Color());m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.visible=false;m.count=0;m.matrixAutoUpdate=false
  g.setAttribute('seat',new T.InstancedBufferAttribute(new Float32Array(capacity*2),2))
  scene.add(m);return m
 })
 const pen=new T.Object3D(),tone=new T.Color()
 let key=null,joy=0,woe=0,flags=0,rest=0
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?.35:1
 function seatAt(x,y,d,turn,id){
  // The same person sits in the same place on every visit.
  let s=(Math.imul(id+11,2654435761)^0x5bd1e995)>>>0
  const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);rand()
  if(rand()<.1)return
  const size=1.04+rand()*.2,phase=rand()*6.283,shy=rand(),skin=skins[floor(rand()*4)],dress=cloth[floor(rand()*cloth.length)],waves=rand()<.2,side=floor(rand()*6)
  pen.position.set(x+(rand()-.5)*.14,y-(soft?.2:0),-d+(rand()-.5)*.24);pen.rotation.set(0,turn+(rand()-.5)*.5,0);pen.scale.setScalar(size);pen.updateMatrix()
  meshes.forEach((m,k)=>{
   if(k===2&&!waves)return
   const i=m.count++
   m.setMatrixAt(i,pen.matrix)
   m.setColorAt(i,k===2?tone.fromArray(coats[side][4]):tone.setHex(k?skin:dress))
   m.geometry.attributes.seat.setXY(i,phase,shy)
  })
 }
 function show(distance,visible=true,reverse=false){
  const block=floor(distance/8)*8
  const lo=max(HOME+3,reverse?LENGTH-reach:block-8),hi=min(CLOSE-1,reverse?LENGTH+8:block+reach)
  const next=visible&&hi>lo?lo+'/'+hi:''
  if(next===key)return
  key=next
  for(const m of meshes)m.count=0
  if(key){
   for(let n=ceil(lo/step);n*step<hi;n++)for(const r of rows)for(const s of [-1,1])seatAt(s*tiers[r].x,tiers[r].y,n*step,-s*PI/2,n*16+r*2+(s>0?1:0))
   if(!reverse&&hi>=CLOSE-1)for(const r of rows)for(let n=0;n*step<19;n++)seatAt(-9+n*step,tiers[r].y,CLOSE+r*.85,0,900000+n*16+r)
  }
  for(const m of meshes){
   m.visible=m.count>0
   for(const a of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.seat])a.needsUpdate=true
  }
 }
 function react(kind,power){
  if(kind==='cheer'){joy=max(joy,.35+.75*power);woe=0}
  if(kind==='groan')woe=1
 }
 // Decay on real time. Drawing only: a pause simply stops the public.
 function live(dt,base,waving){
  rest=base;joy+=(rest-joy)*(1-Math.exp(-dt*(joy>rest?.62:2.4)));woe=max(0,woe-dt*.72)
  flags+=((waving?1:0)-flags)*(1-Math.exp(-dt*2.2))
  uniforms.clock.value=(uniforms.clock.value+dt*(calm<1?.5:1))%6283.18
  uniforms.joy.value=min(1,joy)*calm;uniforms.woe.value=min(1,woe*1.6);uniforms.colours.value=flags
 }
 return {show,react,live,meshes,get capacity(){return capacity},get mood(){return [joy,woe,flags]}}
}
