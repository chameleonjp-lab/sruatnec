// The coarser runners: valid lists, small departures in every pose, the right
// one for the size on the screen, and nothing lost while they are packed.
import {T,actor,actions} from './headless.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {packRacers,loadDrawOrder,far,coarseness} from '../dist/js/actors/actor.js'
const file=new Uint16Array(readFileSync('dist/assets/models/race-far.bin').buffer)
assert.equal(file.length,far.reduce((n,f)=>n+f[0],0))
const subject=actor(0,true),{geometry,skeleton}=subject.mesh,{position,_region:region}=geometry.attributes
assert.equal(geometry.index.count,220452)
let from=0
const lists=far.map(([n])=>file.subarray(from,from+=n))
let before=geometry.index.count
for(const list of lists){
 assert(list.length%3===0&&list.length<before*.6);before=list.length
 for(let i=0;i<list.length;i+=3){
  const [a,b,c]=list.subarray(i,i+3)
  assert(a!==b&&b!==c&&c!==a&&Math.max(a,b,c)<position.count)
  assert(region.getX(a)===region.getX(b)&&region.getX(b)===region.getX(c))
 }
}
// Distance from points of the full shape to the coarse one, both posed.
const V=()=>new T.Vector3(),tri=new T.Triangle(),spot=V(),p=V(),points=[]
for(let i=0;i<position.count;i+=211)points.push(i)
const posed=new Float32Array(position.count*3),worst=far.map(()=>0),seen=far.map(()=>[])
for(const [name,u] of [['run',.1],['run',.6],['dash',.35],['jump',.5],['headbutt',.45],['shove',.5],['trip',.6],['hit',.4]]){
 assert(actions.some(a=>a[0]===name),name)
 subject.motion(name,u);subject.group.updateMatrixWorld(true);skeleton.update()
 for(let i=0;i<position.count;i++){subject.mesh.getVertexPosition(i,p);p.toArray(posed,3*i)}
 lists.forEach((list,l)=>{
  for(const i of points){
   p.fromArray(posed,3*i);let best=1
   for(let k=0;k<list.length;k+=3){
    const a=3*list[k];if(Math.abs(posed[a]-p.x)>.2||Math.abs(posed[a+1]-p.y)>.2||Math.abs(posed[a+2]-p.z)>.2)continue
    tri.a.fromArray(posed,a);tri.b.fromArray(posed,3*list[k+1]);tri.c.fromArray(posed,3*list[k+2])
    const d=tri.closestPointToPoint(p,spot).distanceTo(p) // NaN on a sliver without area
    if(d<best)best=d
   }
   worst[l]=Math.max(worst[l],best);seen[l].push(best)
  }
 })
}
const share=(l,q)=>seen[l].sort((a,b)=>a-b)[Math.floor(seen[l].length*q)]
far.forEach(([n,e],l)=>{
 console.log(n/3,'triangles, posed departure mm: half',(1000*share(l,.5)).toFixed(2),'99%',(1000*share(l,.99)).toFixed(2),'most',(1000*worst[l]).toFixed(2))
 assert(share(l,.5)<e*.3&&share(l,.99)<e*1.5&&worst[l]<e*4)
})
// Phone and desktop scale: half a pixel at most, and no flicker at a border.
for(const scale of [1018,2262]){
 let level=0
 for(let d=.5;d<60;d+=.01){
  const next=coarseness(d,scale,level);assert(next>=level);level=next
  if(level)assert(far[level-1][1]*scale/d<=.5+1e-9)
 }
 assert.equal(level,far.length)
 for(const [i,[,e]] of far.entries()){const edge=e*scale/.5;assert.equal(coarseness(edge*.98,scale,i+1),i+1);assert(coarseness(edge*.9,scale,i+1)<=i)}
}
assert.equal(coarseness(-3,1018),0);assert.equal(coarseness(1,1018),0)
// Every mix of lists still draws each runner once, with its own pose and coat.
await loadDrawOrder()
for(const rows of [256,512,1024]){
 const s=new T.Scene(),subjects=Array.from({length:6},(_,i)=>actor(i,true)),sync=packRacers(s,subjects,rows)
 for(let turn=0;turn<12;turn++){
  subjects.forEach((a,i)=>{a.group.visible=turn%3===0||i!==turn%6;a.motion('run',(i+turn)/18);a.group.position.set(i-3,0,-turn)})
  const grade=i=>turn%4===3?0:(i*5+turn)%3
  sync(turn===11?undefined:grade)
  const want=subjects.filter(a=>a.group.visible).map(a=>[turn===11?0:grade(subjects.indexOf(a)),a]),got=[]
  for(const m of s.children.filter(o=>o.visible&&o.geometry.attributes.skinIndex)){
   assert.equal(m.geometry.attributes.position,position)
   const level=[220452,...far.map(f=>f[0])].indexOf(m.geometry.index.count);assert(level>=0)
   const sh={...T.ShaderLib.standard,uniforms:{}};m.material.onBeforeCompile(sh)
   for(const stage of [sh.vertexShader,sh.fragmentShader]){
    assert(stage.includes('flat varying vec3 shift;'))
    assert(stage.includes('flat varying float part;'))
   }
   assert(!sh.vertexShader.includes('skinWeight.w'))
   for(let k=0;k<m.count;k++)got.push([level,Array.from(sh.uniforms.posePalette.value.subarray(k*300,k*300+300)),sh.uniforms.coats.value[k*4+3]])
  }
  assert.equal(got.length,want.length)
  for(const [level,a] of want){
   const b=a.mesh.skeleton.boneMatrices
   assert(got.some(([l,q,h])=>l===level&&Math.abs(h-a.mesh.material.userData.tone.hue.value)<1e-6&&q.every((x,i)=>x===b[Math.floor(i/12)*16+Math.floor(i%12/4)+4*(i%4)])))
  }
 }
}
console.log('Coarser runners: lists, poses, screen sizes and packing checked')

