// Compare a camera that advances smoothly with one that jumps directly
// to the same view. Compare the submissions before clipping, including
// shadow casters, finish props and the reverse view when going back home.
import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import assert from 'node:assert/strict'
const make=()=>{
 const scene=new T.Scene(),show=arena(scene,false),meshes=[]
 scene.traverse(m=>{if(m.isInstancedMesh)meshes.push(m)})
 return {show,meshes}
}
const direct=make(),racing=make()
function compare(d,reverse=false){
 for(const {show} of [direct,racing])show(d,!reverse,reverse)
 for(let i=0;i<direct.meshes.length;i++){
  const a=direct.meshes[i],b=racing.meshes[i]
  assert.equal(a.count,b.count)
  for(const k of ['instanceMatrix','instanceColor']){
   if(!a[k])continue
   const size=a[k].itemSize*a.count*4
   assert(Buffer.from(a[k].array.buffer,0,size).equals(Buffer.from(b[k].array.buffer,0,size)),[i,k,d,reverse])
  }
 }
}
for(const step of [.45,3.25]){
 compare(0,true);compare(0)
 for(let d=0;d<800;d+=16){
  for(let k=step;k<16;k+=step)racing.show(d+k)
  compare(d+16)
 }
 compare(800,true)
}
racing.show(1);racing.show(2)
compare(326);compare(100);compare(0,true)
console.log('PASS scenery in every section, partial work, jumps and reverse views')
