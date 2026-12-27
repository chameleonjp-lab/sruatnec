import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import {buildCourse} from '../dist/js/world/circuit.js'
import assert from 'node:assert/strict'
const run=()=>{
 const a=new T.Scene(),b=new T.Scene()
 const ref=arena(a,false),actual=arena(b,false)
 const before=a.children.filter(c=>c.isInstancedMesh),after=b.children.filter(c=>c.isInstancedMesh)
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
  for(let k=0;k<=800;k++){
   const d=2*k,dx=Math.sin(d*.103)*3.2
   check(d,dx,j?874/402:402/874,false,rows)
   if(k%25===0)for(let ratio of [320/568,390/844,402/874,430/932,874/402]){
    check(d+.01,-dx,ratio,false,rows);check(d+.06,-dx+.02,ratio,false,rows)
   }
  }
  check(1600,0,402/874,true,rows)
 }
 return {frames,src,dst,total,shown,savedPct:100*(1-shown/total)}
}
console.log(run())
