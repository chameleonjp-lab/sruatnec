import * as T from '../vendor/three/three.module.min.js'
import {loadActor,loadDrawOrder,releaseActors,prepareRunner,runnerBytes} from './actors/actor.js'
import {makeClock} from './render/clock.js'
import {makeEase,desk,deskEase,sharpness} from './render/ease.js'
import {createRace,prepareField} from './race/race.js'
import {choice} from './navigation.js'
import {animateMenu,bindMenu,paintMenu,prepared,menuKey} from './menu.js'
import {$,applyIcons,icon} from './ui.js'
import {createSound} from './audio/sound.js'
import {createTale} from './story/tale.js'
import {createMini} from './mini/play.js'
import {guardBack,guardTouch} from './touch.js'
import {language,languages,speak,t,translate,wanted} from './words.js'
import {createCounter} from './starts.js'
const countStart=createCounter()
applyIcons()
// A phone keeps its full starting resolution throughout the race and both
// endings. A computer starts much finer, so it may step back when it is late.
const ease=makeEase(desk?deskEase:{steps:[1]})
const sound=createSound({changed:()=>paintSound()}),toggle=$('#sound')
function paintSound(){
 toggle.innerHTML=icon(sound.muted?'mute':'sound')
 toggle.setAttribute('aria-pressed',String(!sound.muted));toggle.title=t(sound.lost?'soundBack':sound.muted?'soundOn':'soundOff')
 toggle.setAttribute('aria-label',toggle.title);toggle.dataset.lost=t('soundBack')
 toggle.classList.toggle('lost',sound.lost)
}
paintSound()
// The words come first. Without them the page still opens, in the last resort
// in Japanese, which is part of the program.
function reword(){translate();paintSound()}
const spoken=speak(wanted()).catch(()=>speak('ja')).then(reword)
// One key opens the list; a choice repaints whatever is on the screen.
const tongues=$('#languages')
$('#language').onclick=()=>{
 tongues.querySelector('div').innerHTML=languages.map(([id,name])=>'<button lang="'+id+'" data-id="'+id+'" aria-pressed="'+(id===language())+'"'+(id===language()?' autofocus':'')+'>'+name+'</button>').join('')
 tongues.showModal()
}
tongues.onclick=async e=>{
 const id=e.target.closest?.('button')?.dataset.id
 if(id)try{
  if(await speak(id,true)){
   // An address that names a language must not undo the choice on a reload.
   const url=new URL(location.href)
   if(url.searchParams.has('lang')){url.searchParams.set('lang',id);history.replaceState(history.state,'',url)}
   reword();if(ready)race.open(selected);else if(loading.hidden)stand()
  }
 }catch{return}
 tongues.close()
}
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
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||covered()||!loading.hidden||sheet.hidden||sheet.className!=='start'||document.querySelector('dialog[open]'))return
 if(menuKey(e))e.preventDefault()
})
// The story covers the starting screen. The race draws nothing meanwhile, but
// it goes on getting ready.
const tale=createTale({sound,closed(){sound.forget('tale');sound.music('song',.6);clock?.schedule();confess();$('#begin')?.focus?.({preventScroll:true,focusVisible:false})}})
// So does the small game on the same vase.
const mini=createMini({sound,countStart,closed(){sound.forget('mini');sound.pace(1);sound.music('song',.6,.6);clock?.schedule();confess();$('#mini-game')?.focus?.({preventScroll:true,focusVisible:false})}})
const covered=()=>tale.active||mini.active
const canvas=$('#canvas'),stage=$('#rCanvas'),loading=$('#loading'),sheet=$('#racePanel')
let renderer,race,clock,ready=false,started=false,disposed=false,lost=false,broken=false,observer,resizeFrame=0
let selected=0,saved
try{saved=localStorage.getItem('ruatnec.coat')}catch{}
selected=choice(location.hash,saved)
function remember(coat){
 selected=coat
 try{localStorage.setItem('ruatnec.coat',String(coat))}catch{}
}
function goBack(coat){
 remember(coat)
 race.open(coat)
 clock.schedule()
}
function aspect(){
 if(!renderer||lost||!race)return
 const w=Math.max(stage.clientWidth,2),h=Math.max(stage.clientHeight,2)
 const ratio=sharpness(w,h,devicePixelRatio,desk&&!renderer.soft)*(renderer.soft?1:ease.scale)
 const key=[w,h,ratio].join(',')
 if(renderer.viewportKey===key)return
 renderer.viewportKey=key
 if(renderer.soft){renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)}
 else renderer.setDrawingBufferSize(w,h,ratio)
 race.resize(w/h)
}
function update(dt,now){
 if(document.hidden||disposed||lost||mini.active)return
 // The browser tells of a lost context a little later than it happens. Drawing
 // in between would only throw. The event below stops or restores the game.
 if(renderer.getContext?.().isContextLost())return
 if(tale.active){race.tend();return}
 race.frame(dt)
 if(!renderer.soft&&ease.tick(now,race.racing))aspect()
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
 canvas.width=canvas.height=1
})
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();if(disposed)return
 lost=true;clock?.stop();race?.contextLost();$('#lost').hidden=false
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(disposed)return
 lost=false;renderer.viewportKey=null;renderer.shadowMap.enabled=false;$('#lost').hidden=true;resume()
})
// The starting screen as it stands while the race is still on its way.
function stand(){
 paintMenu(sheet,selected)
 bindMenu(sheet,{pick:remember,start(){},story:()=>tale.open(),mini:()=>mini.open()})
}
function front(){
 stand();loading.hidden=true;sound.music('song',.6)
 if(!tale.seen&&!location.hash)tale.open(true)
 let before=performance.now(),late=0
 const beat=now=>{
  if(ready||broken||disposed)return
  requestAnimationFrame(beat)
  // Every picture of the band is paid for by the race that is being prepared.
  // A device that is late already gets four a second instead of all.
  const spent=now-before
  if(spent>60)late=8
  if(late&&spent<250)return
  if(late)late--
  before=now
  if(!covered())animateMenu(selected,Math.min(.25,Math.max(0,spent/1000)))
 }
 requestAnimationFrame(beat)
}
// The least that a race needs, by its share of the usual waiting time. The
// download of the runner is counted in bytes, the rest in finished steps.
const shares={runner:.62,order:.04,shape:.08,field:.18,race:.08},got={}
let told=0
function gain(part,x){
 got[part]=Math.max(got[part]||0,Math.min(1,x))
 let sum=0
 for(const k in got)sum+=shares[k]*got[k]
 // Every new figure repaints the panel. Five a second are enough to read while
 // the bytes come in.
 const now=performance.now()
 if(part==='runner'&&x<1&&now-told<200)return
 told=now;prepared(Math.min(.99,sum))
}
// A failure waits for the end of the story or the small game.
function confess(){
 if(!broken||disposed||covered())return
 loading.hidden=false
 loading.innerHTML='<p>'+t('failed')+'</p><button class="primary">'+t('reload')+'</button>'
 loading.querySelector('button').onclick=()=>location.reload()
}
async function build(){
 try{
  prepared(null)
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,stencil:true,powerPreference:'high-performance'})
  if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  else{
   const {SoftwareRenderer}=await import('./render/software.js')
   if(disposed)return
   renderer=new SoftwareRenderer(canvas)
  }
  document.documentElement.classList.toggle('cpu',!!renderer.soft)
  renderer.shadowMap.enabled=false
  const stopped=()=>disposed||lost||gl?.isContextLost()
  const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  // The downloads start first. The story and the starting screen need none of
  // them, so they are shown at once, and the rest is done behind them.
  const runner=loadActor('Ruatnec',renderer,size=>gain('runner',size/runnerBytes)).then(async()=>{
   gain('runner',1)
   // Give its one upload a separate turn while the course is being linked.
   if(gl&&!stopped()){await paint();if(!stopped())prepareRunner(renderer)}
   gain('shape',1)
  })
  const order=(gl?loadDrawOrder():Promise.resolve(renderer.ready)).then(()=>gain('order',1))
  runner.catch(()=>{});order.catch(()=>{})
  await spoken
  if(disposed)return
  front()
  await paint()
  let steps=0
  const step=()=>{gain('field',++steps/5);return paint()}
  const world=gl&&!stopped()?await prepareField(renderer,step,stopped):undefined
  gain('field',1)
  await Promise.all([runner,order])
  if(disposed)return
  race=createRace(renderer,goBack,remember,sound,()=>tale.open(),()=>mini.open(),world,countStart)
  aspect();race.open(selected,false,true);gain('race',.5)
  // Do the first full menu draw before accepting a start tap.
  if(gl&&!stopped()){race.frame(0);await paint();if(disposed)return}
  observer=new ResizeObserver(queue);observer.observe(stage)
  clock=makeClock(renderer,update,()=>!document.hidden&&!lost&&!covered()&&race.needsFrame(),()=>race.refresh())
  ready=true;prepared(1)
  remember(selected);if(!sound.muted)sound.preload()
  resume()
 }catch(error){
  if(disposed)return
  console.error(error)
  broken=true;confess()
 }
}
resume()
