// Always let the display drive the hardware path. In a visible CPU-only
// window a delayed RAF can otherwise leave a finished canvas untouched for
// almost a second. Never accumulate draws in front of the raster workers.
export function makeClock(renderer,step,active,refresh,host=window){
 const time=()=>host.performance.now()
 let raf=0,timer=0,previous=0,display=0,running=false
 function clear(){if(timer){host.clearTimeout(timer);timer=0}}
 function schedule(){
  if(!running||timer||renderer.pending||!renderer.soft||!active())return
  const now=time()
  timer=host.setTimeout(recover,Math.max(1,Math.ceil(Math.max(display+64,previous+1000/60)-now)))
 }
 function render(now){
  const dt=Math.min(1,Math.max(0,(now-previous)/1000))
  previous=now;step(dt,now)
 }
 function paint(){
  if(!running)return
  raf=host.requestAnimationFrame(paint)
  const now=display=time()
  clear()
  refresh()
  if(!renderer.soft||now-previous>=6)render(now)
  schedule()
 }
 function recover(){
  timer=0
  if(!running||!active()||renderer.pending)return
  const now=time()
  if(now-display>=63&&now-previous>=16)render(now)
  schedule()
 }
 function start(){
  if(running)return
  running=true;display=previous=time()
  raf=host.requestAnimationFrame(paint)
  schedule()
 }
 function stop(){
  running=false;clear()
  if(raf)host.cancelAnimationFrame(raf)
  raf=0
 }
 if(renderer.soft)renderer.idle=schedule
 return {start,stop,schedule}
}
