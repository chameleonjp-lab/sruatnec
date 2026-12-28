import {LENGTH,xAt} from '../world/circuit.js'
// Carrots on the track. Whoever is behind eats one and speeds up. The leader
// may not: a carrot at the leader's feet is kicked into the next lane, where
// those behind can still get it.
// By place at the moment of the bite: extra speed in m/s, and for how long.
// About 0.7 m won in second place, 2.6 m in sixth. In 340 trial
// races each, the player won 21 % running normally, 18 % staying last on
// purpose for the first half and 8 % without the effect of the carrots.
export const FLIGHT=.5,PAIR=.5,power=[null,null,[.7,1],[.9,1.15],[1.1,1.3],[1.3,1.5],[1.55,1.7]]
const {abs,min,max,floor}=Math
// Where a carrot may lie: after a landing and before the next takeoff.
const head=row=>row.end+3.2,tail=row=>(row?row.d:LENGTH)-4.6
const wall=(row,l)=>!!row&&row.states.some(s=>s[l]==='X')
export function sow(course,random){
 // One number from the race, then a sequence of their own.
 let seed=floor(random()*4294967296)>>>0
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),list=[]
 for(let i=0;i<course.length;i++){
  // On the flat: after the landing, before the next takeoff, in a lane that
  // no wall closes on either side.
  const row=course[i],next=course[i+1],from=head(row),to=tail(next)
  const lanes=[0,1,2,3,4,5].filter(l=>!wall(row,l)&&!wall(next,l))
  if(!lanes.length)continue
  // Between every two obstacles, one or two in different lanes.
  for(let n=rand()<PAIR&&lanes.length>1?2:1;n>0;n--){
   const l=lanes.splice(floor(rand()*lanes.length),1)[0]
   list.push({id:list.length,l,x:xAt(l),d:from+(to-from)*rand(),end:to,next,after:course[i+2],state:'lie',t:0,span:FLIGHT,by:-1,place:0,fx:0,fd:0,kicks:0})
  }
 }
 list.rand=rand
 return list
}
export function forage(g,dt){
 for(const c of g.carrots){
  if(c.state==='gone')continue
  c.t+=dt
  if(c.state==='fly'){if(c.t>=c.span){c.state='lie';c.t=0}continue}
  if(c.state==='eaten'){if(c.t>.42)c.state='gone';continue}
  let r=null
  for(const o of g.list){
   if(o.finish||abs(o.d-c.d)>.4||abs(o.x-c.x)>.56||o.fail>0||o.hit>.3||o.jump>.16&&o.jump<.86)continue
   if(!r||o.d>r.d)r=o
  }
  if(!r)continue
  c.by=r.i;c.t=0
  const place=g.position(r)
  if(place>1){
   // A second bite never weakens the first one.
   const [speed,time]=power[place];if(r.sweet<=0||speed>r.zest)r.zest=speed
   c.state='eaten';r.sweet=max(r.sweet,time);r.bites++;r.place=c.place=place
   if(!r.i)g.events.push([place+'位の人参！ '+['','ちょっと加速','加速','ぐんと加速','大きく加速','猛加速'][place-1],.8])
   continue
  }
  // It has to come down in front of those who follow, so it flies faster than
  // they run. Without room before the next obstacle it goes over it.
  const sides=[c.l-1,c.l+1].filter(l=>l>=0&&l<6),open=(...rows)=>sides.filter(l=>rows.every(row=>!wall(row,l)))
  const reach=r.v*FLIGHT+1.2+1.4*g.carrots.rand(),over=c.next&&c.d+reach>c.end&&open(c.next,c.after)
  c.fx=c.x;c.fd=c.d
  let free
  if(over?.length&&tail(c.after)>head(c.next)){
   free=over;c.d=min(tail(c.after),max(c.d+reach,head(c.next)+1.2*g.carrots.rand()))
   c.next=c.after;c.after=c.next&&g.course[g.course.indexOf(c.next)+1];c.end=tail(c.next)
  }else{free=open(c.next);c.d=max(c.d+.6,min(c.end,c.d+reach))}
  if(!free.length)free=sides
  c.span=max(.2,(c.d-c.fd)/(r.v+4))
  c.l=free[floor(g.carrots.rand()*free.length)];c.x=xAt(c.l);c.state='fly';c.kicks++;r.kicks++
  if(!r.i)g.events.push(['1位は拾えない！ 隣へ蹴った',.8])
 }
}
// Metres won by a bite in this place, compared with a usual one.
export const worth=place=>place>1?power[place][0]*power[place][1]/1.5:0
// The nearest carrot a runner in this lane would reach before the next row.
export function ahead(g,r,l,until){
 for(const c of g.carrots)if(c.l===l&&(c.state==='lie'||c.state==='fly')&&c.d>r.d+.5&&c.d<until)return c
 return null
}
