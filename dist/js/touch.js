// Keeps a finger from zooming the page or leaving it in the middle of a race.
// iOS Safari ignores the zoom limits in the viewport tag, so three kinds of
// touch are cancelled here: two fingers at once, a quick second tap, and one
// that starts on the side edge, where the swipe back to the last page begins.
// A cancelled touch sends no click, so a still finger gets its click back.
export const EDGE=26,AGAIN=350,STILL=14
export function guardTouch(page,view,now=()=>performance.now()){
 const held=new Map(),options={capture:true,passive:false};let last=-Infinity
 const stop=e=>{if(e.cancelable!==false)e.preventDefault()}
 // The driving buttons and the strokes over the race work on pointer events and
 // never need the browser. Browsers inside apps, that of X for one, would take a
 // stroke to the right as "back to the timeline": they get nothing of it.
 const steering=e=>e.target.closest?.('#gameButtons,#miniPlay,#rCanvas')
 function start(e){
  const drive=steering(e)
  let side=false;for(const t of e.changedTouches)side||=t.clientX<EDGE||t.clientX>view.innerWidth-EDGE
  if(!drive&&!side&&e.touches.length<2&&now()-last>AGAIN)return
  stop(e)
  if(!drive)for(const t of e.changedTouches)held.set(t.identifier,[t.clientX,t.clientY,t.target])
 }
 function move(e){
  if(e.touches.length>1||steering(e))stop(e)
  for(const t of e.changedTouches){const h=held.get(t.identifier);if(h&&Math.hypot(t.clientX-h[0],t.clientY-h[1])>STILL)held.delete(t.identifier)}
 }
 function end(e){
  last=now()
  for(const t of e.changedTouches){
   const h=held.get(t.identifier);if(!h)continue
   held.delete(t.identifier);stop(e)
   if(e.type==='touchend')h[2].click?.()
  }
 }
 page.addEventListener('touchstart',start,options);page.addEventListener('touchmove',move,options)
 page.addEventListener('touchend',end,options);page.addEventListener('touchcancel',end,options)
 for(const type of ['gesturestart','gesturechange','gestureend','dblclick'])page.addEventListener(type,stop,options)
}
// One spare history entry: the first "back" stays here and stops the race, a
// second one without touching the page leaves. Browsers skip an entry that was
// made without a tap or a key, so it is only made from one.
export function guardBack(view,stayed){
 const kept=()=>view.history.state?.ruatnec===true
 view.addEventListener('popstate',()=>{if(!kept())stayed()})
 return ()=>{if(!kept())try{view.history.pushState({ruatnec:true},'')}catch{}}
}
