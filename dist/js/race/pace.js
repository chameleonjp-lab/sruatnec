// One 100 Hz clock shared by human and CPU runners. Scaling the velocity
// for displacement leaves the underlying acceleration and hit response alone.
export const SLOW_TICKS=200, COST=.12
export const multiplier=(ticks,ramp)=>1-COST*Math.min(1,ticks/20,ramp/12)
export function startJump(r){
 r.ramp=r.slow?Math.round(Math.min(1,r.slow/20,r.ramp/12)*12):0
 r.slow=SLOW_TICKS
 r.jumps++
}
export function stepSpeed(r,desired,dt){
 const speed=r.v/r.scale
 const base=speed+Math.max(-10*dt,Math.min(desired-speed,6.1*dt))
 if(r.slow){
  r.scale=multiplier(r.slow,++r.ramp)
  --r.slow
 }else r.scale=1
 r.v=base*r.scale
}
// Invert the horizontal travel during the first part of a jump. The ramp
// takes 12 ticks, followed by a constant speed through the whole flight.
export function takeoffTime(r,gap){
 const v=Math.max(3,r.v/r.scale)
 const ramp=r.slow?Math.round(Math.min(1,r.slow/20,r.ramp/12)*12):0
 const left=12-ramp
 return (gap/v-COST*left*(left-1)/2400)/(1-COST)
}
