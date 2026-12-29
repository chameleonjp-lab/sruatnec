import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import {buildCourse} from '../dist/js/world/circuit.js'
import assert from 'node:assert/strict'
import {worn,outline} from '../dist/js/world/surface.js'
const lit=worn()
for(const [g,n,limit] of [[lit.crown,240,60],[lit.bush,60,16],[lit.col,168,62],[outline.box,36,8],[outline.bush,60,12]]){
 assert.equal(g.index.count,n)
 assert(g.attributes.position.count<=limit)
 for(const i of g.index.array)assert(i<g.attributes.position.count)
}
const run=()=>{
 const a=new T.Scene(),b=new T.Scene()
 const ref=arena(a,false),actual=arena(b,false)
 const before=a.children.filter(c=>c.isInstancedMesh),after=b.children.filter(c=>c.isInstancedMesh)
 const shadows=scene=>{
  const list=[]
  scene.traverse(m=>{if(m.material?.uniforms?.slope){m.geometry.computeBoundingBox();list.push(m)}})
  return list
 }
 const uncut=shadows(a),cut=shadows(b),projected=new T.Box3()
 let checked=0,skipped=0,faded=0
 const cam=new T.PerspectiveCamera(62,402/874,.13,106)
 const p=new T.Matrix4(),frustum=new T.Frustum()
 let frames=0,src=0,dst=0,total=0,shown=0
 const bbs=before.map(o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.clone()})
 const test=new T.Box3(),m=new T.Matrix4()
 const state=[buildCourse(()=>0),buildCourse(()=>.99)]
 function check(d,side,aspect,reverse,rows){
  const portrait=aspect<.86
  cam.fov=portrait?62:51;cam.aspect=aspect;cam.updateProjectionMatrix()
  cam.position.set(side*.8,portrait?3.38:3.18,-d+(reverse?-8:portrait?7.22:5.7))
  cam.lookAt(side*.85,portrait?1.18:.74,-d+(reverse?5.2:-5.2))
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(p.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const args=[d,!reverse,reverse,rows,d+Math.abs(side)]
  ref(...args);actual(...args);actual.trim(frustum)
  frames++
  // Independently project transformed box corners over the entire sun path.
  // Even a caster behind the camera can leave a shadow in view.
  let nearestRemoved=Infinity,lastLit=62
  for(let j=0;j<uncut.length;j++){
   const input=uncut[j],output=cut[j]
   let cursor=0
   for(let i=0;i<input.count;i++){
    checked++
    let kept=cursor<output.count
    for(let k=0;kept&&k<16;k++)if(input.instanceMatrix.array[i*16+k]!==output.instanceMatrix.array[cursor*16+k])kept=false
    input.getMatrixAt(i,m);test.copy(input.geometry.boundingBox).applyMatrix4(m)
    const h=Math.max(0,test.max.y),low=Math.max(0,test.min.y),wind=.05*Math.max(h-2,0)
    projected.min.set(test.min.x+.48*low-wind,.021,test.min.z-.46*h)
    projected.max.set(test.max.x+.72*h+wind,.021,test.max.z-.36*low)
    // Calculate distance from the actual eye, independently of plane order.
    const view=cam.matrixWorldInverse.elements
    const depth=-(view[2]*(view[2]>0?projected.max.x:projected.min.x)+view[6]*.021+view[10]*(view[10]>0?projected.max.z:projected.min.z)+view[14])
    // Independently bound every projected triangle that could still be
    // visible, including one with a single corner on the near side of 62 m.
    const far=depth+Math.abs(view[2])*(projected.max.x-projected.min.x)+Math.abs(view[10])*(projected.max.z-projected.min.z)
    if(depth<=62)lastLit=Math.max(lastLit,far)
    if(kept){cursor++;continue}
    skipped++
    if(frustum.intersectsBox(projected)){
     assert(depth>62,'visible shadow lost '+[d,aspect,j,i])
     if(!input.material.defines.LEAFY){nearestRemoved=Math.min(nearestRemoved,depth);faded++}
    }
   }
   assert.equal(cursor,output.count)
   assert.equal(output.visible,cursor>0)
   if(frames%4)output.instanceMatrix.clearUpdateRanges()
  }
  assert(nearestRemoved>lastLit,'stencil may affect a visible shadow at '+d)
  for(let j=0;j<before.length;j++){
   const input=before[j],output=after[j]
   let cursor=0
   const tri=(input.geometry.index?.count||input.geometry.attributes.position.count)/3
   total+=input.count*tri;shown+=output.count*tri;src+=input.count;dst+=output.count
   for(let i=0;i<input.count;i++){
    const x=input.instanceMatrix.array,y=output.instanceMatrix.array
    let match=cursor<output.count&&x[i*16+14]===y[cursor*16+14]
    if(match){
     for(let k=0;k<16;k++)if(x[16*i+k]!==y[16*cursor+k]){match=false;break}
    }
    if(match){
     for(let k=0;k<3;k++)assert(input.instanceColor.array[i*3+k]===output.instanceColor.array[cursor*3+k])
     cursor++;continue
    }
    // Independent AABB check, transforming all 8 corners in Three.
    input.getMatrixAt(i,m);test.copy(bbs[j]).applyMatrix4(m)
    assert(!frustum.intersectsBox(test),'visible prop lost '+[d,j,i])
   }
   assert.equal(output.count,cursor)
   assert.equal(output.visible,cursor>0)
   output.instanceMatrix.clearUpdateRanges();output.instanceColor.clearUpdateRanges()
  }
 }
 for(let j=0;j<2;j++){
  const rows=state[j]
  check(0,0,402/874,true,rows)
  for(let k=0;k<=400;k++){
   const d=2*k,dx=Math.sin(d*.103)*3.2
   check(d,dx,j?874/402:402/874,false,rows)
   if(k%25===0)for(let ratio of [320/568,390/844,402/874,430/932,874/402]){
    check(d+.01,-dx,ratio,false,rows);check(d+.06,-dx+.02,ratio,false,rows)
   }
  }
  check(800,0,402/874,true,rows)
 }
 assert(skipped>0&&faded>0)
 return {checked,skipped,faded,frames,src,dst,total,shown,savedPct:100*(1-shown/total)}
}
console.log(run())
