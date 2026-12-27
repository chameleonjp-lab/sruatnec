import {stepSpeed,takeoffTime} from '../dist/js/race/pace.js'
// No DOM, no renderer. Probe all lanes with the same crossing and move logic as in the race.
import assert from 'node:assert/strict'
import {course,makeBands,offset,xAt,LENGTH,jumpTiles,CUE} from '../dist/js/world/circuit.js'
import {Meet} from '../dist/js/race/meet.js'
import {trial} from '../dist/js/race/diagnostic.js'
import {cross} from '../dist/js/race/crossing.js'
import {readFileSync} from 'node:fs'
assert.equal(LENGTH,1600)
assert.equal(course.length,100)
assert.equal(new Set(course.map(o=>o.name)).size,100)
assert.equal(course.filter(r=>r.states.length>1).length,18)
if(process.argv[2]){
 const data=JSON.parse(readFileSync(process.argv[2]))
 assert.deepEqual(course.map(o=>[o.name,o.states,o.d]),data.courses.flatMap((c,i)=>c.obstacles.map(r=>[r.name,r.states,160*i+r.at_m])))
}
for(let [j,r] of course.entries()){
 assert.equal(j+1,r.id)
 assert(r.d-(course[j-1]?.d||0)>=13)
 assert(r.end<LENGTH)
 for(const mask of r.states)assert.match(mask,/^[.XWHJBFUS]{6}$/)
}
const base=new Meet(trial())
const speeds=[7.55,8.1],launch=[.34,.40,.49,.57,.64]
let safe=0,unsafe=0,checks=0,bad=[],coverage={}
function clear(row,l,speed,when){
 const k=row.lanes[l]
 let r={...base.me,i:1,obs:row.id-1,l,d:row.d-7,x:xAt(l),v:speed,move:0,attack:null}
 base.course[r.obs]=row
 let took=false
 for(let n=0;n<145&&r.obs<row.id;n++){
  if(when&&!took&&takeoffTime(r,row.d+offset(k)-r.d)<=when){base.jump(r);took=true}
  stepSpeed(r,speed,.01);r.d+=.01*r.v
  cross(base,r,row)
  if(r.jump>=0){r.jump+=.01;if(r.jump>1.04)r.jump=-1}
 }
 assert(r.obs===row.id&&r.clears<=1)
 return !!r.clears
}
for(const row of course){
 for(const lanes of row.states){
  let o={...row,lanes};o.bands=makeBands(o)
  for(let l=0;l<6;l++){
   const k=lanes[l]
   coverage[k]=(coverage[k]||0)+1
   for(const v of speeds)for(const trigger of [0,...launch]){
    const expected=trigger?k!== 'X'&&k!=='U':k==='.'||k==='U'
    const pass=clear(o,l,v,trigger)
    if(expected!==pass)bad.push({id:o.id,l:l+1,k,v,trigger,expected,pass})
    checks++;if(pass)safe++;else unsafe++
   }
  }
 }
}
console.log({coverage,checks,safe,unsafe,bad:bad.length,examples:bad.slice(0,6)})
if(bad.length)console.log([...new Set(bad.map(o=>o.k+' '+o.trigger+' '+o.v))])
assert.equal(bad.filter(f=>!f.trigger||f.trigger===.49).length,0)
// Bitsets for every lane reachable without taking any hit, plus every
// possible stop sequence. Preserve multiplicity across merged route states.
let expanded=0
for(let origin=0;origin<6;origin++){
 let states=new Map([[String(1<<origin),1]])
 for(let [idx,o] of course.entries()){
  let next=new Map()
  for(let lanes of o.states)for(let [key,n] of states){
   const [mask,oldMask]=key.split(':')
   let reach=0
   for(let l=0;l<6;l++)if(!'XS'.includes(lanes[l])){
    const end=(o.d+offset(lanes[l]))/8.1-(jumpTiles.includes(lanes[l])?.5:.09)
    for(let j=0;j<6;j++)if(mask&(1<<j)){
     const last=idx?course[idx-1].end/8.1+(jumpTiles.includes(oldMask[j])?.55:.01):0
     const start=Math.max(last,(o.d-CUE)/8.1+.20)
     if(end-start>=Math.abs(j-l)*1.24/3.95)reach|=1<<l
    }
   }
   assert(reach,{o,lanes,key})
   const k=reach+':'+lanes;next.set(k,(next.get(k)||0)+n)
  }
  states=next
 }
 for(let count of states.values())expanded+=count
}
console.log('feasible single runner start/stop combinations',expanded)
assert.equal(expanded,6*2**18)
assert.equal(bad.length,0)
