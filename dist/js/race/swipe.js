// Steering by the finger anywhere on the picture: sideways changes the lane,
// upwards jumps. It answers while the finger still moves, not when it lifts.
// One stroke gives one lane. Without lifting, a turn into another direction
// counts as a new stroke, so "to the right, then up" is one movement. A turn has
// to be longer than a stroke: the way back of a thumb is not meant to steer.
export const STROKE=24,TURN=52
export function createSwipe(surface,act,enabled=()=>true){
 const held=new Map()
 surface.onpointerdown=e=>{
  if(!enabled()||e.pointerType==='mouse')return
  try{surface.setPointerCapture?.(e.pointerId)}catch{}
  held.set(e.pointerId,{x:e.clientX,y:e.clientY,last:''})
 }
 surface.onpointermove=e=>{
  const h=held.get(e.pointerId);if(!h)return
  const x=e.clientX-h.x,y=e.clientY-h.y,side=Math.abs(x)>Math.abs(y)
  // Going on the same way only moves the point from which a turn is measured.
  const way=side?(x<0?'left':'right'):y<0?'leap':'down'
  if(way===h.last){h.x=e.clientX;h.y=e.clientY;return}
  if(Math.max(Math.abs(x),Math.abs(y))<(h.last?TURN:STROKE))return
  h.x=e.clientX;h.y=e.clientY;h.last=way
  if(way!=='down')act(way)
 }
 const release=e=>held.delete(e.pointerId)
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=release
 return {release,clear:()=>held.clear()}
}
// A steering button or key that is kept down goes on lane by lane. Browsers inside
// apps do not always tell that the finger has gone, so nothing here waits for that
// alone: the last one pressed counts, any sign of the finger being gone ends it,
// and without a sign it ends after as many lanes as there are.
const FIRST=.32,NEXT=.285,MOST=4
export function createHold(act){
 let now=null
 return {
  get on(){return !!now},
  // `by` is the pointer or the key, `at` the button under the finger.
  press(key,by,at){now={key,by,at,wait:FIRST,left:MOST}},
  release(by){if(now&&now.by===by)now=null},
  // Fingers that are on the glass, as the browser lists them with every touch.
  touches(list){if(now?.at&&!Array.from(list||[]).some(t=>now.at.contains(t.target)))now=null},
  clear(){now=null},
  tick(dt){
   if(!now||(now.wait-=dt)>0)return
   const h=now;act(h.key);h.wait=NEXT
   if(--h.left<=0&&now===h)now=null
  }
 }
}
