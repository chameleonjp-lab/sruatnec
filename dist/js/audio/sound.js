// Optional sound. The race never waits for it and never reads it back.
// Files are written by tools/sounds.mjs.
const files={
 step1:new URL('../../assets/sounds/step1.wav',import.meta.url).href,
 step2:new URL('../../assets/sounds/step2.wav',import.meta.url).href,
 step3:new URL('../../assets/sounds/step3.wav',import.meta.url).href,
 step4:new URL('../../assets/sounds/step4.wav',import.meta.url).href,
 land:new URL('../../assets/sounds/land.wav',import.meta.url).href,
 splash:new URL('../../assets/sounds/splash.wav',import.meta.url).href,
 butt:new URL('../../assets/sounds/butt.wav',import.meta.url).href,
 shove:new URL('../../assets/sounds/shove.wav',import.meta.url).href,
 fall:new URL('../../assets/sounds/fall.wav',import.meta.url).href,
 neigh:new URL('../../assets/sounds/neigh.wav',import.meta.url).href,
 cheer:new URL('../../assets/sounds/cheer.wav',import.meta.url).href,
 groan:new URL('../../assets/sounds/groan.wav',import.meta.url).href,
 gear:new URL('../../assets/sounds/gear.wav',import.meta.url).href,
 clunk:new URL('../../assets/sounds/clunk.wav',import.meta.url).href,
 fizzle:new URL('../../assets/sounds/fizzle.wav',import.meta.url).href,
 lament:new URL('../../assets/sounds/lament.wav',import.meta.url).href,
 sob:new URL('../../assets/sounds/sob.wav',import.meta.url).href,
 dirge:new URL('../../assets/sounds/dirge.wav',import.meta.url).href,
 lyre:new URL('../../assets/sounds/lyre.wav',import.meta.url).href,
 drum:new URL('../../assets/sounds/drum.wav',import.meta.url).href,
 magic:new URL('../../assets/sounds/magic.wav',import.meta.url).href,
 crunch:new URL('../../assets/sounds/crunch.wav',import.meta.url).href,
 kick:new URL('../../assets/sounds/kick.wav',import.meta.url).href,
 crowd:new URL('../../assets/sounds/crowd.wav',import.meta.url).href
}
// Level of each kind in the mix, and which bus carries it.
const mix={step:[.42,'body'],land:[.62,'body'],splash:[.42,'body'],butt:[.95,'body'],shove:[.62,'body'],fall:[.72,'body'],crunch:[.62,'body'],kick:[.62,'body'],neigh:[.34,'body'],cheer:[.62,'stand'],groan:[.6,'stand'],gear:[.34,'body'],clunk:[.5,'body'],fizzle:[.5,'body'],lament:[.5,'body'],sob:[.42,'body'],dirge:[.5,'body'],lyre:[.5,'body'],drum:[.6,'body'],magic:[.5,'body']}
// Two scenes have sounds of their own. Fetched when the scene begins.
const scenes={lament:['fizzle','lament','sob','dirge'],tale:['lyre','drum','magic']}
const late=new Set(Object.values(scenes).flat())
const VOICES=16,KEY='ruatnec.sound'
export const silent={prepare(){},play(){},crowd(){},finale(){},hush(){}}
export function createSound({make=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),get=url=>fetch(url).then(r=>{if(!r.ok)throw Error('Sound '+r.status);return r.arrayBuffer()})}={}){
 const raw={},buffers={},live=new Set(),wanted=new Set()
 let ctx=null,master,bus,loop=null,level=0,turn=0,sent=0,muted=false,closed=false,broken=false
 try{muted=localStorage.getItem(KEY)==='0'}catch{}
 // Bytes may arrive before the first tap, the context may not exist yet.
 function preload(){for(const k in files)if(wanted.has(k)||!late.has(k))raw[k]??=get(files[k]).catch(()=>{delete raw[k];return null})}
 async function decode(){
  const target=ctx
  preload()
  await Promise.all(Object.keys(files).map(async k=>{
   if(buffers[k]||!raw[k])return
   const bytes=await raw[k]
   if(!bytes||closed||ctx!==target||buffers[k])return
   try{const b=await target.decodeAudioData(bytes.slice(0));if(!closed&&ctx===target)buffers[k]=b}catch{}
  }))
 }
 function build(){
  ctx=make()
  master=ctx.createGain();master.gain.value=muted?0:.85
  const limit=ctx.createDynamicsCompressor()
  limit.threshold.value=-9;limit.knee.value=8;limit.ratio.value=9;limit.attack.value=.003;limit.release.value=.16
  bus={body:ctx.createGain(),stand:ctx.createGain()}
  bus.stand.gain.value=.8
  bus.body.connect(master);bus.stand.connect(master);master.connect(limit);limit.connect(ctx.destination)
 }
 // Call from inside a tap or a key press. Safe to repeat: each one retries a
 // context that the browser refused, suspended or interrupted.
 function unlock(){
  if(closed||broken||muted)return Promise.resolve(false)
  try{
   if(!ctx)build()
   const loading=decode()
   const go=ctx.state==='running'||ctx.state==='closed'?null:ctx.resume?.()
   return Promise.all([loading,go]).then(()=>ctx?.state==='running',()=>false)
  }catch{broken=!ctx;return Promise.resolve(false)}
 }
 function prepare(scene='lament'){for(const k of scenes[scene])wanted.add(k);if(closed||muted)return Promise.resolve();if(ctx)return decode();preload();return Promise.resolve()}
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
  const name=k==='step'?'step'+(1+turn%4):k
  if(!buffers[name]||gain<.02)return
  if(live.size>=VOICES){
   // Soles give way first, and never displace anything.
   const old=[...live].find(v=>v.k==='step')
   if(k==='step'||!old)return
   release(old)
  }
  // A fixed pattern of small detunings. The race keeps its own random numbers.
  turn++
  const rate=speed||1+((turn*7)%9-4)*(mix[k][1]==='stand'?.006:.014)
  const v=source(name,bus[mix[k][1]],gain*mix[k][0],pan,rate,false,wait)
  if(k==='step')v.k='step'
 }
 // Continuous murmur, 0 to 1. Silence stops the loop instead of muting it.
 function crowd(to,seconds=.5){
  level=to
  if(!audible())return
  const now=ctx.currentTime
  if(to>.004&&!loop&&buffers.crowd){loop=source('crowd',bus.stand,0,0,1,true);sent=0}
  if(!loop)return
  if(to<=.004){const v=loop;loop=null;v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,.12);try{v.src.stop(now+.7)}catch{}}
  else if(Math.abs(to-sent)>.012){sent=to;loop.gain.gain.cancelScheduledValues(now);loop.gain.gain.setTargetAtTime(.55*to,now,seconds/3)}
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
 function hush(){
  level=0;loop=null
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
  if(muted)hush();else return unlock()
  return Promise.resolve(false)
 }
 function sleep(){hush();if(ctx?.state==='running')ctx.suspend?.()?.catch?.(()=>{})}
 function wake(){if(ctx&&!muted&&!closed&&ctx.state!=='running'&&ctx.state!=='closed')ctx.resume?.()?.catch?.(()=>{})}
 function dispose(){if(closed)return;hush();closed=true;const old=ctx;ctx=null;old?.close?.()?.catch?.(()=>{})}
 return {preload,prepare,unlock,play,crowd,finale,hush,setMuted,sleep,wake,dispose,
  get muted(){return muted},get state(){return ctx?ctx.state:'none'},get voices(){return live.size},get level(){return level},get loaded(){return Object.keys(buffers).length}}
}
