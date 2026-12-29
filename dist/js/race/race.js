import {takeoffTime} from './pace.js'
import * as T from '../../vendor/three/three.module.min.js'
import {restore,receive,champion,ceremonyCamera,buildCourt,duration,glowIn,glowOut,magic,captionAt,joy} from '../actors/celebrate.js'
import {backstage} from './backstage.js'
import {pilot,trial,Meter} from './diagnostic.js'
import {CUE,offset,jumpTiles} from '../world/circuit.js'
import {warmups} from '../actors/motion.js'
import {actor,coarseness,packRacers} from '../actors/actor.js'
import {arena} from '../world/arena.js'
import {Meet,LENGTH,course,canStrike,strikePose,leapTime} from './meet.js'
import {$,icon,coats} from '../ui.js'
import {stands} from '../world/stands.js'
import {watch,noiseAt} from './reactions.js'
import {silent} from '../audio/sound.js'
import {mood} from '../world/mood.js'
import {life} from '../world/life.js'
import {sparks} from '../world/sparks.js'
import {patch} from '../world/carrots.js'
import {frieze} from '../story/frieze.js'
import {lament,lamentCamera,lamentCaption,gloom,score,nightAt,cut,over} from '../actors/lament.js'
function field(renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.13,135)
 const showAhead=arena(scene,renderer.soft)
 const people=stands(scene,renderer.soft)
 const day=mood(scene,showAhead.lights,renderer.soft,$('#sky')),alive=life(scene,renderer.soft,showAhead.material),bits=sparks(scene,renderer.soft),crop=patch(scene,renderer.soft)
 return {scene,cam,showAhead,people,day,alive,bits,crop}
}
// Start on the track while the runners are still downloading. The menu
// faces backwards: hills, clouds and carrots are first drawn at the count.
// Linking alone leaves some drivers doing their costly work at first draw.
// Exercise those programs on the actual canvas, one batch per paint, under
// the loading screen. No race, timers, opponents or sound are running yet.
export async function prepareField(renderer,step,stopped){
 const world=field(renderer),{scene,cam,day,crop}=world
 const groups=[day.far,[day.deck],crop.meshes]
 const view=renderer.getViewport(new T.Vector4())
 const objects=groups.flat().map(m=>[m,m.visible,m.count,m.boundingSphere])
 try{
  for(const [m] of objects)m.visible=false
  if(stopped())return world
  if(renderer.compileAsync)await renderer.compileAsync(scene,cam)
  else renderer.compile(scene,cam)
  cam.position.z=8
  for(const group of groups){
   await step()
   if(stopped())return world
   for(const m of group){m.visible=true;if(m.isInstancedMesh)m.count=1}
   renderer.setViewport(0,0,1,1)
   renderer.render(scene,cam)
   for(const m of group)m.visible=false
  }
  world.prepared=true
 }finally{
  for(const [m,visible,count,bounds] of objects){
   m.visible=visible
   if(m.isInstancedMesh){m.count=count;m.boundingSphere=bounds}
  }
  cam.position.z=0
  if(!stopped())renderer.setViewport(view)
 }
 return world
}
export function createRace(renderer,leave,note=()=>{},interrupted='',remember=()=>{},sound=silent,story=()=>{},mini=()=>{},world=field(renderer)){
 const {scene,cam,showAhead,people,day,alive,bits,crop}=world,witness=watch()
 const calm=typeof window.matchMedia==='function'&&!!window.matchMedia('(prefers-reduced-motion: reduce)').matches
 let rush=0,trail=0,lost=false,rank=1,played=0,script=joy,jolt=0,settled=.64
 const subjects=Array.from({length:6},(_,i)=>actor(i,true))
 const pack=packRacers(scene,subjects,renderer.capabilities?.maxVertexUniforms||0)
 let playerTag=document.createElement('div');playerTag.id='you';playerTag.textContent='YOU';$('#hud').append(playerTag)
 const ring=new T.Mesh(new T.RingGeometry(.44,.51,40),new T.MeshBasicMaterial({color:0xffde82,side:T.DoubleSide}))
 ring.rotation.x=-Math.PI/2;scene.add(ring)
 let game,mode='away',previous='ready',message=0,countdown=0,clock=0,selected=0,hold={}
 const hud=$('#hud'),sheet=$('#racePanel'),caption=$('#banner'),attack=$('#butt'),bump=$('#shove'),leap=$('#leap'),point=new T.Vector3()
 const place=$('#place'),length=$('#length'),progress=$('#progress')
 const brake=$('#brake'),passed=$('#passed')
 const total=course.length,metres=LENGTH.toLocaleString('ja-JP')+' m'
 const effects=Array.from({length:6},()=>{const el=document.createElement('div');el.className='burst';el.hidden=true;el.innerHTML=icon('burst');hud.append(el);return el})
 const setText=(el,text)=>{if(el.textContent!==text)el.textContent=text}
 const meter=new Meter(renderer),veil=$('#reveal'),phases=new Float64Array(6)
 let diagnostic=false,pair,hosts,guests=null,court,arrival,set,request=0,winner,results='',savedMetrics='',showTime=0
 let endRequested=false,preview=false,endingAudio=false
 let effectsCtx,space=.65,title,finishLabel
 function updateSpace(){
  const height=sheet.clientHeight,top=sheet.firstElementChild?.offsetTop
  space=height>0&&top>0?T.MathUtils.clamp((top-8)/height,.43,.94):.64
 }
 const cardSize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(mode==='finish')updateSpace()}):null
 function clearGlow(){
  veil.hidden=true
  if(veil.width>1)veil.width=veil.height=1
 }
 function illuminate(){
  if(lost?!pair:!court||showTime<glowIn||showTime>glowOut){if(!veil.hidden)clearGlow();return}
  veil.hidden=false
  const width=veil.clientWidth||402,height=veil.clientHeight||874
  const ratio=Math.min(globalThis.devicePixelRatio||1.5,2,Math.sqrt((lost?620000:1280000)/(width*height)))
  const w=Math.round(width*ratio),h=Math.round(height*ratio)
  if(veil.width!==w||veil.height!==h){veil.width=w;veil.height=h}
  effectsCtx??=veil.getContext('2d')
  effectsCtx.clearRect(0,0,w,h)
  if(lost)gloom(effectsCtx,w,h,showTime,cam,LENGTH,[pair.centaur.b.Head,subjects[0].b.Head],renderer.soft?.18:0,guests?.staff.tip)
  else magic(effectsCtx,w,h,showTime,cam,court.staff.tip)
 }
 function stageResult(){
  title=$('#sceneLine')
  cardSize?.observe(sheet.firstElementChild)
  const details=sheet.querySelector?.('details')
  if(details)details.ontoggle=updateSpace
  updateSpace()
  prepareVictory()
 }
 function completed(){
  if(mode==='run'){
   meter.sample();meter.segment(renderedDistance)
   if(endRequested){endRequested=false;finish()}
  }
 }
 let renderedDistance=0
 if(renderer.soft)renderer.onPresent=completed
 const speedText=()=>meter.text()
 const clearEnd=()=>{
  cardSize?.disconnect();pair?.hide();greet(false);clearGlow();sheet.classList.remove('result','sorrow');request++;lost=false
  if(cam.view?.enabled)cam.clearViewOffset()
  cam.fov=cam.aspect<.85?62:51;cam.updateProjectionMatrix()
 }
 const home=()=>{if(mode==='ready')return;mode='away';sound.hush();renderer.cancel?.();clearEnd();sheet.hidden=hud.hidden=true;hold={};leave(selected)}
 function page(kicker,title,copy,label,action,start=false,restart=false){
  sheet.hidden=false;sheet.classList.toggle('start',start)
  sheet.innerHTML='<div class="panel"><div class="eyebrow">'+kicker+'</div><h2>'+title+'</h2><p>'+copy+'</p><button id="begin" class="primary">'+icon('flag')+label+'</button>'+(restart?'<button class="sub" id="again">初めから走る</button>　'+(sound.muted?'':'<button class="sub" id="revive">音を入れ直す</button>　'):'')+'<button id="back" class="sub">出走画面へ</button></div>'
  $('#begin').onclick=action;$('#back').onclick=home
  if(restart)$('#again').onclick=startRace
  if(restart&&!sound.muted)$('#revive').onclick=()=>sound.refresh().then(heard=>{if(heard&&mode==='paused')sound.play({k:'nicker'})})
 }
 function reset(){
  renderer.cancel?.();endRequested=false;clearEnd();meter.reset()
  game=new Meet(diagnostic?trial():Math.random);if(diagnostic)game.pilot=pilot
  sound.hush();witness.reset(game);bits.clear();jolt=0
  message=0;hold={};caption.textContent='';ring.visible=true
  subjects.forEach((a,i)=>{a.coat((selected+i)%6);a.group.visible=a.group.matrixWorldAutoUpdate=true})
  updateHUD()
 }
 function open(style,watch=false){

  selected=style;mode='ready';diagnostic=false;reset();hud.hidden=true;sheet.className=''
  preview=watch
  if(preview){
   mode='finish';note('preview');ring.visible=false;renderer.stopPool?.();sound.music(null);sound.prepare()
   winner=game.me;winner.d=LENGTH;showTime=0
   sheet.hidden=false;sheet.className='result'
   sheet.innerHTML='<div class="panel watch"><div class="eyebrow">RUATNEC　 /　 優勝シーン</div><div id="sceneLine" class="honour" aria-live="polite">お迎えの準備中…</div><div class="endingButtons"><button class="primary" id="againFilm">読込中</button><button class="sub" id="back">出走画面へ</button></div></div>'
   $('#back').onclick=home;stageResult()
   return
  }
  renderer.warm?.(subjects[0].mesh);sound.music('song',.6)
  wings.relax();prime()
  const figures=coats.map(([name],i)=>'<button type="button" data-coat="'+i+'" aria-label="'+name+'" aria-pressed="'+(i===selected)+'"></button>').join('')
  sheet.hidden=false;sheet.className='start'
  sheet.innerHTML='<header class="mast"><div class="crest"><img src="./assets/images/mark.svg" alt=""><span>RUATNEC</span></div><h1>スロウタンケ</h1><p>優勝して、馬と人間に戻ろう。</p></header>'+
   '<section class="panel gridMenu"><h2>神殿の障害物レース</h2>'+
   '<div class="courseInfo"><b>'+metres+'</b><i></i><span>障害 '+total+' 種</span><i></i><span>6 匹</span></div>'+
   '<div class="frieze"><canvas id="coatBand" aria-hidden="true"></canvas><div id="pickCoat" role="group" aria-label="毛色を選ぶ">'+figures+'</div></div>'+
   '<div class="chosen"><small>あなたの毛色</small><strong id="coatName" aria-live="polite">'+coats[selected][0]+'</strong></div>'+
   '<p>柵はジャンプ、×印の壁は左右でよけます。<br>体当たりと頭突きは、いつでも出せます。</p>'+
   '<div class="starts"><button id="begin" class="primary">'+icon('flag')+'レース開始</button><button id="mini-game" class="second">'+icon('leap')+'ミニゲーム</button></div>'+
   '<div class="links"><button class="sub" id="testRun">'+metres+' 自動走行</button><button id="how" class="sub" aria-haspopup="dialog">遊び方</button><button id="story" class="sub">物語を見る</button></div></section>'
  const options=sheet.querySelectorAll?.('[data-coat]')||[]
  for(const button of options)button.onclick=()=>{
   if(mode!=='ready')return
   selected=Number(button.dataset.coat)
   remember(selected)
   for(const opt of options)opt.setAttribute('aria-pressed',String(opt===button))
   setText($('#coatName'),coats[selected][0])
   subjects.forEach((a,i)=>a.coat((selected+i)%6))
  }
  $('#begin').onclick=()=>startRace(false)
  $('#how').onclick=()=>{const g=$('#guide');g.showModal();g.scrollTop=0}
  $('#testRun').onclick=()=>startRace(true)
  $('#story').onclick=()=>story()
  $('#mini-game').onclick=()=>mini()
  if(interrupted){
   const msg=document.createElement('small');msg.className='fps';msg.textContent=interrupted
   $('.starts').before(msg);interrupted=''
  }
 }
 function startRace(auto=false){
  preview=false;note('count');diagnostic=auto===true
  const fresh=mode==='ready'
  sound.renew();sound.music(null,0,.4);sound.music('race',.5,.6);sound.pace(1)
  phases.forEach((_,j)=>phases[j]=fresh?(clock/warmups[j][2]+j*.156)%1:0)
  reset();mode='count';sheet.hidden=true;hud.hidden=false;renderer.warm?.(subjects[0].mesh);countdown=3.0;caption.className='counting';caption.textContent='3'
  $('#gameButtons').style.opacity=diagnostic?'.25':'.68'
  $('#hud').classList.toggle('test',diagnostic)
  playerTag.textContent=diagnostic?'自動走行':'YOU'
  playerTag.hidden=true
  wings.relax();prime();rehearse()
 }
 // Start fetching the endings at the count. Build them in the background,
 // one short job at a time and only while nothing is happening to the player,
 // so that nobody waits after the finish. Without a GPU the memory goes to the
 // race first, and all of it happens afterwards.
 const wings=backstage(()=>{
  if(mode==='count'||mode==='ready')return !world.prepared
  const r=game.me,next=game.course[r.obs]
  return mode==='run'&&r.jump<0&&!r.attack&&!r.shove&&!r.hit&&!r.fail&&!(next&&next.d-r.d<5)
 },160)
 const invite=()=>{
  if(arrival)return arrival
  const task=arrival=restore(scene,renderer,true,wings.soon).then(p=>pair=p)
  task.catch(()=>{if(arrival===task)arrival=null})
  return task
 }
 const raise=()=>{
  if(set)return set
  const task=set=buildCourt(renderer,invite(),wings.soon).then(c=>{
   if(mode==='closed'){c.dispose();throw Error('Closed')}
   return court=c
  })
  task.catch(()=>{if(set===task)set=null})
  return task
 }
 // The real King and Wizard take their places behind the finish line, if they
 // are ready by then. If not, the small figures of the course stay.
 const greet=on=>{
  const next=on&&hosts||null
  if(guests&&!next)guests.hide()
  guests=next;showAhead.received=!!next;next?.show(scene)
 }
 // Shaders of all that the course will ever show, one at a time from the start
 // screen on. Otherwise the first sight of each thing would stop the race.
 const primed=new Set()
 function prime(){
  if(world.prepared||!renderer.compileAsync)return
  scene.traverse(o=>{
   if(!o.material||Array.isArray(o.material))return
   const key=o.material.uuid+(o.isSkinnedMesh?'s':o.isInstancedMesh?'i':'')
   if(primed.has(key))return
   primed.add(key);wings.soon(()=>renderer.compileAsync(o,cam,scene)).catch(()=>primed.delete(key))
  })
 }
 // One triangle is enough to send a whole shape to the GPU.
 const slim=root=>{
  const held=new Map()
  root.traverse(o=>{const g=o.geometry;if(g&&!held.has(g)){held.set(g,{...g.drawRange});g.setDrawRange(g.drawRange.start,3)}})
  return ()=>held.forEach((q,g)=>g.setDrawRange(q.start,q.count))
 }
 let dressed=false
 async function rehearse(){
  if(renderer.soft||dressed)return
  dressed=true
  try{
   await raise()
   hosts??=await receive(wings.soon)
   if(!renderer.compileAsync)return
   const lens=new T.PerspectiveCamera()
   ceremonyCamera(lens,0)
   for(const a of [...pair.bodies,...hosts.bodies]){
    await wings.soon(()=>renderer.compileAsync(a.group,cam,scene))
    await wings.draw(()=>{
     const home=a.group.position.clone();scene.add(a.group);a.group.position.copy(cam.position).y+=60;a.group.visible=true
     const full=slim(a.group)
     return ()=>{full();a.group.position.copy(home);a.group.visible=false;scene.remove(a.group)}
    })
   }
   for(const prop of court.props){
    await wings.soon(()=>renderer.compileAsync(prop,lens,court.scene))
    // One pixel in a corner, painted over by the frame that follows.
    await wings.draw(()=>{
     const view=renderer.getViewport(new T.Vector4())
     const full=slim(prop)
     court.only(prop);renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.setViewport(0,0,1,1)
     try{renderer.render(court.scene,lens)}
     finally{renderer.setScissorTest(false);renderer.setViewport(view);court.all();full()}
    })
   }
  }catch{dressed=false}
 }
 function pause(){
  if(mode!=='run'&&mode!=='count')return
  previous=mode;mode='paused';note('paused');meter.stop();sound.hush();sound.music('race',0,.3);renderer.cancel?.();hold={};hud.hidden=true
  page('RUATNEC','一時停止',Math.floor(game.me.d)+' m　／　'+metres+'　通過 '+game.me.obs+' / '+total+'<br>左右を長押しすると続けて移動します。壁は避け、柵や水濠は、ジャンプのボタンが金色に光ったら跳びます。跳ぶと2秒間、少し遅くなります。相手の後ろを追うと少し加速します。'+speedText(),'再開する',()=>{hud.hidden=false;sheet.hidden=true;mode=previous;sound.music('race',.5,.5);if(mode==='run')meter.start();renderer.idle?.()},false,true)
 }
 $('#pauseRace').onclick=pause
 function prepareVictory(){
  const key=++request
  $('#againFilm').disabled=true
  wings.hurry()
  const ready=()=>{
   if(key!==request||mode!=='finish')return
   const cast=lost?pair:court
   cast.setCoat((selected+winner.i)%6);showTime=0;played=0;script=lost?score(rank):joy;settled=space;greet(lost)
   $('#againFilm').textContent=preview||lost?'もう一度見る':'再会を再生'
   $('#againFilm').disabled=false;$('#againFilm').onclick=()=>{showTime=0;played=0;pair.hide();greet(lost);clearGlow();sound.hush();sound.music(null,0,.3);if(lost){sheet.classList.add('sorrow')}}
  }
  if(lost?pair:court){ready();return}
  // A request abandoned via Back or Restart may finish, but never start a film.
  if(!lost)setText(title,'表彰式の準備中…')
  const task=lost?invite():raise()
  task.then(ready).catch(()=>{
   if(key!==request||mode!=='finish')return
   setText(title,'モデルを読み込めませんでした');$('#againFilm').textContent='再読み込み';$('#againFilm').disabled=false;$('#againFilm').onclick=prepareVictory
  })
 }
 function finish(){
  meter.segment(LENGTH);meter.stop();savedMetrics=meter.text()
  note('finish');mode='finish';showTime=0;hud.hidden=true;hold={}
  renderer.cancel?.();renderer.stopPool?.();ring.visible=false
  const me=game.me,winnerId=game.finishers[0].i
  rank=game.rank();lost=rank>1
  winner=game.finishers[0]
  sound.finale();sound.music(null,0,1.6);sound.prepare()
  const t=me.finish.toFixed(2)
  let pb=false
  if(!diagnostic)try{let old=Number(localStorage.getItem('ruatnec.time.slow2.'+LENGTH));if(!old||old>me.finish){localStorage.setItem('ruatnec.time.slow2.'+LENGTH,me.finish);pb=true}}catch{}
  const mark=coats[(selected+winnerId)%6][0]
  finishLabel=rank===1?'あなた':mark+'の選手'
  results='<div class="eyebrow">'+(diagnostic?'自動走行　':'')+metres+'　 '+Math.floor(t/60)+'分'+(t%60).toFixed(2).padStart(5,'0')+'秒'+(pb?'　自己ベスト':'')+'</div><h2>'+(rank===1?'優勝！':'第 '+rank+' 位　／　6 匹')+'</h2><div id="sceneLine" class="honour">'+(lost?'王様の声を待っています':finishLabel+'を迎えに来ます')+'</div><div class="counts">障害 '+me.clears+' / '+total+'　 頭突き '+me.butts+' / '+me.attempts+'　 体当たり '+(me.strikes-me.butts)+' 回</div>'
  sheet.hidden=false;sheet.className=lost?'result sorrow':'result'
  sheet.innerHTML='<div class="panel">'+results+'<details '+(diagnostic?'open':'')+'><summary>走行中の速さを確認</summary>'+(savedMetrics||'計測中の表示回数が不足しています')+'</details><div class="endingButtons"><button class="primary" id="begin">もう一度走る</button><button class="sub" id="againFilm">準備中</button><button class="sub" id="back">出走画面へ</button></div></div>'
  $('#begin').onclick=()=>startRace(false);$('#back').onclick=home
  stageResult()
 }
 function act(key){
  if(mode!=='run'||diagnostic)return
  let r=game.me
  if(key==='left'||key==='right')game.move(r,key==='left'?-1:1)
  if(key==='leap')game.jump(r)
  if(key==='shove'||key==='butt')game.strike(r,key)
 }
 for(let key of ['left','right','butt','shove','leap']){
  let b=$('#'+key)
  b.onpointerdown=e=>{e.preventDefault();if(mode!=='run')return;b.setPointerCapture(e.pointerId);act(key);if(key==='left'||key==='right')hold[key]=.32}
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>delete hold[key]
  b.onclick=e=>{if(e.detail===0)act(key)}
 }
 let keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'leap',ArrowUp:'leap',KeyJ:'butt',KeyX:'shove'}
 window.addEventListener('keydown',e=>{
  if(mode==='away'||mode==='ready'||$('#guide').open)return
  if(e.code==='Escape'){if(mode==='paused')$('#begin').click();else if(mode==='finish')home();else pause();return}
  if(mode==='run'&&keys[e.code]){e.preventDefault();if(!e.repeat){let k=keys[e.code];act(k);if(k==='left'||k==='right')hold[k]=.32}}
 })
 window.addEventListener('keyup',e=>delete hold[keys[e.code]])
 window.addEventListener('blur',()=>{hold={};pause()})
 function updateHUD(){
  let r=game.me
  const slows=r.slow>0
  if(brake.hidden===slows)brake.hidden=!slows
  if(slows)setText(brake,'減速 '+(Math.ceil(r.slow/10)/10).toFixed(1)+'秒')
  setText(place,game.rank()+'位')
  setText(length,Math.floor(r.d)+' / '+LENGTH+' m')
  progress.style.transform='scaleX('+r.d/LENGTH+')'
  setText(passed,'通過 '+r.obs+' / '+total)
  const o=game.course[r.obs],show=o&&o.d-r.d<=CUE&&!r.fault
  // The jump key alone tells when to leap. The way ahead is there to be seen.
  let go=false
  if(show){
   const k=o.lanes[r.l],eta=takeoffTime(r,o.d+offset(k)-r.d)
   go=jumpTiles.includes(k)&&eta<=.640&&eta>(r.v<6.45?.412:.36)&&r.jump<0&&r.hit<.23&&r.fail<.26&&(!r.attack||r.attack.t>.415)
  }
  leap.classList.toggle('go',go)
  const ready=canStrike(r)
  attack.classList.toggle('ready',ready&&!!game.near(r))
  bump.classList.toggle('ready',ready&&!!game.near(r,true))
  attack.classList.toggle('queued',r.want==='butt');bump.classList.toggle('queued',r.want==='shove')
  const lock=!!(r.attack&&r.attack.t<=.415)||r.jump>=0||r.hit>.23||r.fail>.26
  if(leap.disabled!==lock)leap.disabled=lock
 }
 // What the ears are told, the eyes may see too. Drawing only.
 function stir({k,gain,x,d,v,id}){
  const mine=gain>=.99
  if(k==='step'){if(gain>.2)bits.burst('dust',x,d,.62,v)}
  else if(k==='land'){bits.burst('land',x,d,gain,v);if(gain>.79)jolt=Math.max(jolt,.35)}
  else if(k==='splash')bits.burst('water',x,d,gain,v)
  else if(k==='fall'){if(id)bits.strike(id,x,d,v);if(mine)jolt=1}
  else if(k==='butt'){bits.burst('spark',x,d,1.2,6,1.35);bits.burst('land',x,d,.6,4);if(mine)jolt=.85}
  else if(k==='shove'){bits.burst('land',x,d,.5,5);if(mine)jolt=Math.max(jolt,.4)}
  else if(k==='crunch'){bits.burst('spark',x,d+.5,.9,v,1.5,0xff9a3c);if(id)bits.burst('land',x,d,.6,v)}
  else if(k==='kick')bits.burst('land',x,d,.8,v)
  else if(k==='gear')for(let l=0;l<6;l++)bits.burst('rumble',(l-2.5)*1.24,d,.55)
  else if(k==='clunk'){for(let l=0;l<6;l++)bits.burst('rumble',(l-2.5)*1.24,d,.9);for(const s of [-1,1])bits.burst('spark',s*3.9,d,.8,0,2)}
 }
 function advance(dt){
  if(mode==='count'){
   countdown-=dt
   setText(caption,String(Math.ceil(countdown)))
   if(countdown<=0){dt=-countdown;mode='run';meter.start();caption.textContent='GO!';message=.62;$('#gameButtons').style.opacity=diagnostic?'.25':'1'}
  }
  if(mode==='run'){
   for(let k in hold)if((hold[k]-=dt)<=0){act(k);hold[k]=.285}
   game.advance(dt);message-=dt
   // Keep the 15 ending sounds out of the start tap. Even the first section
   // leaves over a minute to fetch and decode them before the finish.
   if(!endingAudio&&game.time>=6){endingAudio=true;sound.prepare()}
   for(const c of witness.read(game,dt)){sound.play(c);people.react(c.k,c.gain);stir(c)}
   sound.crowd(noiseAt(game.me.d));if(game.me.d>LENGTH-90)sound.pace(1.07)
   if(message<=0&&caption.textContent){caption.textContent='';caption.className=''}
   while(game.events.length){let [txt,t]=game.events.shift();caption.className='';caption.textContent=txt;message=t}
   updateHUD()
   if(game.done&&!renderer.pending)endRequested=true
  }
  if(mode==='finish'&&pair&&(lost||court)){
   showTime+=Math.min(.12,dt)
   while(played<script.length&&showTime>=script[played][0]){
    const [,k,gain]=script[played++]
    if(k==='dirge'||k==='victory')sound.music(k,gain,.4);else sound.play({k,gain})
    // The public answers what it hears.
    if(k==='cheer'||k==='hooray'||k==='laugh')people.react('cheer',gain);else if(k==='groan')people.react(k,gain)
   }
   if(lost&&showTime>over&&sheet.classList.contains?.('sorrow'))sheet.classList.remove('sorrow')
  }
 }
 function resize(aspect){if(cam.view?.enabled)cam.clearViewOffset();cam.aspect=aspect;cam.fov=aspect<.85?62:51;cam.updateProjectionMatrix();if(mode==='finish')updateSpace()}
 const frustum=new T.Frustum(),bounds=new T.Sphere(),clip=new T.Matrix4()
 let lens=1
 const grades=new Uint8Array(6),grade=j=>{
  if(!j)return 0
  // Depth of the nearest part of the body, arms and stride included.
  const depth=-point.copy(subjects[j].group.position).setY(1.1).applyMatrix4(cam.matrixWorldInverse).z-.7
  return grades[j]=coarseness(depth,lens,grades[j])
 }
 function draw(dt){
  let r=game.me,ready=mode==='ready',finish=mode==='finish',portrait=cam.aspect<.86
  let cd=mode==='count'
  renderedDistance=r.d
  const sidePanel=typeof window.matchMedia==='function'&&(ready?window.matchMedia('(min-aspect-ratio: 6/5) and (min-width: 560px)').matches:finish&&window.matchMedia('(orientation:landscape) and (max-height:520px)').matches)
  if(ready){
   const w=cam.aspect*1000
   const top=sidePanel?-.091:cam.aspect>.66?.135:.10
   if(!cam.view?.enabled)cam.setViewOffset(w,1000,sidePanel?w*.225:0,top*1000,w,1000)
  }else if(!finish&&cam.view?.enabled)cam.clearViewOffset()
  if(finish&&!lost&&court){
   ceremonyCamera(cam,showTime,space,sidePanel)
   court.frame(showTime)
   illuminate()
   setText(title,captionAt(showTime))
   for(const el of effects)el.hidden=true
   renderer.render(court.scene,cam)
   return
  }
  const sad=finish&&lost,onward=!ready&&(!finish||sad&&showTime<cut),step=Math.min(dt,.1),stage=finish?LENGTH-(sad?showTime<cut?9:15:0):r.d
  showAhead(sad?stage:r.d,!ready&&!finish,!onward,game.course,game.front)
  people.show(finish?LENGTH:r.d,!ready,!onward)
  // The public loses interest in those who stay behind.
  people.live(step,sad?showTime<cut?.4:0:finish?.5:.12+.75*Math.max(0,noiseAt(r.d)-.45),finish?!sad||showTime<cut:r.d>LENGTH-70)
  day.show(ready?0:stage,ready||finish?0:r.x*.85,!ready,sad&&showTime<cut?.5:portrait?.36:.27,sad&&pair?nightAt(showTime):0,step)
  if(!onward)for(const m of day.far)m.visible=false
  // The light sinks through the day, and the shadows grow with it.
  showAhead.sky?.(day.now)
  alive.show(stage,finish?LENGTH:game.front,finish?[]:game.course,step,!ready,onward)
  if(mode==='run')bits.ambient(r.d,step)
  crop.show(game,r.d-(portrait?6:4.6),r.d+(renderer.soft?42:62),clock,!ready&&!finish)
  // The view widens and dust flies for as long as the carrot lasts.
  const sweet=mode==='run'&&r.sweet>0
  if(sweet&&(trail+=step)>.09){trail=0;bits.burst('spark',r.x,r.d-.3,.12+.12*(r.place-1),r.v*.4,.5,0xffa040)}
  rush+=((sweet&&!calm?r.zest:0)-rush)*Math.min(1,step*(sweet?9:3.5));if(rush<.004)rush=0
  ring.position.set(r.x,.029,-r.d)
  if(ready){const band=$('#coatBand');if(band)frieze(band,selected,clock,step)}
  if(ready){
   let dist=Math.max(sidePanel?6.2:8.6,(sidePanel?7.55:3.93)/cam.aspect/Math.tan(cam.fov*Math.PI/360))
   cam.position.set(-.5+Math.sin(clock*.31)*.42,1.78,-dist)
   cam.lookAt(0,.98,0)
  }else if(finish){
   if(sad){
    // The card grows once, at the end. Glide instead of jumping.
    settled+=(space-settled)*Math.min(1,step*2.2)
    lamentCamera(cam,pair?showTime:0,LENGTH,settled,sidePanel)
    if(pair){
     pair.setCoat((selected+(showTime<cut?winner.i:0))%6);lament(pair,subjects[winner.i],subjects[0],showTime,LENGTH,guests);illuminate()
     setText(title,lamentCaption(showTime,rank,finishLabel))
    }
   }else{
    // A still of the winning runner while the court is loading.
    ceremonyCamera(cam,0,space,sidePanel)
    cam.position.z-=LENGTH
    cam.updateMatrixWorld()
   }
  }else{
   let back=portrait?7.22:5.7
   const fov=(cam.aspect<.85?62:51)+6.5*rush;if(Math.abs(cam.fov-fov)>.001){cam.fov=fov;cam.updateProjectionMatrix()}
   cam.position.set(r.x*.80,portrait?3.38:3.18,-r.d+back)
   cam.lookAt(r.x*.85,portrait?1.18:.74,-r.d-5.2)
   // A blow is felt for a moment, on top of the usual camera.
   if(jolt>.02&&!calm){cam.position.y+=.075*jolt*Math.sin(clock*47);cam.position.x+=.05*jolt*Math.sin(clock*39+1);cam.updateMatrixWorld()}
   jolt=Math.max(0,jolt-step*3.4)
   if(game.time<=3.5||diagnostic){
   point.set(r.x,2.10+(r.jump>0?Math.max(0,.55*Math.sin((r.jump-.19)*4.5)):0),-r.d)
   cam.updateMatrixWorld();point.project(cam)
   playerTag.style.transform='translate(-50%,-100%) translate('+((point.x*.5+.5)*100)+'vw,'+((.5-point.y*.5)*100)+'dvh)'
   }
   const hide=cd||(!diagnostic&&game.time>3.5)
   if(playerTag.hidden!==hide)playerTag.hidden=hide
  }
  bits.live(mode==='paused'?0:step,onward&&!finish?r.d-(portrait?7.22:5.7):-1e4)
  cam.updateMatrixWorld()
  clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(clip)
  showAhead.trim?.(frustum)
  for(let j=0;j<6;j++){
   const a=subjects[j],s=game.list[j],group=a.group
   bounds.center.set(s.x,1.12,-s.d)
   bounds.radius=s.attack||s.jump>=0?1.94:1.51
   if(sad){
    // lament() has already posed the two bodies it needs.
    const seen=pair?(j===winner.i||j===0)&&group.visible:j===0
    group.visible=group.matrixWorldAutoUpdate=seen;if(!pair&&j===0){group.position.set(-1.12,.022,-(LENGTH-7.4));group.rotation.y=Math.PI-.16;a.motion('tired',(clock/3.1)%1)}
    continue
   }
   const visible=finish?j===winner.i:frustum.intersectsSphere(bounds)
   if(group.visible!==visible){group.visible=visible;group.matrixWorldAutoUpdate=visible}
   if(!visible)continue
   if(finish){champion(a,showTime,-LENGTH);continue}
   let act='run',p=s.phase,turn=-s.facing,mirror=false,dx=0,dz=0
   if(ready||cd){
    const [key,,duration]=warmups[j],q=phases[j]
    const loops=Math.max(1,Math.round(q+3/duration))
    act=key;p=ready?(clock/duration+j*.156)%1:(q+(loops-q)*(1-countdown/3))%1
    turn=ready?.11:.11*T.MathUtils.smoothstep(countdown,2.5,3)
   }
   else if(s.finish){
    act=game.rank(s)===1?'win':'tired';p=((game.time-s.finish)/(act==='win'?2.4:2.8))%1;turn=0
   }else if(s.fail>0){act='trip';p=1-s.fail/.78}
   else if(s.hit>0){act='hit';p=1-s.hit/s.hitDuration;mirror=s.hitDir<0}
   else if(s.jump>=0){act='jump';p=leapTime(s)}
   else if(s.attack){
    const pose=strikePose(s)
    act='headbutt';p=pose.p;turn=pose.turn;mirror=pose.mirror;dx=pose.x;dz=pose.z
   }else if(s.shove>0){act='shove';p=1-s.shove/.58;mirror=s.lean>0;dx=s.lean*.19*Math.sin(p*Math.PI)**2}
   else if(s.d>LENGTH-5){act='finish';p=(s.d-LENGTH+5)/8}
   else if(game.time<.34){act='idle';p=game.time/.34}
   else if(s.dashMix>=1)act='dash'
   else if(s.dashMix>0){act='accel';p=s.dashMix}
   group.position.set(s.x+dx,0,-s.d-dz)
   group.rotation.y=Math.PI+turn
   if(ready||cd||s.finish)a.motion(act,p)
   else a.drive(act,p,s.phase,mirror,s.attack?turn:0,dx,dz)
  }
  for(let j=0;j<effects.length;j++){
   const el=effects[j],e=game.impacts[j]
   if(!e||ready||finish){if(!el.hidden)el.hidden=true;continue}
   point.set(e.x,e.y+e.t*.8,-e.d).project(cam)
   el.hidden=point.z>1
   if(el.hidden)continue
   const u=e.t/.35
   el.style.transform='translate('+((point.x*.5+.5)*100)+'vw,'+((.5-point.y*.5)*100)+'dvh) translate(-50%,-50%) scale('+((e.strong?1.26:.78)*(.6+Math.sin(Math.PI*u)*.7))+') rotate('+(u*51)+'deg)'
   el.style.opacity=String(1-u*u)
  }
  // Your own runner, the line-up and the ceremony always keep the full shape.
  if(!ready&&!finish)lens=cam.projectionMatrix.elements[5]*(renderer.domElement?.height||0)/2
  pack(ready||finish?null:grade,ready||finish?null:frustum)
  const strike=wings.turn()
  renderer.render(scene,cam);strike?.();if(!renderer.soft)completed()
 }
 function frame(dt){
  if(mode==='paused'||mode==='away'||mode==='closed')return
  if(endRequested&&renderer.pending)return
  clock+=dt;advance(dt)
  if(!renderer.pending)draw(dt)
 }
 return {frame,resize,open,pause,
  get racing(){return mode==='run'||mode==='count'},
  needsFrame:()=>mode==='run'||mode==='count'||mode==='ready'||(mode==='finish'&&(pair?showTime<(lost?over+2:duration):lost)),
  refresh(){if(mode==='run')meter.refresh()},
  dispose(){mode='closed';sound.hush();request++;cardSize?.disconnect();clearGlow();pair?.hide();guests=null;hosts?.dispose();court?.dispose();renderer.stopPool?.();scene.clear()},
  checkpoint(){if(mode==='run')note('run|'+Math.floor(game.me.d)+'|'+(renderer.soft?'cpu':'gl'))},contextLost(){world.prepared=false;primed.clear();dressed=false;meter.loss++;pause();note('lost')}}
}
