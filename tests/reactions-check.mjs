// Watching must not change a race. Check what the public and the ears get.
import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {Meet,LENGTH} from '../dist/js/race/meet.js'
import {pilot,trial} from '../dist/js/race/diagnostic.js'
import {watch,noiseAt} from '../dist/js/race/reactions.js'
import {stands,HOME,CLOSE} from '../dist/js/world/stands.js'
const state=g=>JSON.stringify([g.time,g.list.map(r=>[r.d,r.x,r.v,r.phase,r.jump,r.hit,r.fail]),g.finishers.map(r=>r.i)])
function run(seed,rate,seen,idle){
 let n=seed;const g=new Meet(seed?()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296):trial());if(!idle)g.pilot=pilot
 const w=seen?watch():null,total={},per=[];w?.reset(g)
 for(let i=0;i<rate*400&&!g.done;i++){
  g.advance(1/rate);g.events.length=0
  if(!w)continue
  const cues=w.read(g,1/rate)
  assert(cues.length<14)
  for(const c of cues){
   assert(c.gain>0&&c.gain<=1&&Math.abs(c.pan)<=1.13,JSON.stringify(c));total[c.k]=(total[c.k]||0)+1
   if(c.k==='cheer')per.push([g.me.d,c.gain,g.time])
  }
 }
 assert(g.done);return {g,total,per}
}
for(const seed of [0,9,77]){
 const a=run(seed,60,false),b=run(seed,60,true)
 assert.equal(state(a.g),state(b.g))
 const {total,per,g}=b
 assert(total.butt>0&&total.land>0&&total.step>300)
 // Horses answer what happens to them, and one takes the start.
 assert(total.neigh>0&&total.snort>0&&total.squeal>=total.butt&&total.yelp>0&&total.nicker>0,JSON.stringify(total))
 assert(per.length>4&&per.length<60,'cheers '+per.length)
 // The home stadium is the loud place and the finish is always answered.
 const loud=x=>Math.max(0,...per.filter(p=>x(p[0])).map(p=>p[1]))
 assert(loud(d=>d>=LENGTH-46)>.55&&loud(d=>d<600)<.5)
 assert(per.at(-1)[2]>=g.me.finish-.05)
}
// About 3.6 soles a second for a lone runner, never more than one per frame.
const {total,g}=run(0,20,true,true)
assert(total.groan>10&&total.fall>=total.groan)
assert(noiseAt(100)===0&&noiseAt(520)===0&&noiseAt(700)===0&&noiseAt(LENGTH)>.9)
for(let d=0;d<LENGTH;d++)assert(Math.abs(noiseAt(d+1)-noiseAt(d))<.03)
for(const soft of [false,true]){
 const scene=new T.Scene(),s=stands(scene,soft);let top=0
 assert.equal(scene.children.length,soft?2:3)
 for(let d=0;d<=LENGTH;d+=.5){
  s.show(d,true);s.live(1/60,.5,false)
  const [body]=s.meshes;assert(body.count<=s.capacity);top=Math.max(top,body.count)
  if(d<640)assert(!body.visible)
  if(d>735)assert(body.count>(soft?30:200),d+' '+body.count)
  if(d%20===0)for(let i=0;i<body.count;i++){
   const e=body.instanceMatrix.array,x=e[i*16+12],z=-e[i*16+14]
   assert(Math.abs(x)>4.7||z>CLOSE-1,'on the track '+x+' '+z);assert(z>HOME&&z<CLOSE+6)
  }
 }
 const version=s.meshes[0].instanceMatrix.version;s.show(LENGTH,true);s.show(LENGTH,true);assert.equal(s.meshes[0].instanceMatrix.version,version)
 s.show(LENGTH,true,true);assert(s.meshes[0].count>30)
 s.show(0,false);assert(s.meshes.every(m=>!m.visible))
 s.react('cheer',1);s.live(.01,.2,true);assert(s.mood[0]>1);s.react('groan',1);for(let i=0;i<200;i++)s.live(.05,.2,true)
 assert(s.mood[0]<.23&&s.mood[1]===0&&s.mood[2]>.99)
 console.log(soft?'CPU':'WebGL','most people in view',top,'of',s.capacity)
}
console.log('PASS reactions',total,'lone finish',g.me.finish.toFixed(1))
