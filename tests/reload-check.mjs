// Stress completion races without creating a browser. Simulate a late
// cross-thread response, a timeout and teardown while a pose is in flight.
import {actor,pipeline} from './headless.mjs'
import assert from 'node:assert/strict'
const live=new Set()
let made=0,killed=0,late=0,accepted=0
class Queue{
 constructor(){made++;live.add(this)}
 postMessage(data){if(data.geometry)this.onmessage({data:{ready:true}});else this.latest=data.id}
 undo(){let cb=this.onmessage,id=this.latest;return ()=>{late++;cb({data:{id,n:0,buffer:new Float64Array(1)}})}}
 terminate(){assert(live.delete(this));killed++}
}
globalThis.Worker=Queue
let model=actor(0,true).mesh
let arr=[model,model,model,model,model,model]
const {renderer:r}=pipeline(402,874,true)
await r.ready
function send(){
 r.race=true
 r.warm(model)
 assert(r.launch(arr))
 assert(r.pending>0)
 return [...live].map(w=>w.undo())
}
r.onPresent=()=>accepted++
for(let i=0;i<100;i++){
 const q=send()
 if(i%4===0)r.cancel()
 if(i%4===1)r.stopPool()
 if(i%4===2){r.setSize(i%8===2?320:430,i%8===2?568:932);assert(!r.pending)}
 if(i%4===3){[...live][0].onerror();assert(r.failed);r.failed=false}
 const current=send()
 const left=r.pending
 for(let call of q)call()
 assert(r.pending===left&&accepted===i)
 for(let call of current.reverse())call()
 assert(r.pending===0&&accepted===i+1)
 r.stopPool()
 assert(live.size===0)
}
const timers=new Map(),nativeSet=globalThis.setTimeout,nativeClear=globalThis.clearTimeout
let handled=0;r.idle=()=>handled++
globalThis.setTimeout=(cb,ms)=>{const key={};timers.set(key,{ms,cb});return key}
globalThis.clearTimeout=k=>timers.delete(k)
try{
 const q=send()
 assert.equal(timers.size,1)
 const timeout=timers.get(r.watch)
 assert.equal(timeout.ms,3500);timeout.cb()
 for(let call of q)call()
 assert(r.failed&&!r.pending&&!live.size&&timers.size===0&&handled===1)
 r.failed=false
 const last=send()
 r.dispose();r.dispose()
 for(let call of last)call()
 r.warm(model)
 assert(!live.size&&timers.size===0&&r.disposed&&r.canvas.width===1&&r.canvas.height===1)
 assert(r.imd===null&&r.z===null&&r.scenery===null&&made===killed&&accepted===100)
}finally{globalThis.setTimeout=nativeSet;globalThis.clearTimeout=nativeClear}
console.log({made,killed,replies:late,accepted,timeout:handled,live:live.size,timers:timers.size})
