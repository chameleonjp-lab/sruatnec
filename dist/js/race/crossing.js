import {profiles,samples} from './clearance.js'
import {jumpTiles,laneAt,offset,SPACING} from '../world/circuit.js'
const {abs,min,max,round}=Math
// Retiming does not change the pose or the duration of a jump.
export function leapTime(r){
 const a=r.apex,h=r.jump<=a?a:1.04-a
 const u=max(0,min(1,(r.jump<=a?r.jump:r.jump-a)/h)),d=.50-.91*h
 return (r.jump<=a?0:.50)+.50*u+(r.jump<=a?1:-1)*d*u*(1-u)
}
function touches(r,band,rel,pose){
 const k=band.k,dx=r.x-band.x
 if(abs(dx)>SPACING*.5+.18)return false
 if(k==='X')return abs(rel)<.405
 if(k==='U'&&pose<0)return false
 for(let i=0;i<band.pieces.length;i++){
  const [z,depth,height]=band.pieces[i],q=z-rel
  if(pose<0){if(abs(q)<depth+.115)return true;continue}
  const mask=profiles[round(height*100)]
  for(let s=0;s<2;s++){
   const j=pose*4+s*2
   if(mask[j]>mask[j+1])continue
   // Each leg has its own forward extent. Never bridge a split stride.
   const side=k==='U'?0:(s===0?.085:-.085)
   if(abs(dx+side)>SPACING*.5+(k==='U'?.18:.10))continue
   if(q+depth>=mask[j]*.01&&q-depth<=mask[j+1]*.01)return true
  }
 }
 return false
}
// Evaluate the crossed parts at 100 Hz in world space. Never award a
// shortcut by changing lanes between the front edge and the rear edge.
export function cross(g,r,o){
 const rel=r.d-o.d
 if(rel< -2.2)return
 if(!r.fault){
  const pose=r.jump<0?-1:round(leapTime(r)*samples)
  for(let l=max(0,laneAt(r.x)-1);l<=min(5,laneAt(r.x)+1);l++){
   const band=o.bands[l]
   if(!band||!touches(r,band,rel,pose))continue
   const k=band.k
   r.fault=k;r.boost=r.sweet=0
   if(k==='S'){r.v*=.78;r.wet=.36}
   else{
    r.fail=.78;r.jump=-1;r.attack=null;r.shove=0;r.bump=null;r.hit=0;r.v*=.39
    r.guard=max(r.guard,.98)
   }
   if(!r.i)g.events.push([k==='X'?'壁に接触':k==='U'?'頭が門に接触':k==='S'?'足を取られた！':k==='W'?'奥まで届かない！':'引っかかった！',.62])
   break
  }
  if(!r.mark){
   const k=o.lanes[laneAt(r.x)]
   if(rel>=offset(k)){
    r.mark=k
    r.precise=jumpTiles.includes(k)&&r.jump>=0&&abs(r.jump-.49)<.102
   }
  }
 }
 if(r.d<o.end)return
 if(!r.fault){
  r.clears++
  if(r.precise){if(!r.i)g.events.push(['好タイミング！',.5])}
  else if(!r.i)g.events.push([jumpTiles.includes(r.mark)?'飛越成功':'すり抜けた！',.41])
 }
 r.obs++;r.fault='';r.mark='';r.precise=false;r.goal=r.l;r.think=0
}
