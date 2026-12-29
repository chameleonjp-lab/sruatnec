// Optional sound. The race never waits for it and never reads it back.
// Effects and horses are written by tools/sounds.mjs, human voices by
// tools/voices.py, the music by tools/music.py.
const revision=new URL(import.meta.url).search
const files={
 step1:new URL('../../assets/sounds/step1.wav',import.meta.url).href,
 step2:new URL('../../assets/sounds/step2.wav',import.meta.url).href,
 step3:new URL('../../assets/sounds/step3.wav',import.meta.url).href,
 step4:new URL('../../assets/sounds/step4.wav',import.meta.url).href,
 land:new URL('../../assets/sounds/land.wav',import.meta.url).href,
 splash:new URL('../../assets/sounds/splash.wav',import.meta.url).href,
 swing:new URL('../../assets/sounds/swing.wav',import.meta.url).href,
 butt:new URL('../../assets/sounds/butt.wav',import.meta.url).href,
 shove:new URL('../../assets/sounds/shove.wav',import.meta.url).href,
 fall:new URL('../../assets/sounds/fall.wav',import.meta.url).href,
 snort1:new URL('../../assets/sounds/snort1.wav',import.meta.url).href,
 snort2:new URL('../../assets/sounds/snort2.wav',import.meta.url).href,
 squeal:new URL('../../assets/sounds/squeal.wav',import.meta.url).href,
 grunt:new URL('../../assets/sounds/grunt.wav',import.meta.url).href,
 yelp:new URL('../../assets/sounds/yelp.wav',import.meta.url).href,
 nicker:new URL('../../assets/sounds/nicker.wav',import.meta.url).href,
 neigh:new URL('../../assets/sounds/neigh.wav',import.meta.url).href,
 crunch:new URL('../../assets/sounds/crunch.wav',import.meta.url).href,
 kick:new URL('../../assets/sounds/kick.wav',import.meta.url).href,
 gear:new URL('../../assets/sounds/gear.wav',import.meta.url).href,
 clunk:new URL('../../assets/sounds/clunk.wav',import.meta.url).href,
 magic:new URL('../../assets/sounds/magic.wav',import.meta.url).href,
 cheer:new URL('../../assets/sounds/cheer.mp3',import.meta.url).href,
 groan:new URL('../../assets/sounds/groan.mp3',import.meta.url).href,
 huh:new URL('../../assets/sounds/huh.mp3',import.meta.url).href,
 crowd:new URL('../../assets/sounds/crowd.mp3',import.meta.url).href,
 song:new URL('../../assets/sounds/song.mp3',import.meta.url).href,
 race:new URL('../../assets/sounds/race.mp3',import.meta.url).href,
 hooray:new URL('../../assets/sounds/hooray.mp3',import.meta.url).href,
 laugh:new URL('../../assets/sounds/laugh.mp3',import.meta.url).href,
 hush:new URL('../../assets/sounds/hush.mp3',import.meta.url).href,
 pant:new URL('../../assets/sounds/pant.wav',import.meta.url).href,
 lament:new URL('../../assets/sounds/lament.wav',import.meta.url).href,
 sob:new URL('../../assets/sounds/sob.wav',import.meta.url).href,
 king2:new URL('../../assets/sounds/king2.mp3',import.meta.url).href,
 king3:new URL('../../assets/sounds/king3.mp3',import.meta.url).href,
 king6:new URL('../../assets/sounds/king6.mp3',import.meta.url).href,
 promise:new URL('../../assets/sounds/promise.mp3',import.meta.url).href,
 why:new URL('../../assets/sounds/why.mp3',import.meta.url).href,
 home:new URL('../../assets/sounds/home.mp3',import.meta.url).href,
 free:new URL('../../assets/sounds/free.mp3',import.meta.url).href,
 victory:new URL('../../assets/sounds/victory.mp3',import.meta.url).href,
 dirge:new URL('../../assets/sounds/dirge.mp3',import.meta.url).href,
 tale1:new URL('../../assets/sounds/tale1.mp3',import.meta.url).href,
 tale2:new URL('../../assets/sounds/tale2.mp3',import.meta.url).href,
 tale3:new URL('../../assets/sounds/tale3.mp3',import.meta.url).href,
 tale4:new URL('../../assets/sounds/tale4.mp3',import.meta.url).href,
 tale5:new URL('../../assets/sounds/tale5.mp3',import.meta.url).href,
 tale6:new URL('../../assets/sounds/tale6.mp3',import.meta.url).href,
 tale7:new URL('../../assets/sounds/tale7.mp3',import.meta.url).href,
 tale8:new URL('../../assets/sounds/tale8.mp3',import.meta.url).href,
 tale9:new URL('../../assets/sounds/tale9.mp3',import.meta.url).href,
 tale10:new URL('../../assets/sounds/tale10.mp3',import.meta.url).href,
 tale11:new URL('../../assets/sounds/tale11.mp3',import.meta.url).href,
 lyre:new URL('../../assets/sounds/lyre.wav',import.meta.url).href,
 drum:new URL('../../assets/sounds/drum.wav',import.meta.url).href
}
// Level of each kind in the mix, and which bus carries it.
const mix={step:[.42,'body'],land:[.55,'body'],splash:[.42,'body'],swing:[.5,'body'],butt:[1,'body'],shove:[.95,'body'],fall:[.72,'body'],
 snort:[.3,'body'],squeal:[.42,'body'],grunt:[.6,'body'],yelp:[.42,'body'],nicker:[.55,'body'],neigh:[.46,'body'],lament:[.6,'body'],pant:[.6,'body'],
 crunch:[.62,'body'],kick:[.62,'body'],gear:[.34,'body'],clunk:[.5,'body'],sob:[.42,'body'],lyre:[.5,'body'],drum:[.6,'body'],magic:[.5,'body'],
 cheer:[.72,'stand'],hooray:[.85,'stand'],groan:[.72,'stand'],laugh:[.75,'stand'],huh:[.6,'stand'],hush:[.6,'stand']}
