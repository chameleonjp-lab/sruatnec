import {makeClock} from '../dist/js/render/clock.js'
import {Meter} from '../dist/js/race/diagnostic.js'
import assert from 'node:assert/strict'
// Reproducible virtual event queue. RAF timestamps, wall time, simulated
// worker completions and visibility changes are varied independently.
function exercise(soft,interval,work){
 let wall=0,id=0,schedule=new Map(),running=true,visible=true,draws=0,refresh=0,steps=0,elapsed=0,maxPending=0,tail=-1
 function add(callback,delay,kind){schedule.set(++id,{callback,when:wall+delay,kind});return id}
 const cancel=k=>schedule.delete(k)
 const host={performance:{now:()=>wall},requestAnimationFrame:fn=>add(fn,interval,'raf'),cancelAnimationFrame:cancel,setTimeout:(fn,ms)=>add(fn,ms,'timer'),clearTimeout:cancel}
 const renderer={soft,pending:0}
 const clock=makeClock(renderer,(dt,t)=>{
  assert(visible&&running);assert(dt>=0&&dt<=1);elapsed+=dt;steps++
  if(renderer.pending)return
  const commit=()=>{renderer.pending=0;draws++;renderer.idle?.()}
  if(soft&&work>0){renderer.pending=1;tail=add(commit,work,'worker')}else commit()
 },()=>running&&visible,()=>{refresh++},host)
 function until(limit){
  while(schedule.size){
   const [k,event]=[...schedule].sort((a,b)=>a[1].when-b[1].when)[0]
   if(event.when>limit)break
   schedule.delete(k);wall=event.when;event.callback(wall)
   const size=kind=>[...schedule.values()].filter(x=>x.kind===kind).length
   for(let name of ['timer','worker','raf'])assert(size(name)<=1)
   if(!soft)assert(!size('timer'))
   maxPending=Math.max(maxPending,schedule.size)
  }
  wall=limit
 }
 clock.start();clock.start();until(12000)
 const prior=draws
 clock.stop();clock.stop();visible=false;cancel(tail);renderer.pending=0
 until(90000);assert.equal(draws,prior);assert.equal(schedule.size,0)
 visible=true;clock.start();until(102000);clock.stop()
 cancel(tail);renderer.pending=0
 assert(elapsed<=24.001&&elapsed>=22.8)
 if(!soft)assert(draws===refresh)
 if(soft&&interval===1000)assert(draws>refresh*3)
 assert.equal(schedule.size,0)
 return {soft,interval,work,refresh,draws,maxPending}
}
for(const p of [[false,1000/60,0],[false,1000/120,0],[true,1000/60,12],[true,1000,24],[true,1000,120],[true,1000,0]])console.log(exercise(...p))
const meter=new Meter({soft:true})
meter.last=1
for(let i=1;i<=120;i++){meter.sample(1+i*1000/60);if(i%60===0)meter.refresh()}
assert.equal(meter.frames,120);assert.equal(meter.presentations,2)
const report=meter.report();assert.equal(report.kind.slice(0,4),'soft');assert.equal(report.average,60);assert.equal(report.lost,0)
console.log('one clock, no backlog, no hidden frames, separate refresh counts')