// A future skin with four influences or mixed regions must retain both.
const extra=actor(0,true),g=extra.mesh.geometry=geometry.clone()
g.attributes.skinWeight.setW(0,.125)
g.attributes._region.setX(g.index.getX(0),88)
const check=new T.Scene()
packRacers(check,[extra],512)
const mesh=check.children.find(m=>m.geometry.attributes.skinIndex)
const program={...T.ShaderLib.standard,uniforms:{}}
mesh.material.onBeforeCompile(program)
assert(program.vertexShader.includes('skinWeight.w'))
assert(!program.vertexShader.includes('flat varying float part;'))
assert(!program.fragmentShader.includes('flat varying float part;'))

{
 const scene=new T.Scene(),subjects=[actor(0,true),actor(1,true)],sync=packRacers(scene,subjects,512)
 const camera=new T.PerspectiveCamera(62,402/874,.13,135),view=new T.Frustum(),vp=new T.Matrix4(),vertex=new T.Vector3()
 let tested=0,removed=0
 for(const d of [0,799]){
  camera.position.set(0,3.38,-d+7.22);camera.lookAt(0,1.18,-d-5.2);camera.updateMatrixWorld()
  view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const [name,time] of [['run',.1],['jump',.5],['headbutt',.45],['trip',.6]])for(const x of [-3.1,-2.5,0,2.5,3.1]){
   const a=subjects[1];a.drive(name,time,time,x<0);a.group.position.set(x,0,-d);a.group.rotation.y=Math.PI+.14
   subjects[0].group.position.set(0,0,-d);sync(()=>0,view)
   let active=0
   for(const obj of scene.children)if(obj.geometry.attributes.skinIndex)active+=obj.count;else assert.equal(obj.count,6)
   assert(active===1||active===2)
   if(active===1){
    removed++;let possible=63
    for(let i=0;i<position.count;i++){
     a.mesh.getVertexPosition(i,vertex).applyMatrix4(a.mesh.matrixWorld)
     for(let k=0;k<6;k++)if(possible&(1<<k))if(view.planes[k].distanceToPoint(vertex)>=0)possible&=~(1<<k)
    }
    assert(possible,'on-screen runner removed')
   }
   tested++
  }
 }
 assert(removed>0&&removed<tested)
 console.log({tested,removed})
}
