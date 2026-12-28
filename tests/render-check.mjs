// Run from the project root with a previous dist directory (same design) as argv[2].
import {T,actor,arena,pipeline} from './headless.mjs'
import {Worker as Thread} from 'node:worker_threads'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {packRacers,loadDrawOrder} from '../dist/js/actors/actor.js'
import {buildCourse} from '../dist/js/world/circuit.js'
import {actions} from '../dist/js/actors/motion.js'
const base=resolve(process.argv[2])
const {SoftwareRenderer:Previous}=await import(pathToFileURL(base+'/software.mjs'))
for(const file of ['Ruatnec.glb','Centaur.glb','Horse.glb','Human.glb']){
 assert(readFileSync(base+'/'+file).equals(readFileSync('dist/assets/models/'+file)),file)
}
const src=actor(0,true).mesh.geometry
const original=src.index.array,order=new Uint16Array(readFileSync('dist/assets/models/race-order.bin').buffer)
const faces=a=>{
 const out=new Float64Array(a.length/3)
 for(let i=0;i<a.length;i+=3)out[i/3]=a[i]*4294967296+a[i+1]*65536+a[i+2]
 return out.sort()
}
assert.deepEqual(faces(original),faces(order))
const cache=(arr,k)=>{
 const seen=new Set();let miss=0
 for(let v of arr)if(!seen.has(v)){if(seen.size===k)seen.delete(seen.values().next().value);seen.add(v);miss++}
 return miss
}
console.log('Identical oriented face multiset',original.length/3,'FIFO 16 and 32 misses',...[original,order].map(i=>[cache(i,16),cache(i,32)]))
await loadDrawOrder()
for(let rows of [256,512,1024]){
 const s=new T.Scene(),subjects=Array.from({length:6},(_,i)=>actor(i,true))
 const sync=packRacers(s,subjects,rows)
 for(let j=0;j<19;j++){
  subjects.forEach((a,i)=>{a.group.visible=j%3===0||i!==j%6;a.motion(actions[(i+j)%19][0],(i+1)/7);a.group.position.set(i-3,0,-1500-j);a.group.rotation.y=3.4})
  sync()
  let off=0
  for(let m of s.children.filter(o=>o.visible&&o.geometry.attributes.skinIndex)){
   assert.equal(m.geometry.index.array[15000],order[15000])
   assert.equal(m.geometry.attributes.position,src.attributes.position)
   const sh={...T.ShaderLib.standard,uniforms:{}}
   m.material.onBeforeCompile(sh)
   let u=sh.uniforms
   for(let p=0;p<m.count;p++){
    let a=subjects.filter(a=>a.group.visible)[off++]
    assert(Math.abs(a.mesh.material.userData.tone.hue.value-u.coats.value[p*4+3])<1e-6)
    for(let i=0;i<25;i++)for(let x=0;x<3;x++)for(let y=0;y<4;y++)
     assert.equal(u.posePalette.value[p*300+i*12+x*4+y],a.mesh.skeleton.boneMatrices[i*16+y*4+x])
   }
  }
  assert.equal(off,subjects.filter(a=>a.group.visible).length)
 }
}
console.log('19 motions, 3 palette capacities checked on packed draws')
globalThis.Worker=class{
 constructor(url){
  const init='import {parentPort} from "node:worker_threads";globalThis.self={postMessage:(...args)=>parentPort.postMessage(...args)};await import("'+url.href+'");parentPort.on("message",data=>self.onmessage({data}))'
  const worker=this.worker=new Thread(new URL('data:text/javascript,'+encodeURIComponent(init)),{type:'module'})
  worker.on('message',data=>this.onmessage?.({data}))
  worker.on('error',e=>{throw e})
 }
 postMessage(...args){this.worker.postMessage(...args)}
 terminate(){return this.worker.terminate()}
}
const {c,renderer,cam,scene}=pipeline(402,874,true)
const older=new Previous(c);older.setSize(402,874)
await renderer.ready
// Set BOTH=1 to compare two independent worker pools on the same poses.
// The comparison reads the complete CPU frame before any OS compositing.
older.failed=!process.env.BOTH
for(const r of [renderer,older])r.g={putImageData(){}}
if(!older.failed){
 older.startPool(actor(0,true).mesh)
 for(let n=0;n<600&&!older.pool?.every(x=>x.ready);n++)await new Promise(r=>setTimeout(r,20))
 assert(older.pool?.every(x=>x.ready))
}
renderer.warm(actor(0,true).mesh)
for(let n=0;n<600&&!renderer.pool?.every(x=>x.ready);n++)await new Promise(r=>setTimeout(r,20))
const show=arena(scene,true),subjects=Array.from({length:6},(_,i)=>actor(i,true))
for(let a of subjects)scene.add(a.group)
cam.fov=62;cam.updateProjectionMatrix()
const left=buildCourse(()=>0),right=buildCourse(()=>.99),samples=[...left,...right.filter(r=>r.states.length>1)]
const times=[[],[]],renderers=[older,renderer],pixels=[0,0],flags=[0,0]
function next(r){return new Promise(resolve=>{r.onPresent=resolve;r.render(scene,cam)})}
let diff=0,peak=0
for(let f=-6;f<samples.length;f++){
 const sample=samples[Math.max(0,f)],d=sample.d-8
 const x=Math.sin(f*.2)
 cam.position.set(x,3.38,-d+7.22);cam.lookAt(x,1.18,-d-5.2)
 show(d,true,false,f<100?left:right,d+.5)
 for(let i=0;i<subjects.length;i++){
  let a=subjects[i],p=((f+20)*.017+i*.147)%1
  a.group.position.set((i-2.5)*1.1,0,-d-(i===2?0:i*.3+2.9))
  a.group.rotation.y=Math.PI+.2*Math.sin(f*.2+i)
  a.motion(actions[(f+19+i)%19][0],p)
 }
 for(const id of f%2?[1,0]:[0,1]){
  let r=renderers[id],start=performance.now()
  await next(r)
  if(f>=0)times[id].push(performance.now()-start)
 }
 if(f<0)continue
 if(!renderer.scenery||!renderer.pool?.every(x=>x.accelerated)) console.log('wasm',f,!!renderer.module,!!renderer.scenery,renderer.pool?.map(x=>[x.ready,x.accelerated]))
 assert(renderer.scenery&&renderer.pool.every(x=>x.accelerated))
 if(process.env.BOTH)assert(!older.failed&&older.pool.length===renderer.pool.length)
 const a=renderer.imd.data,b=older.imd.data
 let errors=0
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])errors++
 if(errors>0)console.log('delta at',f,errors)
 peak=Math.max(errors,peak);diff+=errors
 assert.equal(errors,0)
}
for(const r of renderers)r.stopPool()
const stats=a=>{a.sort((x,y)=>x-y);return [a.length,a[a.length>>1],a[Math.floor(a.length*.95)],a.reduce((x,y)=>x+y)/a.length]}
console.log({samples:samples.length,diff,peak,channels:renderer.imd.data.length*samples.length,ms:['n','median','p95','avg'],v6:stats(times[0]),current:stats(times[1])})
