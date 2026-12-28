import assert from 'node:assert/strict'
import {Meet,LENGTH,course,canStrike,strikePose} from '../dist/js/race/meet.js'
import {duration} from '../dist/js/race/forehead.js'
function match(dx=1.24,dz=0){
 let g=new Meet(()=>.42);g.bot=()=>{}
 for(let r of g.list){r.top=r.v=7.55;r.cd=0;r.d=2;r.l=2}
 let a=g.me,b=g.list[1]
 for(let r of g.list.slice(2)){r.finish=1;r.d=LENGTH}
 b.x=a.x+dx;b.d+=dz;b.l=dx===0?2:dx<0?1:3
 return {g,a,b}
}
let count=0
for(let [x,z] of [[1.24,0],[-1.24,0],[0,1.07],[1.24,.27],[-1.24,.22]]){
 let {g,a,b}=match(x,z)
 assert(g.headbutt(a))
 assert(!g.headbutt(a))
 for(let i=0;i<25;i++){g.tick(.01);assert(!b.hit)}
 while(a.attack?.t<.49&&!b.hit)g.tick(.01)
 assert(b.hit>0,[x,z]+' hit missing')
 let p=strikePose(a)
 assert(Math.hypot(p.hx-b.x,p.hz-b.d-.075)<=.24601)
 assert.equal(a.butts,1);assert(b.v<=2.1)
 assert(!g.jump(b)&&!g.headbutt(b))
 for(let i=0;i<300;i++)g.tick(.01)
 assert.equal(a.butts,1);assert.equal(b.hit,0);assert(canStrike(a))
 count++
}
for(let [x,z] of [[2.4,0],[0,-1.24],[1.24,1.47],[0,2]]){
 let {g,a}=match(x,z)
 // Nobody in reach: the player strikes the air, a rival keeps its head.
 const r=g.list[1],from=r.x;r.x=99;assert(!g.near(r)&&!g.headbutt(r));r.x=from
 assert(g.strike(a,'butt'));for(let i=0;i<130;i++)g.tick(.01)
 assert.equal(a.butts,0);assert(!g.list.some(o=>o.hit));assert(!a.attack&&canStrike(a));count++
}
for(let how of ['left','jump','guard','finish','fail']){
 let {g,a,b}=match()
 assert(g.headbutt(a))
 if(how==='left')g.move(b,1)
 if(how==='jump')g.jump(b)
 if(how==='guard')b.guard=3
 if(how==='finish')b.finish=1
 if(how==='fail')b.fail=.78
 for(let i=0;i<110;i++)g.tick(.01)
 assert(!b.hit&&!a.butts,how)
 count++
}
{
 const {g,a,b}=match()
 assert(g.headbutt(a)&&g.headbutt(b))
 for(let i=0;i<67;i++)g.tick(.01)
 assert(a.hit!==b.hit);assert.equal(a.butts+b.butts,1);count++
}
{
 const {g,a,b}=match()
 g.move(b,-1);g.advance(.109)
 assert(g.push(a));assert(!b.hit)
 g.advance(.27);assert(b.hit>0);assert.equal(a.strikes,1);assert.equal(a.butts,0);count++
}
let wins=0,hits=0,attacks=0,received=0,cleared=0,passed=0,pushes=0,avoids=0,replans=0
const races=240
const {pilot}=await import('../dist/js/race/diagnostic.js')
const {jumpTiles,offset,safeLane}=await import('../dist/js/world/circuit.js')
let n=0,all=0,order=Array(6).fill(0),sectors=Array(10).fill(0)
const sides=new Map(course.filter(o=>o.states.length===2).map(o=>[o.id,new Set()]))
for(let seed=0;seed<races;seed++){
 let base=1723+seed*104729,g=new Meet(()=>((base=(Math.imul(base,1664525)+1013904223)>>>0)/4294967296)),a=g.me
 let step=0,was=false
 const style=seed%6
 if(style===1||style===5)g.pilot=pilot
 for(let o of g.course)if(sides.has(o.id))sides.get(o.id).add(o.state)
 while(!g.done&&g.time<440){
  let o=g.course[a.obs],eta=o?(o.d+offset(o.lanes[a.l])-a.d)/Math.max(a.v,3):99
  if(style===2||style===4){
   // Manual-equivalent controls with a delayed lane change, no look-ahead.
   if(o&&o.d-a.d<11&&a.move<=0&&o.lanes[a.l]==='X')g.move(a,Math.sign(safeLane(o,a.l)-a.l))
   if(o&&jumpTiles.includes(o.lanes[a.l])&&eta<=.52&&eta>.28)g.jump(a)
   if(style===4&&eta>1.22&&canStrike(a)&&g.near(a))g.headbutt(a)
  }else if(style===3){
   if(step%61===0)g.move(a,(step/61)%2?1:-1)
   if(step%47===0)g.jump(a)
   if(step%83===0)g.push(a)
  }
  if(a.hit>0&&!was)received++
  was=!!a.hit
  let dt=[.00833,.01667,.033,.05,.09,.146,.21,.37][Math.floor(seed/6)%8]
  g.advance(++step%57===0?.35:dt)
  for(let r of g.list){
   assert(Number.isFinite(r.v+r.d+r.phase+r.x));assert(Math.abs(r.x)<=3.41&&r.d<=LENGTH&&r.v>=0&&r.v<=9.101)
   assert(r.butts<=r.attempts&&r.clears<=r.obs)
   if(r.strikes>(r.reported||0)){sectors[Math.min(9,Math.floor(r.d/80))]++;r.reported=r.strikes}
  }
 }
 assert(g.done&&a.obs===course.length&&a.finish>0)
 while(g.finishers.length<6&&g.time<440)g.tick(.01)
 assert.equal(g.finishers.length,6)
 assert.equal(new Set(g.finishers).size,6)
 if(a.clears===course.length)cleared++
 if(g.rank()===1)wins++
 order[g.finishers[0].i]++
 for(let r of g.list){
  assert(r.finish&&r.obs===course.length&&r.d===LENGTH)
  if(!r.i)continue
  attacks+=r.attempts;hits+=r.butts;pushes+=r.strikes-r.butts;passed+=r.clears;avoids+=r.dodges;replans+=r.replans;n++
 }
 all+=6
}
assert([...sides.values()].every(s=>s.size===2))
console.log(JSON.stringify({scenarios:count,races,wins,cleared,hits,attacks,received,pushes,avoids,replans,all,order,sectors,bots:n,passed,avg:passed/n}))
assert(wins>0&&wins<races&&cleared&&hits>0&&hits<attacks&&received)
assert(order.every(n=>n>0)&&sectors.every(n=>n>0)&&pushes&&avoids&&passed/n>45)
