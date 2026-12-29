import {desk} from '../render/ease.js'
import * as T from '../../vendor/three/three.module.min.js'
import {GLTFLoader} from '../../vendor/three/GLTFLoader.js'
import {coats} from '../ui.js'
import {solveLeg} from './motion.js'
const bodies=new Map(),loads=new Map(),prefetched=new Map()
const active=new AbortController()
let raceIndex,farIndex=[]
// Coarser triangle lists over the same vertices, made by tools/far.py:
// [number of indices, largest departure from the full shape in metres].
export const far=[[76728,.002],[35100,.004]]
// Pick a list whose departure stays under half a pixel. `scale` is the number
// of pixels that one metre covers one metre away. A runner keeps its list a
// little longer, so that it does not flicker between two at the border.
export function coarseness(depth,scale,before=0){
 let level=0
 for(let i=0;i<far.length;i++)if(depth>0&&far[i][1]*scale/depth<(before>i?.53:.5))level=i+1
 return level
}
// Keep the mesh and both index buffers on the same release as the rig.
const revision=new URL(import.meta.url).search
const binary=(url,length)=>fetch(url.href+revision,{signal:active.signal}).then(res=>res.ok?res.arrayBuffer():null)
 .then(buffer=>buffer&&buffer.byteLength===length&&!active.signal.aborted?buffer:null).catch(()=>null)
