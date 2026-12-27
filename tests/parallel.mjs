import {T,actor,arena,pipeline} from './headless.mjs'
import {Worker as Thread} from 'node:worker_threads'
import assert from 'node:assert/strict'
const sceneOf=()=>{
 const {c,renderer,scene,cam}=pipeline(402,700,true)
 cam.fov=62;cam.updateProjectionMatrix()
 const show=arena(scene,true),actors=Array.from({length:6},(_,i)=>{const a=actor(i,true);scene.add(a.group);a.group.rotation.y=Math.PI;return a})
 function step(i){
  let d=1+i*.055
  cam.position.set(0,3.38,-d+7.22);cam.lookAt(0,1.18,-d-5.2);show(d)
  for(let j=0;j<6;j++){
   const a=actors[j];a.group.position.set((j-2.5)*1.16,0,-d-(j===2?0:2.4+j*.18))
   a.motion('run',(i*.053+j*.17)%1)
  }
  return new Promise(resolve=>{renderer.onPresent=resolve;renderer.render(scene,cam)})
 }
 return {renderer,step}
}
const a=sceneOf(),b=sceneOf();a.renderer.failed=true
globalThis.Worker=class {
 constructor(url){
  const init='import {parentPort} from "node:worker_threads";globalThis.self={postMessage:(...args)=>parentPort.postMessage(...args)};await import("'+url.href+'");parentPort.on("message",data=>self.onmessage({data}))'
  const worker=this.worker=new Thread(new URL('data:text/javascript,'+encodeURIComponent(init)),{type:'module'})
  worker.on('message',data=>this.onmessage({data}))
  worker.on('error',e=>{console.error(e);this.onerror()})
 }
 postMessage(...args){this.worker.postMessage(...args)}
 terminate(){return this.worker.terminate()}
}
const single=[],parallel=[]
for(let t=-9;t<40;t++){
 const order=t%2===0?[a,b]:[b,a]
 for(let f of order){
  const start=performance.now()
  await f.step(t+10)
  await new Promise(resolve=>setImmediate(resolve))
  if(t>=0)(f===a?single:parallel).push(performance.now()-start)
 }
 if(t>=0){
  assert(b.renderer.pool?.every(o=>o.ready))
  const x=a.renderer.imd.data,y=b.renderer.imd.data
  let bad=0
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])bad++
  assert(bad<5,'channel differences '+bad)
 }
}
b.renderer.stopPool()
console.log('Compare 40 matching frames, [median, p95] ms',...[single,parallel].map(arr=>[arr.sort((a,b)=>a-b)[20],arr[38]]))
