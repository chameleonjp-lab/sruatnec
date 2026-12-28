import assert from 'node:assert/strict'
import {Meet,canStrike,LENGTH} from '../dist/js/race/meet.js'
import {trial,pilot} from '../dist/js/race/diagnostic.js'
import {takeoffTime} from '../dist/js/race/pace.js'
import {line} from '../dist/js/race/strategy.js'
import {xAt,buildCourse,jumpTiles,offset,makeBands} from '../dist/js/world/circuit.js'
const solo=i=>{
 const g=new Meet(trial())
 g.bot=()=>{}
 g.course=[];g.carrots.length=0;g.me=g.list[i]
 for(const r of g.list){if(r!==g.me)r.finish=1;else r.v=r.top}
 return g
}
for(let i=0;i<6;i++){
 let flat=solo(i),h=solo(i)
 const a=flat.me,b=h.me
 assert(h.jump(b))
 for(let t=0;t<200;t++){
  flat.tick(.01);h.tick(.01)
  assert(b.v<a.v);assert.equal(b.slow,199-t)
  if(t<100){assert(!h.jump(b));assert.equal(b.slow,199-t)}
 }
 assert(Math.abs(a.d-b.d-1.6761)<1e-5)
 h.tick(.01);assert.equal(b.v,a.v)
 for(let ticks of [105,150,181,193,199,200,205]){
  let r=solo(i),x=r.me;assert(r.jump(x))
  for(let j=0;j<ticks;j++)r.tick(.01)
  const old=x.v;assert(r.jump(x));r.tick(.01)
  assert(x.v<=old+.04);assert.equal(x.slow,199)
  assert(x.v>=x.top*.88-1e-5);assert.equal(x.jumps,2)
  for(let j=0;j<200;j++)r.tick(.01)
  assert.equal(x.slow,0);assert.equal(x.v,x.top)
 }
}
const g=new Meet(trial())
let flats=0
for(let r of g.list){
 const row={lanes:'JJ.JJJ',states:['JJ.JJJ'],d:13}
 g.course=[row]
 for(let other of g.list)other.finish=other===r?0:1
 r.d=0;r.v=7.55;r.x=xAt(3);r.l=r.goal=3
 assert.equal(line(g,r,row),2);flats++
}
const contacts=[0,0],checks=[0,0],jumps=[0,0],total=[0,0]
for(let stop=0;stop<2;stop++){
 let g=new Meet(()=>stop?.99:0)
 g.pilot=pilot
 while(g.finishers.length<6&&g.time<400){
  for(let r of g.list)r.was=r.obs
  g.tick(.01)
  for(let r of g.list){
   if(r.was!==r.obs){assert.equal(r.obs,r.was+1);checks[stop]++}
   if(!r.finish){assert(r.slow<=200&&r.slow>=0);assert(r.v<=9.100001)}
  }
 }
 for(let r of g.list){assert.equal(r.obs,50);assert.equal(r.d,LENGTH);total[stop]+=r.clears;contacts[stop]+=r.strikes;jumps[stop]+=r.jumps}
}
assert.deepEqual(checks,[300,300])
console.log({flats,repeatedJumps:42,checks,jumps,total,contacts})