export function loadDrawOrder(){
 // Optional precomputed permutation, validated against all 73,484 faces in
 // tools/render-check.mjs. Do not hold up the editor or a slow connection.
 // Without either file every runner is simply drawn in full.
 return Promise.all([
  binary(new URL('../../assets/models/race-order.bin',import.meta.url),440904).then(buffer=>{if(buffer)raceIndex=new T.BufferAttribute(new Uint16Array(buffer),1)}),
  binary(new URL('../../assets/models/race-far.bin',import.meta.url),2*far.reduce((n,f)=>n+f[0],0)).then(buffer=>{
   let from=0
   if(buffer)farIndex=far.map(([n])=>new T.BufferAttribute(new Uint16Array(buffer,2*from,(from+=n,n)),1))
  })
 ])
}
export function releaseActors(){
 active.abort()
 for(const {original} of bodies.values()){
  original.material.map.image?.close?.()
  original.geometry.dispose()
  original.material.map.dispose()
 }
 loads.clear();bodies.clear();prefetched.clear();raceIndex=null;farIndex=[]
}
// `heard` is told how many bytes of a file have arrived.
async function read(res,heard){
 if(!heard||!res.body?.getReader)return res.arrayBuffer()
 const reader=res.body.getReader(),parts=[]
 let size=0,at=0
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  parts.push(value);heard(size+=value.length)
 }
 const all=new Uint8Array(size)
 for(const part of parts){all.set(part,at);at+=part.length}
 return all.buffer
}
async function download(type,priority='auto',heard){
 const res=await fetch(new URL('../../assets/models/'+type+'.glb',import.meta.url).href+revision,{signal:active.signal,priority})
 if(!res.ok)throw Error(type+' model')
 return read(res,heard)
}
// The bytes only, behind everything else on the network. loadActor() takes them
// from here. A failure is forgotten, so that the next call asks again.
export async function fetchActor(name){
 if(active.signal.aborted||loads.has(name))return
 if(!prefetched.has(name))prefetched.set(name,download(name,'low'))
 try{await prefetched.get(name)}catch(e){prefetched.delete(name);throw e}
}
async function decode(type,heard){
 const task=prefetched.get(type)
 prefetched.delete(type)
 const bytes=await (task||download(type,'auto',heard))
 if(active.signal.aborted)throw Error('Closed')
 return new GLTFLoader().parseAsync(bytes,'')
}
export const runnerBytes=5636996
export function loadActor(type='Ruatnec',renderer,heard){
 if(!loads.has(type))loads.set(type,decode(type,heard).then(g=>{
  const src=g.scene
  let original
  src.traverse(o=>{if(o.isSkinnedMesh)original=o})
  if(!original||!original.material.map)throw Error(type+' geometry')
  if(active.signal.aborted){original.material.map.image?.close?.();throw Error('Closed')}
  original.material.map.anisotropy=desk?16:4
  renderer?.prepareMap?.(original)
  bodies.set(type,{src,original,clips:g.animations})
 }).catch(e=>{loads.delete(type);throw e}))
 return loads.get(type)
}
// Keep the original full-size image and the driver's own mip chain. Large
// image uploads are synchronous on some WebKit devices. Reserve storage once,
// then copy rows on separate turns before an actor can enter either scene.
// Three owns the original source, so a restored context can still reload it.
export async function stageMap(renderer,map,soon,rows=256){
 if(!renderer?.initTexture)return
 const image=map.image,src=map.source,w=image?.width,h=image?.height
 const full=()=>renderer.initTexture(map)
 if(!renderer.copyTextureToTexture||!src?.dataReady||!image||!w||h<=rows||map.flipY||
    map.isDataTexture||map.mipmaps.length||typeof createImageBitmap!=='function'||
    w>renderer.capabilities.maxTextureSize||h>renderer.capabilities.maxTextureSize)
  return soon(full)
 const owner=renderer.properties
 const valid=()=>!active.signal.aborted&&owner===renderer.properties&&!renderer.getContext().isContextLost()
 const mip=map.generateMipmaps
 const source=new T.Texture(),at=new T.Vector2()
 try{
  await soon(()=>{
   if(!valid())return
   src.dataReady=false
   try{full()}finally{src.dataReady=true}
  })
  for(let y=0;y<h;y+=rows){
   if(!valid())throw Error('Interrupted upload')
   const n=Math.min(rows,h-y)
   const part=await createImageBitmap(image,0,y,w,n,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
   try{
    if(part.width!==w||part.height!==n)throw Error('Unexpected crop')
    source.image=part
    await soon(()=>{
     if(!valid())throw Error('Interrupted copy')
     map.generateMipmaps=mip&&y+n===h
     try{renderer.copyTextureToTexture(source,map,null,at.set(0,y))}
     finally{map.generateMipmaps=mip}
    })
   }finally{source.image=null;part.close?.()}
  }
 }catch{
  // A browser without cropping support, or a new WebGL context, uses
  // the ordinary path. Never expose a partially populated texture.
  map.needsUpdate=true
  if(valid())await soon(full)
 }finally{source.dispose()}
}
export function prepareRunner(renderer){
 const map=bodies.get('Ruatnec')?.original.material.map
 if(map)renderer.initTexture(map)
}
function surface(skeleton,texture){
 let mat=new T.MeshStandardMaterial({map:texture,roughness:.79,metalness:0,side:T.DoubleSide})
 let tint={shift:{value:new T.Vector3()},hue:{value:0},sash:{value:new T.Vector3()},kind:{value:0}}
 // The bone texture shader is identical for all large rigs.
 mat.customProgramCacheKey=()=>'ruatnec-skin-'+(skeleton.bones.length<=32?skeleton.bones.length:'texture')
 mat.userData.tone=tint
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,tint)
  // 25 matrices fit in the WebGL 2 vertex uniform budget. Use the same
  // blended transform for position and normal, including up to 4 influences.
  const count=skeleton.bones.length
  // The large hand rigs use Three's bone texture instead of consuming
  // four vertex uniform vectors per joint on mobile GPUs.
  if(count<=32){
   shader.uniforms.posePalette={value:skeleton.boneMatrices.subarray(0,count*16)}
   mat.userData.palette=shader.uniforms.posePalette
   shader.vertexShader=shader.vertexShader
    .replace('#include <skinning_pars_vertex>', 'uniform mat4 bindMatrix; uniform mat4 bindMatrixInverse; uniform highp mat4 posePalette['+count+'];')
    .replace('#include <skinbase_vertex>',`mat4 basis=posePalette[int(skinIndex.x)]*skinWeight.x;
     if(skinWeight.y>0.0) basis+=posePalette[int(skinIndex.y)]*skinWeight.y;
     if(skinWeight.z>0.0) basis+=posePalette[int(skinIndex.z)]*skinWeight.z;
     if(skinWeight.w>0.0) basis+=posePalette[int(skinIndex.w)]*skinWeight.w;
     mat4 rigSpace=bindMatrixInverse*basis*bindMatrix;`)
    .replace('#include <skinnormal_vertex>', 'objectNormal=mat3(rigSpace)*objectNormal;')
    .replace('#include <skinning_vertex>', 'transformed=(rigSpace*vec4(transformed,1.)).xyz;')
  }
  shader.vertexShader='attribute float _region; varying float part;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=_region;')
  shader.fragmentShader='varying float part;uniform vec3 shift;uniform float hue;uniform vec3 sash;uniform float kind;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 dye=diffuseColor.rgb;
    float lum=dot(dye,vec3(.31,.55,.14));
    if(part<1.5) {
     float markings=smoothstep(.32,.67,lum);
     vec3 body=mix(dye,vec3(lum),hue)*shift;
     if(hue>.9) body+=vec3(hue>.95?.44:.17)*smoothstep(.012,.145,lum);
     diffuseColor.rgb=mix(body,dye,markings*.75);
    }
    if(part>1.5&&part<2.5&&hue>.90)diffuseColor.rgb=mix(dye,vec3(lum*3.5+.06),.95);
    if(part>4.5&&part<5.5)diffuseColor.rgb=vec3(1.4);
    if(part>6.5&&part<7.5&&dye.r>dye.g*2.9&&hue>0.0) diffuseColor.rgb=sash*(.4+lum*7.5);
    if(kind>.5)diffuseColor.rgb=kind>1.5?vec3(.13,.19,.19):vec3(.46,.57,.56);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(part>3.5&&part<5.5)roughnessFactor=.24;if(part>7.5)roughnessFactor=.39;')
 }
 return mat
}
export function shadowTexture(){
 const c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#000e');r.addColorStop(.38,'#0007');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
let blur
export function shadow(w,h,v=.8){
 blur??=shadowTexture()
 let sh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:blur,opacity:v,transparent:true,depthWrite:false}))
 sh.rotation.x=-Math.PI/2;sh.position.y=.006;sh.frustumCulled=false;return sh
}
export function actor(index=0,race=false,type='Ruatnec'){
 const {src,original,clips}=bodies.get(type),horse=type==='Horse'||type==='Centaur'
 let group=new T.Group(),model=src.clone(true),m
 group.add(model);model.traverse(o=>{if(o.isSkinnedMesh)m=o})
 m.skeleton=new T.Skeleton(original.skeleton.bones.map(b=>model.getObjectByName(b.name)),original.skeleton.boneInverses)
 m.bind(m.skeleton,original.bindMatrix)
 m.geometry=original.geometry
 m.frustumCulled=false;m.material=surface(m.skeleton,original.material.map);m.castShadow=!race;m.receiveShadow=false
 // Preallocate Three's bone buffer before compiling, avoiding a reallocation
 // after the first uniform upload. The shader uses only the joint entries.
 m.skeleton.computeBoneTexture()
 const matrices=m.skeleton.boneMatrices.subarray(0,m.skeleton.bones.length*16)
 m.onBeforeRender=()=>{const u=m.material.userData.palette;if(u)u.value=matrices}
 const u=m.material.userData.tone,byName=Object.fromEntries(m.skeleton.bones.map(b=>[b.name,b]))
 function coat(n){let c=coats[n];u.shift.value.fromArray(c[2]);u.hue.value=c[3];u.sash.value.fromArray(c[4])}
 coat(index)
 const anim={},bones=m.skeleton.bones
 const rotation=bones.map(v=>v.quaternion),root=byName.Root.position
 const reflected=bones.map(v=>/^(Ear|Lid|Thigh|Shin|Foot|Toe|Knee|Cloth)/.test(v.name)?bones.indexOf(byName[v.name.slice(0,-1)+(v.name.endsWith('R')?'L':'R')]):bones.indexOf(v))
 for(const clip of clips){
  const n=clip.tracks[0].times.length-1
  const keys=Object.fromEntries(clip.tracks.map(t=>[t.name,t.values]))
  anim[clip.name]={n,xyz:keys['Root.position'],qs:bones.map(b=>keys[b.name+'.quaternion'])}
 }
 const soft=horse?shadow(1.3,2.8,.75):shadow(1.14,.74,.68);group.add(soft)
 const feet=(horse?['FootL','FootR','HindL','HindR']:['FootL','FootR']).map(name=>{let sh=shadow(.265,.41,.85);group.add(sh);return [sh,byName[name]]})
 const point=new T.Vector3()
 const tmpQ=new T.Quaternion(),tmpV=new T.Vector3()
 function sample(name,t,blend,mirror=false){
  const a=anim[name],k=a.n*Math.max(0,Math.min(1,t)),j=Math.min(a.n-1,Math.floor(k)),f=k-j,h=(1-f),v=a.xyz,l=j*3
  tmpV.set((mirror?-1:1)*(h*v[l]+f*v[l+3]),h*v[l+1]+f*v[l+4],h*v[l+2]+f*v[l+5])
  root.lerp(tmpV,blend)
  for(let i=0;i<bones.length;i++){
   const src=a.qs[mirror?reflected[i]:i],p=4*j,q=rotation[i]
   let sign=src[p]*src[p+4]+src[p+1]*src[p+5]+src[p+2]*src[p+6]+src[p+3]*src[p+7]<0?-f:f
   // Normalized interpolation between dense neighbouring keys is equivalent
   // at the displayed precision. The cross-fade itself uses a spherical arc.
   const side=mirror?-1:1
   tmpQ.set(h*src[p]+sign*src[p+4],side*(h*src[p+1]+sign*src[p+5]),side*(h*src[p+2]+sign*src[p+6]),h*src[p+3]+sign*src[p+7]).normalize()
   if(blend===1)q.copy(tmpQ);else q.slerp(tmpQ,blend)
  }
 }
 function shadows(){
  soft.position.x=byName.Root.position.x;soft.material.opacity=.69-Math.max(0,byName.Root.position.y-.96)*.84
  for(let [sh,b] of feet){
   point.set(0,-.096,.066);if(horse)point.set(0,-.168,.042)
   for(let o=b;o&&o!==group;o=o.parent)point.applyQuaternion(o.quaternion).add(o.position)
   sh.position.x=point.x;sh.position.z=point.z;sh.material.opacity=.8*Math.max(0,1-Math.abs(point.y)/.15)
  }
 }
 function motion(name,t,blend=1,mirror=false){
  sample(name,t,blend,mirror);shadows()
 }
 // Support envelope for cross-fades. Use only the low vertices of the loaded
 // model, including the toes. No approximate floor applied to the whole body.
 const pad=[]
 if(race&&type==='Ruatnec'){
  let {position:p,skinIndex:j,skinWeight:w,_region:v}=m.geometry.attributes
  const toe=m.skeleton.bones.indexOf(byName.ToeL)
  for(let i=0;i<p.count;i++)if(v.getX(i)===3&&p.getY(i)<.078&&p.getX(i)>0){
   let flex=0
   for(let k=i*4;k<i*4+4;k++)if(j.array[k]===toe)flex+=w.array[k]
   pad.push(p.getY(i)-.11656,p.getZ(i)+.07144,flex)
  }
 }
 function support(theta,phi){
  let c=Math.cos(theta),d=Math.sin(theta),k=Math.cos(theta+phi)-c,l=Math.sin(theta+phi)-d,min=1
  for(let i=0;i<pad.length;i+=3){
   let y=pad[i],z=pad[i+1],w=pad[i+2]
   min=Math.min(min,c*y-d*z+w*(k*(y+.08272)-l*(z-.14476)))
  }
  return .001-min
 }
 const baseQ=rotation.map(q=>q.clone()),basePos=root.clone(),prevFoot=new T.Vector3()
 const targets=[1,-1].map((s,i)=>({s,k:s>0?'L':'R',b:feet[i][1],pos:new T.Vector3(),angle:new T.Euler(),ori:new T.Quaternion(),flex:0}))
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 function readAnkle(target){
  const {pos,ori,b}=target
  pos.setScalar(0);ori.identity()
  for(let joint=b;joint&&joint!==group;joint=joint.parent){pos.applyQuaternion(joint.quaternion).add(joint.position);ori.premultiply(joint.quaternion)}
  // Decompose the full signed foot pitch, including heel recovery past 90°.
  const {x,y,z,w}=ori
  target.pitch=Math.atan2(2*(w*x-y*z),1-2*(x*x+z*z))*180/Math.PI
  target.heading=Math.atan2(2*(w*y-x*z),1-2*(y*y+z*z))*180/Math.PI
  target.toe=byName['Toe'+target.k].rotation.x*180/Math.PI
 }
 // Keep a continuous running stride beneath secondary motions. The attack
 // torso follows the export exactly while both legs solve to the running feet.
 function drive(name,t,phase,mirror=false,turn=0,dx=0,dz=0){
  if(name==='run'||name==='dash'){motion(name,t);return}
  let w=ease(t/.14)*ease((1-t)/.146)
  sample('run',phase,1)
  const cross=name==='jump'||name==='idle'||name==='accel'
  if(name==='idle')w=1-ease(t)
  if(name==='accel')w=ease(t)
  const key=name==='accel'?'dash':name,clock=name==='accel'?phase:name==='idle'?0:t
  if(cross&&w===1){motion(key,clock);return}
  let baseline=root.y
  for(let target of targets)readAnkle(target)
  if(cross){
   for(let i=0;i<rotation.length;i++)baseQ[i].copy(rotation[i])
   basePos.copy(root)
   sample(key,clock,1)
   for(const f of targets){
    const old=prevFoot.copy(f.pos),p=f.pitch,h=f.heading,u=f.toe
    readAnkle(f)
    f.pos.lerp(old,1-w);f.pitch=w*f.pitch+(1-w)*p;f.toe=w*f.toe+(1-w)*u;f.heading=w*f.heading+(1-w)*h
    f.pos.y=Math.max(f.pos.y,support(f.pitch*Math.PI/180,f.toe*Math.PI/180))
   }
   root.lerp(basePos,1-w)
   for(let i=0;i<rotation.length;i++)rotation[i].slerp(baseQ[i],1-w)
   for(const f of targets)solveLeg(rotation,root,f.k,f.s,f)
   shadows();return
  }
  sample(name,t,w,mirror)
  const offset=name==='trip'?-.073*Math.sin(Math.PI*t)**2:name==='hit'?-.045*Math.sin(Math.PI*t)**2:name==='headbutt'?-.052*Math.sin(Math.PI*Math.min(1,t/.39))**2:0
  root.y=baseline+offset
  const c=Math.cos(turn),sn=Math.sin(turn)
  for(let target of targets){
   const {pos,s,k}=target
   let u=(phase+(s<0?.5:0))%1,free=ease((u-.16)/.22)*ease((1-u)/.24)
   let x=pos.x+dx,z=pos.z-dz
   pos.x=c*x-sn*z;pos.z=sn*x+c*z
   let relax=Math.max(.0,Math.min(1,(Math.abs(pos.x-root.x-s*.10)-.1)*4.5))
   pos.x+=(root.x+s*.10-pos.x)*Math.max(free*.84,relax)
   target.heading-=turn*57.29578*(1-free)
   target.flex=-turn*38
   solveLeg(rotation,root,k,s,target)
  }
  shadows()
 }
 motion('idle',0)
 return {group,mesh:m,b:byName,coat,motion,drive,soft,feet}
}
export function inspection(a){
 let m=a.mesh,vis=new T.Group();a.group.add(vis)
 let wire=new T.SkinnedMesh(m.geometry,new T.MeshBasicMaterial({wireframe:true,color:0x062223,transparent:true,opacity:.66,side:T.DoubleSide}))
 wire.bind(m.skeleton,m.bindMatrix);wire.frustumCulled=false;m.parent.add(wire)
 let boneMat=new T.MeshBasicMaterial({color:0x8bf4dc,depthTest:false,depthWrite:false}),jointMat=new T.MeshBasicMaterial({color:0xf6cf80,depthTest:false,depthWrite:false})
 const bs=m.skeleton.bones,joints=new T.InstancedMesh(new T.SphereGeometry(1,10,8),jointMat,bs.length),sticks=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),boneMat,bs.length-1)
 joints.renderOrder=6;sticks.renderOrder=5;vis.add(joints,sticks);joints.frustumCulled=sticks.frustumCulled=false
 const V=new T.Vector3(),P=new T.Vector3(),Y=new T.Vector3(0,1,0),dummy=new T.Object3D()
 function refresh(){if(!vis.visible)return
  a.group.updateMatrixWorld(true)
  let inv=new T.Matrix4().copy(a.group.matrixWorld).invert()
  bs.forEach((b,i)=>{
   V.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv)
   dummy.position.copy(V);dummy.scale.setScalar(i===0?.032:.016);dummy.updateMatrix();joints.setMatrixAt(i,dummy.matrix)
   if(i>0){
    P.setFromMatrixPosition(b.parent.matrixWorld).applyMatrix4(inv);dummy.position.lerp(P,.5)
    dummy.scale.set(.007,V.distanceTo(P),.007);dummy.quaternion.setFromUnitVectors(Y,V.sub(P).normalize());dummy.updateMatrix();sticks.setMatrixAt(i-1,dummy.matrix)
   }
  })
  joints.instanceMatrix.needsUpdate=sticks.instanceMatrix.needsUpdate=true
 }
 function mode(v){
  vis.visible=v==='bones';wire.visible=v==='mesh'
  m.material.userData.tone.kind.value=vis.visible?2:wire.visible?1:0
  m.material.polygonOffset=wire.visible;m.material.polygonOffsetFactor=1;m.material.polygonOffsetUnits=1
  m.material.transparent=vis.visible;m.material.opacity=vis.visible?.64:1;m.material.depthWrite=!vis.visible;m.material.needsUpdate=true
 }
 mode('skin')
 return {mode,refresh}
}
export function platform(){
 let c=document.createElement('canvas');c.width=c.height=1024;let g=c.getContext('2d');g.translate(512,512)
 g.fillStyle='#4b534c';g.fillRect(-512,-512,1024,1024)
 for(let i=0;i<36000;i++){let x=Math.random()*1024-512,y=Math.random()*1024-512;g.fillStyle=Math.random()>.48?'#ebe1b511':'#071d2122';g.fillRect(x,y,Math.random()*6+1,Math.random()*5+1)}
 function ring(r,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()}
 for(let i=0;i<24;i++){
  g.rotate(Math.PI/12);g.fillStyle=i%3?'#1e2d2a39':'#1e2d2a79';g.fillRect(0,0,2,511)
  g.fillStyle='#d5b57327';g.beginPath();g.moveTo(-27,46);g.lineTo(0,i%3?268:393);g.lineTo(0,45);g.fill()
 }
 ring(503,16,'#343a36');ring(493,5,'#e7cb87');ring(486,2,'#d1bc8c');ring(454,58,'#19252389');ring(420,5,'#cfb377');ring(408,2,'#ad9867');ring(114,3,'#b9ab744d')
 for(let i=0;i<56;i++){g.rotate(2*Math.PI/56);g.lineWidth=5;g.strokeStyle='#cfb578';g.beginPath();g.moveTo(-25,-472);g.lineTo(15,-472);g.lineTo(15,-450);g.lineTo(0,-450);g.lineTo(0,-460);g.lineTo(-13,-460);g.lineTo(-13,-438);g.lineTo(25,-438);g.lineTo(25,-472);g.stroke()}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 let group=new T.Group()
 function layer(radius,h,y,color){
  let l=new T.Mesh(new T.CylinderGeometry(radius,radius,h,112),new T.MeshStandardMaterial({color,roughness:.7}))
  l.position.y=y;group.add(l)
 }
 layer(.865,.054,-.051,0x222b2a);layer(.865,.009,-.022,0xe8c379);layer(.858,.018,-.012,0x374441)
 let disk=new T.Mesh(new T.CircleGeometry(.86,128),new T.MeshStandardMaterial({map:tex,roughness:.86}));disk.rotation.x=-Math.PI/2;disk.receiveShadow=true;group.add(disk)
 let sh=shadow(2.7,2.1,.88);sh.position.y=-.082;group.add(sh)
 return group
}