for(const k of ['king2','king3','king6','promise','why','home','free'])mix[k]=[.95,'voice']
for(let i=1;i<12;i++)mix['tale'+i]=[1,'voice']
// Takes that alternate, so that no two in a row are the same recording.
const takes={step:4,snort:2}
// Scenes with sounds of their own, fetched when the scene comes near.
const scenes={end:['hooray','laugh','hush','pant','lament','sob','king2','king3','king6','promise','why','home','free','victory','dirge'],tale:['tale1','tale2','tale3','tale4','tale5','tale6','tale7','tale8','tale9','tale10','tale11','lyre','drum'],mini:['laugh','hooray','victory']}
const late=new Set(Object.values(scenes).flat())
// Music: seconds until it repeats, 0 for once. The files carry a quarter of a
// second more at both ends, so the seam lies inside whatever a decoder trims.
const loops={song:42.048,race:30.688,victory:0,dirge:0},EDGE=.25
const VOICES=20,KEY='ruatnec.sound'
export const silent={refresh(){},renew(){},lost:false,muted:false,prepare(){},forget(){},ready:()=>true,play(){},crowd(){},music(){},pace(){},finale(){},hush(){}}
export function createSound({make=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),get=url=>fetch(url).then(r=>{if(!r.ok)throw Error('Sound '+r.status);return r.arrayBuffer()}),now=()=>performance.now(),changed=()=>{}}={}){
 const raw={},buffers={},live=new Set(),wanted=new Set()
 let ctx=null,master,bus,tune=null,wish=null,loop=null,level=0,turn=0,sent=0,muted=false,closed=false,broken=false
 // lost: nothing is heard although it should be. worn: this device was cut off
 // before, so the next race gets a new one. asleep: the page is hidden.
 let lost=false,worn=false,asleep=false,checked=0,clockWas=0
 try{muted=localStorage.getItem(KEY)==='0'}catch{}
 // Bytes may arrive before the first tap, the context may not exist yet.
 function preload(){
  for(const k in files)if(!raw[k]&&(wanted.has(k)||!late.has(k))){
   const request=raw[k]=get(files[k]+revision).catch(()=>{if(raw[k]===request)delete raw[k];return null})
  }
 }
 // Taps, music changes and scene preparation can overlap. Share one promise
 // per file and device. Only ready bytes occupy a slot, so a slow download
 // cannot hold up a sound that has already arrived.
 function decoder(target){
  const tasks=new Map(),queue=[]
  let busy=0
  function pump(){
   while(busy<4&&queue.length){
    const index=queue.findIndex(job=>job.k===wish?.name)
    const [{k,request,bytes,done}]=queue.splice(Math.max(0,index),1)
    const valid=()=>!closed&&target===ctx&&raw[k]===request
    if(!valid()){done();continue}
    busy++
    ;(async()=>{
     try{
      const b=await target.decodeAudioData(bytes.slice(0))
      if(valid()){buffers[k]=b;if(wish?.name===k)strike()}
     }catch{}finally{busy--;done();pump()}
    })()
   }
  }
  return k=>{
   const request=raw[k],previous=tasks.get(k)
   if(previous?.request===request)return previous?.promise
   const task={request}
   tasks.set(k,task)
   task.promise=request.then(bytes=>bytes&&new Promise(done=>{
    queue.push({k,request,bytes,done});pump()
   })).finally(()=>{if(tasks.get(k)===task)tasks.delete(k)})
   return task.promise
  }
 }
 let enqueue
 function decode(){
  preload()
  return Promise.all(Object.keys(raw).filter(k=>!buffers[k]).map(enqueue))
 }
 function build(){
  const made=ctx=make()
  enqueue=decoder(made)
  made.onstatechange=()=>{if(made!==ctx)return;if(made.state==='running'){watch();strike()}else worn=true}
  watch()
  master=ctx.createGain();master.gain.value=muted?0:.85
  const limit=ctx.createDynamicsCompressor()
  limit.threshold.value=-9;limit.knee.value=8;limit.ratio.value=9;limit.attack.value=.003;limit.release.value=.16
  bus={body:ctx.createGain(),stand:ctx.createGain(),voice:ctx.createGain(),song:ctx.createGain()}
  bus.stand.gain.value=.8
  for(const k in bus)bus[k].connect(master)
  master.connect(limit);limit.connect(ctx.destination)
 }
 // Call from inside a tap or a key press. Safe to repeat: each one retries a
 // context that the browser refused, suspended or interrupted.
 function unlock(){
  if(closed||broken||muted)return Promise.resolve(false)
  if(lost)return refresh()
  try{
   if(!ctx)build()
   const loading=decode()
   const go=ctx.state==='running'||ctx.state==='closed'?null:ctx.resume?.()
   go?.then?.(strike,()=>{});strike()
   return Promise.all([loading,go]).then(()=>ctx?.state==='running',()=>false)
  }catch{broken=!ctx;return Promise.resolve(false)}
 }
 // Phones cut the sound off for a call, an alarm or another app. Some come back
 // silent although they report "running", with a clock that stands still.
 const report=value=>{if(lost!==value){lost=value;changed()}}
 function watch(){checked=now();clockWas=ctx?ctx.currentTime:0}
 // Once a second while the page is visible. The first remedy needs no tap.
 function check(){
  if(!ctx||muted||closed||asleep||ctx.startRendering)return report(false)
  if(now()-checked<700)return
  const alive=ctx.state==='running'&&ctx.currentTime!==clockWas,target=ctx
  watch()
  if(alive)return report(false)
  worn=true
  if(!lost){
   const again=()=>{if(target===ctx&&!asleep&&!muted)return target.resume?.()}
   try{(ctx.state==='running'?Promise.resolve(ctx.suspend?.()).then(again):Promise.resolve(again())).catch(()=>{})}catch{}
  }
  report(true)
 }
 // Inside a tap: a new device in place of the old one. The decoded sounds stay,
 // and the music goes on where it was.
 function refresh(){
  if(closed||muted)return Promise.resolve(false)
  const old=ctx
  if(old){
   if(tune&&wish?.name===tune.name){const long=loops[tune.name],at=tune.at+(old.currentTime-tune.since)*tune.rate;wish.at=long?at%long:at}
   for(const v of live){v.src.onended=null;try{v.src.stop()}catch{}}
   try{tune?.src.stop()}catch{}
   live.clear();tune=loop=null;sent=0;ctx=null
   try{old.onstatechange=null;old.close?.()?.catch?.(()=>{})}catch{}
  }
  broken=worn=false;report(false)
  return unlock()
 }
 function prepare(scene='end'){for(const k of scenes[scene])wanted.add(k);if(closed||muted)return Promise.resolve();if(ctx)return decode();preload();return Promise.resolve()}
 // The words of the story are long. Give their memory back once it is told.
 function forget(scene){for(const k of scenes[scene]){wanted.delete(k);delete raw[k];delete buffers[k]}}
 const audible=()=>!!ctx&&!muted&&!closed&&(ctx.state==='running'||!!ctx.startRendering)
 function release(v){
  if(!live.delete(v))return
  v.src.onended=null
  try{v.src.stop()}catch{}
  for(const n of v.nodes)n.disconnect()
 }
 function source(k,to,gain,pan,rate=1,loops=false,wait=0){
  const src=ctx.createBufferSource(),g=ctx.createGain(),nodes=[src,g]
  src.buffer=buffers[k];src.loop=loops;src.playbackRate.value=rate;g.gain.value=gain
  src.connect(g)
  if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(to);nodes.push(p)}
  else g.connect(to)
  const v={k,src,gain:g,nodes};src.onended=()=>release(v)
  live.add(v);wait>0?src.start(ctx.currentTime+wait):src.start();return v
 }
 function play({k,gain=1,pan=0,speed=0,wait=0}){
  if(!audible()||!mix[k])return
  const name=takes[k]?k+(1+turn%takes[k]):k
  if(!buffers[name]||gain<.02)return
  if(live.size>=VOICES){
   // Soles give way first, and never displace anything.
   const old=[...live].find(v=>v.k==='step')
   if(k==='step'||!old)return
   release(old)
  }
  // A fixed pattern of small detunings. The race keeps its own random numbers.
  turn++
  const rate=speed||1+((turn*7)%9-4)*(mix[k][1]==='voice'?0:mix[k][1]==='stand'?.006:.014)
  const v=source(name,bus[mix[k][1]],gain*mix[k][0],pan,rate,false,wait)
  if(k==='step')v.k='step'
 }
 // One piece of music at a time. Asked for early, it starts as soon as it can.
 function halt(fade){
  if(!tune)return
  const v=tune,now=ctx.currentTime;tune=null
  if(wish?.name===v.name)wish.at=loops[v.name]?(v.at+(now-v.since)*v.rate)%loops[v.name]:v.at+(now-v.since)*v.rate
  v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,Math.max(.012,fade/4))
  v.src.onended=()=>{v.src.disconnect();v.gain.disconnect()}
  try{v.src.stop(now+Math.max(.07,fade*1.3))}catch{}
 }
 function strike(){
  if(!wish||!audible())return
  const {name,level,rate,fade}=wish,now=ctx.currentTime
  if(tune?.name===name){if(tune.level!==level){tune.level=level;tune.gain.gain.cancelScheduledValues(now);tune.gain.gain.setTargetAtTime(level,now,fade/3)}return}
  if(!buffers[name])return
  halt(fade)
  const src=ctx.createBufferSource(),gain=ctx.createGain(),long=loops[name],at=wish.at
  if(!long&&at>buffers[name].duration-.3)return
  src.buffer=buffers[name];src.playbackRate.value=rate
  if(long){src.loop=true;src.loopStart=EDGE;src.loopEnd=EDGE+long}
  gain.gain.value=0;gain.gain.setTargetAtTime(level,now,at?.12:.03);src.connect(gain);gain.connect(bus.song)
  src.start(now,(long?EDGE:0)+at);tune={name,src,gain,level,rate,since:now,at}
 }
 function music(name,level=.5,fade=1){
  if(!name){wish=null;if(audible())halt(fade);else tune=null;return}
  if(wish?.name===name){wish.level=level;wish.fade=fade}else wish={name,level,fade,rate:1,at:0}
  if(!muted&&!closed&&!buffers[name]&&ctx)decode()
  strike()
 }
 // The last straight is a little faster.
 function pace(rate){
  if(!wish||wish.rate===rate)return
  wish.rate=rate
  if(!tune||!audible())return
  const now=ctx.currentTime;tune.at+=(now-tune.since)*tune.rate;tune.since=now;tune.rate=rate;tune.src.playbackRate.setTargetAtTime?.(rate,now,.5)
 }
 // Continuous murmur, 0 to 1. Silence stops the loop instead of muting it.
 function crowd(to,seconds=.5){
  level=to
  if(!audible())return
  const now=ctx.currentTime
  if(to>.004&&!loop&&buffers.crowd){loop=source('crowd',bus.stand,0,0,1,true);Object.assign(loop.src,{loopStart:EDGE,loopEnd:EDGE+9});sent=0}
  if(!loop)return
  if(to<=.004){const v=loop;loop=null;v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,.12);try{v.src.stop(now+.7)}catch{}}
  else if(Math.abs(to-sent)>.012){sent=to;loop.gain.gain.cancelScheduledValues(now);loop.gain.gain.setTargetAtTime(.7*to,now,seconds/3)}
 }
 // The stands calm down on the audio clock, even if no frame follows.
 function finale(seconds=9){
  level=0
  if(!audible()||!loop)return
  const v=loop,now=ctx.currentTime;loop=null
  v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now+1.2,seconds/4)
  try{v.src.stop(now+seconds+1.2)}catch{}
 }
 // Fade over a few milliseconds, so that a cut never becomes a click.
 function hush(all=false){
  level=0;loop=null
  if(all&&tune)halt(.05)
  if(!live.size)return
  const now=ctx.currentTime
  for(const v of [...live]){
   live.delete(v);v.src.onended=()=>{for(const n of v.nodes)n.disconnect()}
   v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,.012)
   try{v.src.stop(now+.07)}catch{}
  }
 }
 function setMuted(value){
  muted=!!value
  try{localStorage.setItem(KEY,muted?'0':'1')}catch{}
  if(master){const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(muted?0:.85,now,.015)}
  // Switching it on again is also the way out of a silence nobody can detect.
  if(muted){hush(true);report(false)}else return ctx||broken?refresh():unlock()
  return Promise.resolve(false)
 }
 function sleep(){asleep=true;hush(true);if(ctx?.state==='running')ctx.suspend?.()?.catch?.(()=>{})}
 function wake(){asleep=false;watch();if(ctx&&!muted&&!closed&&ctx.state!=='running'&&ctx.state!=='closed')ctx.resume?.()?.then?.(strike,()=>{});else strike()}
 function dispose(){if(closed)return;hush(true);wish=null;closed=true;const old=ctx;ctx=null;old?.close?.()?.catch?.(()=>{})}
 return {preload,prepare,forget,unlock,check,refresh,
  // Before a race: a device that was cut off once is not trusted again.
  renew(){return worn&&ctx?refresh():unlock()},
  play,crowd,music,pace,finale,
  // Whether waiting for a file can still make sense, and is over.
  ready:k=>!audible()||!!buffers[k],hush,setMuted,sleep,wake,dispose,
  get muted(){return muted},get lost(){return lost},get state(){return ctx?ctx.state:'none'},get voices(){return live.size},get level(){return level},get tune(){return tune?.name??''},get loaded(){return Object.keys(buffers).length}}
}
