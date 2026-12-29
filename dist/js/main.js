import * as T from '../vendor/three/three.module.min.js'
import {loadActor,loadDrawOrder,releaseActors,prepareRunner} from './actors/actor.js'
import {makeClock} from './render/clock.js'
import {makeEase} from './render/ease.js'
import {createRace,prepareField} from './race/race.js'
import {choice} from './navigation.js'
import {$,applyIcons,icon} from './ui.js'
import {createSound} from './audio/sound.js'
import {createTale} from './story/tale.js'
import {createMini} from './mini/play.js'
import {guardBack,guardTouch} from './touch.js'
applyIcons()
// Keep the full starting resolution throughout the race and both endings.
const ease=makeEase({steps:[1]})
const sound=createSound({changed:()=>paintSound()}),toggle=$('#sound')
function paintSound(){
 toggle.innerHTML=icon(sound.muted?'mute':'sound')
 toggle.setAttribute('aria-pressed',String(!sound.muted));toggle.title=sound.lost?'音を戻す':sound.muted?'音を出す':'音を消す'
 toggle.classList.toggle('lost',sound.lost)
}
paintSound()
// A key that has gone silent by itself brings the sound back with one tap.
toggle.onclick=()=>{if(sound.lost)sound.refresh();else sound.setMuted(!sound.muted);paintSound()}
setInterval(()=>{if(!document.hidden)sound.check()},1000)
// Browsers only start sound inside a tap or a key press. Sound is optional,
// so a refusal is left alone until the next one. The driving buttons send no
// click on a phone: the end of the touch has to count as well.
for(const type of ['click','keydown','pointerup','touchend'])window.addEventListener(type,e=>{if(!document.hidden&&!toggle.contains(e.target))sound.unlock()},{capture:true,passive:true})
guardTouch(document,window)
const keepPlace=guardBack(window,()=>{if(mini.active)mini.pause();else if(race?.racing)race.pause()})
for(const type of ['click','keydown'])window.addEventListener(type,keepPlace)
// The story covers the starting screen. The race draws nothing meanwhile.
const tale=createTale({sound,closed(){sound.forget('tale');sound.music('song',.6);clock?.schedule();$('#begin')?.focus?.({preventScroll:true,focusVisible:false})}})
// So does the small game on the same vase.
const mini=createMini({sound,closed(){sound.forget('mini');sound.pace(1);sound.music('song',.6,.6);clock?.schedule();$('#mini-game')?.focus?.({preventScroll:true,focusVisible:false})}})
const covered=()=>tale.active||mini.active
const canvas=$('#canvas'),stage=$('#rCanvas'),loading=$('#loading')
let renderer,race,clock,ready=false,started=false,disposed=false,lost=false,observer,resizeFrame=0,heartbeat=-Infinity
let selected=0,interrupted='',saved
try{
 saved=localStorage.getItem('ruatnec.coat')
 const mark=sessionStorage.getItem('ruatnec.stage')||''
 const m=/^run\|([0-9]{1,4})\|(cpu|gl)$/.exec(mark)
 if(m)interrupted='前回は '+Number(m[1])+' m 付近で記録が途切れました（'+(m[2]==='gl'?'WebGL 2':'補助描画')+'）。'
}catch{}
selected=choice(location.hash,saved)
function note(value){
 try{sessionStorage.setItem('ruatnec.stage',value)}catch{}
}
function remember(coat){
 selected=coat
 try{localStorage.setItem('ruatnec.coat',String(coat))}catch{}
}
function goBack(coat){
 remember(coat)
 note('ready')
 race.open(coat)
 clock.schedule()
}
function aspect(){
 if(!renderer||lost||!race)return
 const w=Math.max(stage.clientWidth,2),h=Math.max(stage.clientHeight,2)
 const ratio=Math.min(devicePixelRatio,1.45,Math.sqrt(1800000/(w*h)))*(renderer.soft?1:ease.scale)
 const key=[w,h,ratio].join(',')
 if(renderer.viewportKey===key)return
 renderer.viewportKey=key
 if(renderer.soft){renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)}
 else renderer.setDrawingBufferSize(w,h,ratio)
 race.resize(w/h)
}
function update(dt,now){
 if(document.hidden||disposed||lost||covered())return
 // The browser tells of a lost context a little later than it happens. Drawing
 // in between would only throw. The event below stops or restores the game.
 if(renderer.getContext?.().isContextLost())return
 race.frame(dt)
 if(!renderer.soft&&ease.tick(now,race.racing))aspect()
 if(now-heartbeat>2000){heartbeat=now;race.checkpoint()}
}
function queue(){
 if(disposed||document.hidden||resizeFrame||!ready)return
 resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;aspect()})
}
function suspend(){
 clock?.stop();sound.sleep()
 if(resizeFrame)cancelAnimationFrame(resizeFrame)
 resizeFrame=0;renderer?.stopPool?.();race?.pause();mini.pause()
}
function resume(){
 if(disposed||document.hidden||lost)return
 sound.wake()
 if(!started){started=true;build();return}
 if(ready){aspect();clock.start()}
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
window.addEventListener('pageshow',resume)
window.addEventListener('resize',queue)
window.addEventListener('pagehide',e=>{
 if(e.persisted){suspend();return}
 disposed=true;clock?.stop();observer?.disconnect()
 if(resizeFrame)cancelAnimationFrame(resizeFrame)
 tale.dispose();mini.dispose();race?.dispose();sound.dispose();releaseActors();renderer?.dispose()
 if(renderer&&!renderer.soft&&!lost)renderer.forceContextLoss?.()
 canvas.width=canvas.height=1;note('closed')
})
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();if(disposed)return
 lost=true;clock?.stop();race?.contextLost();$('#lost').hidden=false
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(disposed)return
 lost=false;renderer.viewportKey=null;renderer.shadowMap.enabled=false;$('#lost').hidden=true;resume()
})
async function build(){
 try{
  note('loading')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,stencil:true,powerPreference:'high-performance'})
  if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  else{
   const {SoftwareRenderer}=await import('./render/software.js')
   if(disposed)return
   renderer=new SoftwareRenderer(canvas)
  }
  document.documentElement.classList.toggle('cpu',!!renderer.soft)
  renderer.shadowMap.enabled=false
  // Overlap work that does not depend on the runner model with its transfer.
  const stopped=()=>disposed||lost||gl?.isContextLost()
  const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  // The runner must be ready right away. Give its one upload a separate
  // turn while the course programs are being linked.
  const models=loadActor('Ruatnec',renderer).then(async()=>{
   if(gl&&!stopped()){await paint();if(!stopped())prepareRunner(renderer)}
  })
  const [,,world]=await Promise.all([models,gl?loadDrawOrder():renderer.ready,
   gl?prepareField(renderer,paint,stopped):undefined])
  if(disposed)return
  race=createRace(renderer,goBack,note,interrupted,remember,sound,()=>tale.open(),()=>mini.open(),world)
  aspect();race.open(selected)
  // Do the first full menu draw before accepting a start tap.
  if(gl&&!stopped()){race.frame(0);await paint();if(disposed)return}
  observer=new ResizeObserver(queue);observer.observe(stage)
  clock=makeClock(renderer,update,()=>!document.hidden&&!lost&&!covered()&&race.needsFrame(),()=>race.refresh())
  if(!tale.seen&&!interrupted&&!location.hash)tale.open(true)
  ready=true;loading.hidden=true
  remember(selected);note('ready');if(!sound.muted)sound.preload()
  resume()
 }catch(error){
  if(disposed)return
  console.error(error);note('error')
  loading.innerHTML='<p>レースを読み込めませんでした。</p><button class="primary">再読み込み</button>'
  loading.querySelector('button').onclick=()=>location.reload()
 }
}
resume()
