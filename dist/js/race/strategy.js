import {takeoffTime} from './pace.js'
import {ahead,worth} from './carrots.js'
import {xAt,offset,jumpTiles,CUE,laneAt} from '../world/circuit.js'
const {abs,min,max,sign}=Math
// Only judgement, temperament and execution differ. No extra speed or access
// to input, to an unseen stop of a mechanism or to a different collision test.
// anticipation, tolerance of crowds, commitment to attack, evasiveness, timing spread, appetite
const styles=[
 [1,.97,.63,.7,.078,.9],   // instrumented player
 [1.38,1.46,.40,.83,.088,.8],
 [.74,.69,.86,.52,.134,1.15],
 [1.12,.95,.63,.91,.110,.75],
 [.96,.78,.76,.64,.122,1.2],
 [1.47,1.20,.52,.74,.098,.85]
]
const burden=k=>k==='X'?20:k==='H'?1.08:k==='W'?.94:k==='S'?.96:jumpTiles.includes(k)?.84:k==='U'?.03:0
const preview=new WeakMap()
function future(row,l){
 if(!row)return 0
 let costs=preview.get(row.states)
 if(!costs){costs=new Float64Array(6);for(let j=0;j<6;j++)costs[j]=forecast(row,j);preview.set(row.states,costs)}
 return costs[l]
}
function forecast(row,l){
 if(!row)return 0
 // Fixed rows can be seen in advance. For an unsettled machine plan over
 // both stops. Never use the preselected final state to break a tie.
 let cost=0
 for(let lanes of row.states){
  let best=20
  for(let k=0;k<6;k++)best=min(best,burden(lanes[k])+abs(l-k)*.46)
  cost+=best
 }
 return cost/row.states.length
}
const etaFor=(r,row,l)=>(row.d+offset(row.lanes[l])-r.d)/max(3,r.v)
export function line(game,r,row){
 const [anticipate,caution,attack,,,appetite]=styles[r.i],hunger=appetite*(.45+.55*worth(game.position(r)))*(game.position(r)>1?1:0)
 let best=1e4,pick=r.l
 const next=game.course[r.obs+1],soon=game.course[r.obs+2]
 const eta=(row.d-r.d)/max(3,r.v),late=eta<.89
 for(let l=0;l<6;l++){
  const k=row.lanes[l]
  if(k==='X')continue
  const x=xAt(l),turn=abs(x-r.x)/3.95,landing=r.jump<0?0:max(0,.72-r.jump)*.5
  const time=etaFor(r,row,l)
  const free=time-(jumpTiles.includes(k)?.38:.09)-max(landing,r.hit-.25,r.attack?.t<.46?.46-r.attack.t:0)
  const risk=max(0,turn-free)
  const changes=l!==r.goal
  let cost=burden(k)+turn*.85+risk*6+anticipate*(future(next,l)*.64+future(soon,l)*.18)
  if(changes)cost+=late?.59:.20
  if(hunger){const c=ahead(game,r,l,row.d);if(c&&(c.d-r.d)/max(3,r.v)>turn-.1)cost-=hunger}
  if(l!==r.l)cost+=max(0,.54-time)*5
  if(r.jump>=0&&k==='U'&&time+r.jump<.77)cost+=6
  for(let other of game.list){
   if(other===r||other.finish)continue
   const gap=other.d-r.d,relative=gap+(other.v-r.v)*min(eta,.7)
   if(relative>3.8&&relative<9&&l===other.l)cost-=.34
   if(abs(relative)>3.8)continue
   const dx=abs(x-other.x),same=l===other.l
   // Avoid converging on the same gap. Favor an adjacent passing lane
   // when in range to challenge a runner, instead of aiming at its back.
   if(same||dx<.6)cost+=caution*(same?1.68:.72)*max(0,1-abs(relative)/2.15)
   if(other.attack?.target===r.i&&!other.attack.spent&&dx<1.47)cost+=.75
   if(abs(dx-1.24)<.3&&relative>-.3&&relative<1.25&&r.cd<=.15&&time>1)cost-=.45*attack
   if(relative>.9&&relative<3.8&&same)cost-=.22
  }
  cost+=abs(l-(r.i%2?2:3))*.017
  if(cost<best){best=cost;pick=l}
 }
 return pick
}
function dodge(g,r,row,eta){
 if(r.jump>=0||r.hit>0||r.fail>0||r.attack||r.guard>0)return false
 for(let o of g.list){
  let a=o.attack
  if(!a||a.target!==r.i||a.spent||a.t<.095||a.t>.22||a===r.noticed)continue
  r.noticed=a
  if(g.rand()>styles[r.i][3])return false
  const from=laneAt(r.x)
  for(let dir of [sign(r.x-o.x)||1,sign(o.x-r.x)||-1]){
   const to=from+dir
   if(to<0||to>5||r.move>.07)continue
   if(row&&eta<1.38&&(row.lanes[to]==='X'||eta<.8))continue
   if(g.list.some(s=>s!==r&&!s.finish&&abs(s.d-r.d)<.93&&abs(s.x-xAt(to))<.73))continue
   r.goal=to;r.think=.32;g.move(r,sign(to-r.l));r.dodges++;return true
  }
  // Safe only far enough before the next takeoff.
  if(eta>1.72&&g.jump(r)){r.dodges++;return true}
 }
 return false
}
export function steer(g,r,dt){
 const o=g.course[r.obs],dist=o?o.d-r.d:999,eta=dist/max(3,r.v)
 const shown=o&&(o.states.length===1?dist<16:dist<=CUE)
 const profile=styles[r.i]
 r.think-=dt
 if(r.threat>0){r.threat-=dt;if(dodge(g,r,o,eta))return}
 if(r.hit>.28||r.fail>.29)return
 if(shown&&r.decided!==r.obs){
  r.decided=r.obs;r.think=0;r.goal=r.l
  r.take=.499+(g.rand()+g.rand()-1)*profile[4]
 }
 if(r.think<=0){
  r.think=.13+g.rand()*.075
  if(shown&&eta>.28&&r.jump<0){
   const prev=r.goal
   r.goal=line(g,r,o)
   if(prev!==r.goal)r.replans++
  }else if(eta>1.9&&r.jump<0&&r.move<=0){
   // Close a little of a lateral gap on a straight, with time to leave it.
   let want=r.l,near=6
   for(let s of g.list)if(s!==r&&!s.finish&&s.d>r.d+.4&&s.d-r.d<near){
    near=s.d-r.d;want=s.l
   }
   r.goal=abs(want-r.l)>1?r.l+sign(want-r.l):r.l
  }
  if(!r.attack&&r.cd<=0&&r.jump<0&&r.shove<=0&&r.hit<=0&&r.fail<=0){
   const k=shown?o.lanes[r.goal]:'.'
   const room=eta>(jumpTiles.includes(k)?1.13:.79)+abs(xAt(r.goal)-r.x)/3.95
   if(room&&r.goal===r.l&&g.rand()<profile[2]){
    const shoulder=g.near(r,true)
    if(shoulder&&(shoulder.l===r.l||abs(r.x-shoulder.x)<.76||g.rand()<.52)){
     if(g.push(r))return
    }
    const other=g.near(r)
    if(other&&!other.hit&&abs(other.x-xAt(other.l))<.62&&other.d>r.d-.21)g.headbutt(r)
   }
  }
 }
 if(r.goal!==r.l&&r.move<=.001&&eta>.19&&r.jump<0)g.move(r,sign(r.goal-r.l))
 if(shown&&r.jump<0){
  const l=abs(r.x-xAt(r.goal))<.85?r.goal:laneAt(r.x)
  if(jumpTiles.includes(o.lanes[l])){
   const time=takeoffTime(r,o.d+offset(o.lanes[l])-r.d)
   if(time<=r.take&&time>.245)g.jump(r)
  }
 }
}
