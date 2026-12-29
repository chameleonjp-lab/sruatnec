// Steering by the finger anywhere on the picture: sideways changes the lane,
// upwards jumps. It answers while the finger still moves, not when it lifts.
// One stroke gives one lane. Without lifting, a turn into another direction
// counts as a new stroke, so "to the right, then up" is one movement.
export const STROKE=24
export function createSwipe(surface,act){
 const held=new Map()
 surface.onpointerdown=e=>{
  if(e.pointerType==='mouse')return
  try{surface.setPointerCapture?.(e.pointerId)}catch{}
  held.set(e.pointerId,{x:e.clientX,y:e.clientY,last:''})
 }
 surface.onpointermove=e=>{
  const h=held.get(e.pointerId);if(!h)return
  const x=e.clientX-h.x,y=e.clientY-h.y,side=Math.abs(x)>Math.abs(y)
  // Going on the same way only moves the point from which a turn is measured.
  const way=side?(x<0?'left':'right'):y<0?'leap':'down'
  if(way===h.last){h.x=e.clientX;h.y=e.clientY;return}
  if(Math.max(Math.abs(x),Math.abs(y))<STROKE)return
  h.x=e.clientX;h.y=e.clientY;h.last=way
  if(way!=='down')act(way)
 }
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>held.delete(e.pointerId)
}
