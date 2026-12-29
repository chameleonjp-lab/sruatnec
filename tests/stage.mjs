import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import {buildCourse, LENGTH, CUE} from '../dist/js/world/circuit.js'
import {obstacle} from '../dist/js/world/obstacles.js'
// Exercise every stop of the 25 mechanisms. Confirm each shape changes,
// shares the chosen stop at the cue, and stays stable for a trailing runner.
const record=(row,t)=>{
 let list=[]
 let fn=k=>(...a)=>{assert(a.every(Number.isFinite));list.push([k,...a])}
 obstacle({box:fn('box'),col:fn('col'),bush:fn('bush'),ring:fn('ring')},row,t)
 return list
}
const unique=new Set(),variants=new Set()
for(let row of buildCourse(()=>0)){
 const first=record(row,0)
 assert(first.length>=6)
 const normalized=JSON.stringify(first.map(([type,c,x,y,d,...r])=>[type,c,x,y,Number((d-row.d).toFixed(5)),...r]))
 unique.add(normalized)
 if(row.states.length===2){
  const last=record(row,1),mid=record(row,.44)
  assert.notDeepEqual(first,last,row.name)
  assert.notDeepEqual(mid,last,row.name)
  assert.notDeepEqual(mid,first,row.name)
  variants.add(row.id)
 }
}
assert.equal(unique.size,50)
assert.equal(variants.size,25)
let frames=0,visible=0,peak=0,locked=0
for(let soft of [false,true]){
 const s=new T.Scene(),show=arena(s,soft)
 const objects=s.children.filter(o=>o.isInstancedMesh),source=objects.map(o=>o.instanceMatrix.array)
 // The field comes first: three shapes, and with a GPU also crowns, cloth and grass.
 const active=objects.slice(-4),lead=objects.length-8
 assert.equal(lead,soft?3:6)
 for(let mode of [0,1]){
  const rows=buildCourse(()=>mode)
  for(let i=0;i<=LENGTH*2;i++){
   const d=i/2
   show(d,true,false,rows,d)
   // Three lights, and the two in the box behind the finish line.
   assert.equal(s.children.length,objects.length+4)
   let n=0,items=0
   objects.forEach((o,i)=>{
    assert(o.count<=o.instanceMatrix.count)
    assert.equal(o.instanceMatrix.array,source[i])
    if(o.visible){n++;items+=o.count}
   })
   visible=Math.max(visible,n);peak=Math.max(peak,items);frames++
  }
  for(let o of rows.filter(o=>o.states.length===2)){
   let d=o.d-CUE
   show(d-5,true,false,rows,d-5)
   assert(active.some(x=>x.visible))
   show(d,true,false,rows,d)
   assert(active.every(x=>!x.visible))
   let stable=objects.slice(lead,lead+4).map(m=>m.instanceMatrix.version)
   show(d,true,false,rows,d+1)
   assert.deepEqual(objects.slice(lead,lead+4).map(m=>m.instanceMatrix.version),stable)
   locked++
  }
  for(let d of [0,LENGTH]){
   show(d,false,true,rows,d)
   assert(objects.slice(lead).every(o=>!o.visible))
  }
 }
}
console.log({unique:unique.size,moving:variants.size,frames,visible,peak,locked})
