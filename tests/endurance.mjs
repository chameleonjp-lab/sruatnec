// Frame-for-frame stress runner. This measures JS submission or real CPU pixels,
// never GPU presentation. The on-site automatic run is the browser check.
import {createCanvas,pipeline,loadActor,actor,T} from './headless.mjs'
import {createRace} from '../dist/js/race/race.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Worker as Thread} from 'node:worker_threads'
import {performance} from 'node:perf_hooks'
import {Meet} from '../dist/js/race/meet.js'
import {pilot,trial} from '../dist/js/race/diagnostic.js'
const raster=!!process.env.RASTER,Hz=Number(process.env.HZ||60)
const W=402,H=874
const check=process.env.CHECK_PIXELS==='1'
const seen=new Set()
let images=0,checks=0,peakRSS=0

let {c,renderer:soft}=pipeline(W,H,true)
// Headless-only verification. Consume the same final RGBA buffer as a canvas,
// without queuing platform draw commands or retaining thousands of PNGs.
if(check&&raster){
 await soft.ready
 soft.g={putImageData(im){
  const px=new Uint32Array(im.data.buffer,im.data.byteOffset,im.data.length/4)
  assert.equal(px.length,371*808)
  let present=0,blank=0
  for(let i=0;i<px.length;i+=137){if(px[i]>>>24)present++;else blank++}
  assert(present>0)
  checks+=present+blank;images++
 }}
}
const elem=()=>({hidden:false,style:{},classList:{toggle(){},remove(){}},dataset:{},append(){},insertAdjacentHTML(){}})
const all={'#reveal':createCanvas(1,1)}
all['#reveal'].clientWidth=W;all['#reveal'].clientHeight=H
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):elem(),querySelector:s=>all[s]??=elem()}
globalThis.window={addEventListener(){}}
globalThis.Worker=class {
 constructor(url){
  const init='import {parentPort} from "node:worker_threads";globalThis.self={postMessage:(...args)=>parentPort.postMessage(...args)};await import("'+url.href+'");parentPort.on("message",data=>self.onmessage({data}))'
  const w=this.worker=new Thread(new URL('data:text/javascript,'+encodeURIComponent(init)),{type:'module'})
  w.on('message',data=>this.onmessage?.({data}));w.on('error',e=>{throw e})
 }
 postMessage(...args){this.worker.postMessage(...args)}
 terminate(){return this.worker.terminate()}
}
let total=0,peak=0,allSix=0,lastScene
const submit={capabilities:{maxVertexUniforms:Number(process.env.ROWS||1024)},render(scene,camera){
 scene.updateMatrixWorld();camera.updateMatrixWorld();lastScene=scene
 let n=0
 scene.traverseVisible(o=>{if(o.isInstancedMesh&&o.geometry.attributes.skinIndex)n+=o.count})
 if(n===6)allSix++
 assert(n<=6)
 peak=Math.max(n,peak);total+=n
}}
const render=raster?soft:submit
globalThis.localStorage={getItem:k=>k==='ruatnec.played'?'1':null,setItem(){throw Error('a show leaves no record')}}
const race=createRace(render,()=>{})
race.open(0);race.resize(W/H);race.frame(.025)
const panel=all['#racePanel']
let times=[]
async function frame(dt){
 const start=performance.now()
 race.frame(dt)
 if(raster&&soft.pending)await new Promise(resolve=>{
  const on=soft.onPresent
  soft.onPresent=()=>{soft.onPresent=on;on();resolve()}
 })
 return performance.now()-start
}
if(raster)for(let i=0;i<8;i++)await frame(.05)
const runs=raster?1:Number(process.env.RUNS||3)
let first=0
for(let r=0;r<runs;r++){
 race.open(r%6);all['#testRun'].onclick()
 for(let i=0;i<3*Hz;i++)await frame(1/Hz)
 for(let i=0;i<Hz*360;i++){
  if(!raster&&i===4*Hz){
   race.pause();const at=all['#length'].textContent
   race.frame(1);assert.equal(at,all['#length'].textContent);all['#begin'].onclick()
  }
  times.push(await frame(1/Hz))
  if(raster){
   const n=Number(race.cleared)
   if(n>=1&&!seen.has(n)){
    seen.add(n)
    if(check&&n%20===0)console.log('obstacle',n,'distance',all['#length'].textContent)
   }
   peakRSS=Math.max(peakRSS,process.memoryUsage().rss)
  }
  if(raster&&!check&&i%240===0){
   console.log('frame',i,all['#length'].textContent,'RSS MiB',Math.round(process.memoryUsage().rss/1048576))
   writeFileSync('/tmp/snap'+i+'.png',c.toBuffer('image/png'))
  }
  if(!panel.hidden){
   assert(panel.innerHTML.includes('優勝！'))
   const report=JSON.parse(panel.dataset.report);assert(report.auto&&report.of===50&&report.average>0&&report.sectors.length===10)
   assert(all['#length'].textContent==='800 / 800 m')
   first=i+1
   break
  }
 }
 assert(first);first=0
 // The bodies and the palace are both ready once the film can be replayed.
 for(let i=0;all['#againFilm'].disabled!==false&&i<2000;i++)await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal(all['#againFilm'].disabled,false)
 for(let i=0;i<170;i++){
  await frame(.1)
  if(raster&&!check&&[4,20,38,50,72,82,96,102,108,114,120,132,158].includes(i)){
   const out=createCanvas(W,H),g=out.getContext('2d')
   g.fillStyle='#9cbab5';g.fillRect(0,0,W,H);g.drawImage(c,0,0,W,H)
   if(!all['#reveal'].hidden)g.drawImage(all['#reveal'],0,0,W,H)
   writeFileSync('/tmp/win'+i+'.png',out.toBuffer('image/png'))
  }
 }
 if(!raster){
  const cast=[]
  lastScene.traverseVisible(o=>{if(o.isSkinnedMesh)cast.push(o.name)})
  assert.deepEqual(cast.sort(),['Horse','Human','King','Wizard'])
 }
 assert(all['#sceneLine'].textContent.includes('戻りました'))
 assert(all['#reveal'].hidden)
 all['#againFilm'].onclick();await frame(.01);all['#back'].onclick()
}
if(raster){
 assert(!soft.failed)
 if(check){
  assert.equal(seen.size,50);assert(images>=times.length);assert(!soft.pending&&!soft.pool)
  console.log({images,checks,seen:seen.size,peakRSS:Math.round(peakRSS/1048576)})
 }
 soft.dispose()
}
times.sort((a,b)=>a-b)
console.log({mode:raster?'CPU raster':'JS submission only',rates:Hz,runs,frames:times.length,...(raster?{}:{allSix,peak,total}),p50:times[times.length>>1],p95:times[Math.floor(times.length*.95)],peakFrame:times.at(-1),above50:times.filter(x=>x>50).length})
const match=new Meet(trial());match.pilot=pilot
while(!match.done)match.advance(.01)
console.log('diagnostic result',match.me.finish,match.rank(),match.list.map(r=>[r.clears,r.butts,r.attempts]))
