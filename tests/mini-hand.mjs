// A hand that plays the small game by looking ahead: it finds every moment at
// which a tap or a long press leads through, and takes the middle of the widest
// stretch. Those stretches show how fair the course is.
import {HALF,TALL,AIR,STEP,makeRun} from '../dist/js/mini/run.js'
const arc=hold=>{const r=makeRun(()=>.5),ys=[];r.press();do{if(ys.length===hold)r.release();r.step();ys.push(r.y)}while(r.air);return ys}
export const TAP=arc(4),LONG=arc(60)
const GRID=1/60
export function windows(things,from,v,depth=3){
 const near=things.filter(o=>o.x+o.w/2>from-HALF&&o.x-o.w/2<from+v*4.5),memo=new Map()
 const hits=(x,y)=>near.some(o=>o.k!=='gap'&&y<o.y+o.h-.07&&y+TALL>o.y+.07&&Math.abs(o.x-x)<o.w/2+HALF-.07)
 const hole=x=>near.some(o=>o.k==='gap'&&x>o.x-o.w/2+.1&&x<o.x+o.w/2-.1)
 // How far he may walk before something stops him.
 const wall=x=>{let q=Infinity;for(const o of near){if(o.k!=='gap'&&o.y+.07>=TALL)continue;const a=o.x-o.w/2+(o.k==='gap'?.1:.07-HALF);if(o.x+o.w/2>x-HALF+.07&&a<q&&!(o.k==='gap'&&x>o.x+o.w/2-.1))q=a}return q}
 const fly=(x,ys)=>{for(let i=1;i<ys.length;i+=2)if(hits(x+v*STEP*(i+1),ys[i]))return null;const e=x+v*STEP*ys.length;return hole(e)?null:e}
 const open=(x,n)=>{
  if(!n)return true
  const key=n+'|'+Math.round(x*40);if(memo.has(key))return memo.get(key)
  const stop=wall(x);let ok=stop>x+v*1.7
  for(let t=0;!ok&&t<1.7&&x+v*t<=stop;t+=GRID*2)for(const ys of [TAP,LONG]){const e=fly(x+v*t,ys);if(e!==null&&open(e,n-1)){ok=true;break}}
  memo.set(key,ok);return ok
 }
 const stop=wall(from);if(stop>from+v*1.7)return null
 const list=[]
 for(const ys of [TAP,LONG]){let a=null,b=0
  for(let t=0;t<1.75;t+=GRID){const x=from+v*t,e=x<=stop?fly(x,ys):null,good=e!==null&&e>stop&&open(e,depth-1);if(good){a??=t;b=t}else if(a!==null){list.push({a,b,long:ys===LONG});a=null}}
  if(a!==null)list.push({a,b,long:ys===LONG})}
 return list.sort((p,q)=>(q.b-q.a)-(p.b-p.a))
}
// late: seconds by which this hand is off, as a function. told: hears of every
// jump and how wide the best moment for it was.
export function makeHand(run,late=()=>0,told=()=>{}){
 let aim=null,up=0,look=0
 return dt=>{
  if(up>0&&(up-=dt)<=0)run.release()
  if(run.air||run.over||run.done){aim=null;look=0;return}
  if(!aim){
   if((look-=dt)>0)return
   const list=windows(run.things,run.d,run.speed)
   if(!list){look=.1;return}
   const best=list[0]
   if(!best){told(0,run);look=.05;return}
   told(best.b-best.a,run,best);aim={wait:Math.max(0,(best.a+best.b)/2+late()),long:best.long}
  }
  if((aim.wait-=dt)<=0){run.press();up=aim.long?.34:.05;aim=null;look=.1}
 }
}