// Each vertex is a convex combination of transforms of the same point.
// Include it in every influencing joint's box. The enclosing AABB contains
// the entire pose, plus extra room for floating point rounding at 800 m.
function skinTester(geometry,n){
 const {position,skinWeight:w,skinIndex:j}=geometry.attributes
 const boxes=Array.from({length:n},()=>new T.Box3()),p=new T.Vector3()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  let sum=0
  for(let k=0;k<4;k++){
   const f=w.getComponent(i,k),joint=j.getComponent(i,k)
   if(f<0||!boxes[joint])return null
   if(f>0)boxes[joint].expandByPoint(p)
   sum+=f
  }
  if(!(Math.abs(sum-1)<1e-6))return null
 }
 const bounds=new T.Box3(),box=new T.Box3(),mat=new T.Matrix4()
 return (view,src)=>{
  bounds.makeEmpty()
  for(let i=0;i<n;i++)if(!boxes[i].isEmpty())
   bounds.union(box.copy(boxes[i]).applyMatrix4(mat.fromArray(src,16*i)))
  return view.intersectsBox(bounds.expandByScalar(.03))
 }
}
// The shape of a runner, pressed flat along the light. Same stencil as the props,
// so shadows that cross do not add up. The coarsest list of faces is enough.
function castRacers(scene,geometry,total,capacity,n,fourth,air){
 const parts=[]
 for(let start=0;start<total;start+=capacity){
  const size=Math.min(capacity,total-start),palette=new Float32Array(size*n*12)
  const load=(fourth?['x','y','z','w']:['x','y','z']).map((c,k)=>'j=int(skinIndex.'+c+')*3+row;w=skinWeight.'+c+';rx'+(k?'+':'')+'=posePalette[j]*w;ry'+(k?'+':'')+'=posePalette[j+1]*w;rz'+(k?'+':'')+'=posePalette[j+2]*w;').join('\n')
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6,
   stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,
   uniforms:{slope:air.slope,depth:air.depth,posePalette:{value:palette}},
   vertexShader:'attribute vec4 skinIndex;attribute vec4 skinWeight;uniform highp vec4 posePalette['+(n*size*3)+'];uniform vec2 slope;varying float vDim;\nvoid main(){int row=gl_InstanceID*'+(3*n)+',j;float w;vec4 rx,ry,rz,q=vec4(position,1.);\n'+load+'\nvec4 p=vec4(dot(rx,q),dot(ry,q),dot(rz,q),1.);float h=max(p.y,0.);p.x+=h*slope.x;p.z+=h*slope.y;p.y=.021;vec4 v=viewMatrix*p;vDim=1.-smoothstep(26.,62.,-v.z);gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform float depth;varying float vDim;void main(){float a=depth*vDim;if(a<.012)discard;gl_FragColor=vec4(.055,.035,.10,a);}'})
  const batch=new T.InstancedMesh(geometry,m,size);batch.frustumCulled=false;batch.renderOrder=-2;batch.count=0;batch.visible=false;scene.add(batch)
  parts.push({batch,palette})
 }
 let used=0
 return {
  reset(){used=0},
  add(src){
   const {palette}=parts[Math.floor(used/capacity)];let r=(used++%capacity)*n*12
   for(let k=0;k<n*16;k+=16)for(let c=0;c<3;c++){palette[r++]=src[k+c];palette[r++]=src[k+4+c];palette[r++]=src[k+8+c];palette[r++]=src[k+12+c]}
  },
  flush(){parts.forEach(({batch},i)=>{batch.count=Math.max(0,Math.min(batch.instanceMatrix.count,used-i*capacity));batch.visible=batch.count>0})}
 }
}
// Submit all visible skins of one level of detail in one draw when the vertex
// stage can hold their 150 joint matrices. Each instance retains its own pose
// and dye. sync(grade) draws subject j with triangle list grade(j); 0, or no
// function at all, is the full shape.
// `air` (a computer only): the bodies throw their own outline on the ground, along
// the same light as the course, instead of a round spot.
export function packRacers(scene,subjects,maxUniforms,air){
 const total=subjects.length,n=subjects[0].mesh.skeleton.bones.length
 const capacity=Math.min(total,Math.floor((maxUniforms-64)/(3*n+2)))
 if(!maxUniforms||capacity<1){
  for(const a of subjects)scene.add(a.group)
  return ()=>{}
 }
 const sample=subjects[0].mesh,full=sample.geometry
 const listed=index=>{
  const g=new T.BufferGeometry()
  for(const k in full.attributes)g.setAttribute(k,full.attributes[k])
  g.setIndex(index)
  return g
 }
 const shapes=[raceIndex&&raceIndex.count===full.index.count?listed(raceIndex):full,...farIndex.map(listed)]
 // Specialize only for data actually present in this model. A new skin can
 // still use a fourth influence or smoothly varying region codes.
 const weights=full.attributes.skinWeight,regions=full.attributes._region
 let fourth=false
 for(let i=0;i<weights.count;i++)if(weights.getW(i)!==0){fourth=true;break}
 const flatParts=shapes.every(g=>{
  const ix=g.index.array
  for(let i=0;i<ix.length;i+=3){
   const a=regions.getX(ix[i])
   if(a!==regions.getX(ix[i+1])||a!==regions.getX(ix[i+2]))return false
  }
  return true
 })
 // Skeleton transforms are affine. Send three exact rows and omit the
 // invariant [0,0,0,1]. No half-float quantisation or influence limit.
 // The matrices contain world position already, including the runner's turn.
 const levels=shapes.map(geometry=>{const batches=[];for(let start=0;start<total;start+=capacity){
  const size=Math.min(capacity,total-start)
  const palette=new Float32Array(size*n*12),dye=new Float32Array(size*4),belt=new Float32Array(size*3)
  const mat=surface(sample.skeleton,sample.material.map),base=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'ruatnec-packed-'+n+'-'+size+'-'+fourth+'-'+flatParts
  mat.onBeforeCompile=shader=>{
   base(shader)
   shader.uniforms.posePalette.value=palette
   shader.uniforms.coats={value:dye};shader.uniforms.belts={value:belt}
   // Colour is constant for a whole instance. Region is constant per
   // triangle only when all the draw lists above agree.
   const vars='flat varying vec3 shift; flat varying float hue; flat varying vec3 sash;'
   if(flatParts)for(const stage of ['vertexShader','fragmentShader']){
    shader[stage]=shader[stage].replace('varying float part;', 'flat varying float part;')
   }
   const load=(fourth?['x','y','z','w']:['x','y','z']).map((c,k)=>{
    const weight='skinWeight.'+c
    const address='int(skinIndex.'+c+')*3+baseRow'
    const add=k?'+=':'='
    return (k?'if('+weight+'>0.)':'')+'{int j='+address+';rx'+add+'posePalette[j]*'+weight+';ry'+add+'posePalette[j+1]*'+weight+';rz'+add+'posePalette[j+2]*'+weight+';}'
   }).join('\n')
   shader.vertexShader=vars+'uniform vec4 coats['+size+']; uniform vec3 belts['+size+'];\n'+shader.vertexShader
    .replace('uniform mat4 bindMatrix; uniform mat4 bindMatrixInverse; uniform highp mat4 posePalette['+n+'];','attribute vec4 skinIndex; attribute vec4 skinWeight; uniform highp vec4 posePalette['+(n*size*3)+'];')
    .replace(/mat4 basis=[\s\S]*?bindMatrixInverse\*basis\*bindMatrix;/,'int baseRow=gl_InstanceID*'+(3*n)+';vec4 rx,ry,rz;'+load)
    .replace('objectNormal=mat3(rigSpace)*objectNormal;', 'objectNormal=vec3(dot(rx.xyz,objectNormal),dot(ry.xyz,objectNormal),dot(rz.xyz,objectNormal));')
    .replace('transformed=(rigSpace*vec4(transformed,1.)).xyz;', 'vec4 localP=vec4(transformed,1.);transformed=vec3(dot(rx,localP),dot(ry,localP),dot(rz,localP));')
    .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*objectNormal;')
    .replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.0);gl_Position=projectionMatrix*mvPosition;')
    .replace('part=_region;','part=_region; shift=coats[gl_InstanceID].rgb; hue=coats[gl_InstanceID].a; sash=belts[gl_InstanceID];')
   shader.fragmentShader=shader.fragmentShader.replace('uniform vec3 shift;uniform float hue;uniform vec3 sash;',vars)
  }
  const batch=new T.InstancedMesh(geometry,mat,size)
  batch.frustumCulled=false;scene.add(batch)
  batches.push({batch,palette,dye,belt})
 }return batches})
 const throws=air?castRacers(scene,shapes.at(-1),total,capacity,n,fourth,air):null
 const quad=new T.PlaneGeometry(1,1),alpha=new T.InstancedBufferAttribute(new Float32Array(total*3),1)
 quad.setAttribute('strength',alpha)
 const m=new T.MeshBasicMaterial({map:subjects[0].soft.material.map,transparent:true,depthWrite:false})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float strength; varying float intensityShadow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n intensityShadow=strength;')
  s.fragmentShader='varying float intensityShadow;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=intensityShadow;')
 }
 const shadows=new T.InstancedMesh(quad,m,total*3)
 shadows.frustumCulled=false;shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(shadows)
 const plane=new T.Matrix4()
 function stamp(o,i,x,z,k=1){
  plane.copy(o.matrixWorld).scale(tmp.set(x,z,1))
  shadows.setMatrixAt(i,plane);alpha.setX(i,o.material.opacity*k)
 }
 const tmp=new T.Vector3()
 const sources=subjects.map(a=>a.mesh.skeleton.boneMatrices.subarray(0,n*16))
 const used=levels.map(()=>0),seen=skinTester(full,n)
 return function sync(grade,view){
  let count=0;used.fill(0);throws?.reset()
  for(let j=0;j<total;j++){
   let a=subjects[j]
   if(!a.group.visible)continue
   a.group.updateMatrixWorld(true);a.mesh.skeleton.update()
   const level=grade?Math.min(levels.length-1,grade(j)):0
   stamp(a.soft,count*3,1.14,.74,throws?.42:1);stamp(a.feet[0][0],count*3+1,.265,.41);stamp(a.feet[1][0],count*3+2,.265,.41)
   count++
   throws?.add(sources[j])
   if(j>0&&view&&seen&&!seen(view,sources[j]))continue
   const slot=used[level]++
   const {palette,dye,belt}=levels[level][Math.floor(slot/capacity)],local=slot%capacity,src=sources[j]
   for(let k=0,r=local*n*12;k<n*16;k+=16){
    for(let c=0;c<3;c++){
     palette[r++]=src[k+c];palette[r++]=src[k+4+c];palette[r++]=src[k+8+c];palette[r++]=src[k+12+c]
    }
   }
   let t=a.mesh.material.userData.tone
   t.shift.value.toArray(dye,local*4);dye[local*4+3]=t.hue.value;t.sash.value.toArray(belt,local*3)
  }
  for(let l=0;l<levels.length;l++)for(let i=0;i<levels[l].length;i++){
   const b=levels[l][i].batch;b.count=Math.max(0,Math.min(capacity,used[l]-i*capacity))
   b.visible=b.count>0
  }
  throws?.flush();shadows.count=count*3;shadows.visible=count>0
  alpha.needsUpdate=shadows.instanceMatrix.needsUpdate=true
 }
}
