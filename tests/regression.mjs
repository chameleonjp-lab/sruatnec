// Compare the skin with the previous checkout, then replay the new course twice per seed.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Meet,LENGTH,course} from '../dist/js/race/meet.js'
import {pilot,trial} from '../dist/js/race/diagnostic.js'
import assert from 'node:assert/strict'
const base=resolve(process.argv[2])

function source(path){
 const b=readFileSync(path+'/Ruatnec.glb'),end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end))
 function bytes(i){
  let v=g.bufferViews[i],a=end+8+v.byteOffset
  return b.subarray(a,a+v.byteLength)
 }
 return {g,bytes}
}
const old=source(base),current=source('dist/assets/models')
assert.deepEqual(old.g.meshes,current.g.meshes)
assert.deepEqual(old.g.skins,current.g.skins)
assert.deepEqual(old.g.nodes,current.g.nodes)
for(let i=0;i<old.g.bufferViews.length;i++)assert(old.bytes(i).equals(current.bytes(i)),i+' binary')
assert.deepEqual(old.g.animations,current.g.animations.slice(0,old.g.animations.length))
assert(readFileSync('dist/js/race/forehead.js').equals(readFileSync(base+'/forehead.mjs')))
console.log({same:old.g.bufferViews.length,animations:old.g.animations.length})
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
let finished=0,ticks=0,order=new Set(),butts=0
const n=Number(process.env.RUNS||60)
for(let i=0;i<n;i++){
 const a=new Meet(rng(i*173+2)),b=new Meet(rng(i*173+2))
 function input(g,t){
  const r=g.me
  if(!r.finish&&i%3)pilot(g)
  if(t%83===0&&i%4===0)g.move(r,((t/83)&1)?1:-1)
  if(t%101===0&&i%5===0)g.push(r)
  if(t%47===0&&i%7===0)g.headbutt(r)
 }
 for(let t=0;t<44000&&b.finishers.length<6;t++){
  for(const g of [a,b]){input(g,t);g.tick(.01)}
  ticks++
  if(t%113===0)assert.deepEqual(a.list,b.list)
 }
 assert.equal(b.finishers.length,6)
 assert.deepEqual(a.finishers,b.finishers)
 for(let r of b.finishers){
  assert.equal(r.obs,course.length);assert.equal(r.d,LENGTH);finished++;butts+=r.butts
 }
 order.add(b.finishers[0].i)
}
let last
for(let dt of [1/120,1/60,1/30,1/15,1/8,.625,1]){
 let g=new Meet(trial());g.pilot=pilot
 while(!g.done)g.advance(dt)
 if(last)assert.deepEqual(last,g.list)
 last=g.list
}
console.log({runs:n,finished,ticks,first:[...order],butts,schedules:7})
