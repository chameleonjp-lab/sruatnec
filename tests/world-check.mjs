// Living scenery, daylight and particles: bounded, off the running line,
// repeatable, and silent about the race.
import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import {life} from '../dist/js/world/life.js'
import {mood} from '../dist/js/world/mood.js'
import {sparks} from '../dist/js/world/sparks.js'
import {watch} from '../dist/js/race/reactions.js'
import {Meet} from '../dist/js/race/meet.js'
import {pilot,trial} from '../dist/js/race/diagnostic.js'
import {LENGTH,course,CUE,buildCourse,xAt} from '../dist/js/world/circuit.js'
const random=Math.random;let draws=0;Math.random=()=>{draws++;return random()}
const box=new T.Box3(),unit=new T.Box3(),m=new T.Matrix4()
for(const soft of [false,true]){
 const scene=new T.Scene(),show=arena(scene,soft),field=scene.children.filter(o=>o.isInstancedMesh).slice(0,3)
 const L=life(scene,soft,show.material);let top=0;draws=0 // three.js names new objects at random
 for(let d=0;d<=LENGTH;d+=soft?4:3){
  show(d,true,false,course,d);L.show(d,d,course,1/30,true)
  let n=0;for(const o of L.meshes){assert(o.count<=o.instanceMatrix.count);n+=o.count}top=Math.max(top,n)
  // Nothing solid of the scenery may stand where the six runners pass, below 3.9 m.
  if(d%24===0)for(const o of field){
   o.geometry.computeBoundingBox()
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);unit.copy(o.geometry.boundingBox).applyMatrix4(m)
    const inside=unit.max.x>-3.7&&unit.min.x<3.7
    if(inside&&unit.max.y>.06&&unit.min.y<3.9&&-unit.max.z<LENGTH+2.5)assert.fail('scenery on the track at '+(-unit.min.z).toFixed(1)+' '+JSON.stringify(unit))
   }
  }
 }
 // What stands in a free lane would look like something to jump, and could be
 // run through. Rays of light are no such thing.
 const all=[];scene.traverse(o=>{if(o.isInstancedMesh&&!o.material.transparent)all.push(o)})
 for(const state of [0,1]){const rows=buildCourse(()=>state?.9:.1);for(const r of rows)for(const gap of [8,3,1]){
  const d=r.d-gap;show(d,true,false,rows,d);L.show(d,d,rows,.03,true)
  for(const o of all){if(!o.visible)continue;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);unit.copy(o.geometry.boundingBox).applyMatrix4(m)
   if(-unit.min.z<r.d-1.7||-unit.max.z>r.d+1.7||unit.max.y<.3||unit.min.y>1.9)continue
   for(let l=0;l<6;l++)if((gap<4||r.states.length<2)&&r.lanes[l]==='.'&&unit.max.x>xAt(l)-.3&&unit.min.x<xAt(l)+.3)assert.fail('something without a hit in a free lane: '+r.name+' '+l+' '+JSON.stringify(unit))
   if(unit.min.x<0?unit.max.x>-3.55&&unit.min.x<-4.2:unit.min.x<3.55&&unit.max.x>4.2)assert.fail('reaches over the rail: '+r.name+' '+JSON.stringify(unit))
  }}
 }}
 // Sails, wheels and animals keep to the outside as well, at every angle.
 const loose=new Set([36,54,88]),rows=course.filter(o=>!loose.has(o.id))
 for(let d=0;d<=LENGTH;d+=soft?16:5){
  L.show(d,d,rows,.37,true)
  for(const o of L.meshes){o.geometry.computeBoundingBox();for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);unit.copy(o.geometry.boundingBox).applyMatrix4(m)
   if(unit.max.x>-3.6&&unit.min.x<3.6&&unit.max.y>.12&&unit.min.y<3.9)assert.fail('moving part on the track near '+d+' '+JSON.stringify(unit))
  }}
 }
 const version=L.meshes[0].instanceMatrix.version
 L.show(700,700,course,.03,true);L.show(700.1,700,course,.03,true)
 if(soft)assert(L.meshes[0].instanceMatrix.version<=version+1,'still without a GPU')
 L.show(0,0,course,.03,false);assert(L.meshes.every(o=>!o.visible))
 assert.equal(draws,0,'scenery must not draw from the shared random numbers')
 const sky={style:{},hidden:false},day=mood(scene,show.lights,soft,sky);let last=null
 for(let d=0;d<=LENGTH;d++){
  day.show(d,0,true);const c=scene.fog.color.clone()
  if(last)assert(Math.abs(c.r-last.r)+Math.abs(c.g-last.g)+Math.abs(c.b-last.b)<.14,'haze jumps at '+d);last=c
  assert(show.lights.sun.intensity>1.5&&show.lights.sky.intensity>1.5)
 }
 if(!soft){const lit=show.lights.sun.intensity;day.show(LENGTH,0,true,.36,1);assert(show.lights.sun.intensity<.7*lit);day.show(LENGTH,0,true,.36,0);assert.equal(show.lights.sun.intensity,lit);day.show(0,0,false);assert(sky.hidden)}
 // Drive the particles with a whole race.
 const bits=sparks(scene,soft),g=new Meet(trial());g.pilot=pilot;const w=watch();w.reset(g);draws=0;const heard={};let most=0
 for(let i=0;i<13500&&!g.done;i++){
  g.advance(1/60);g.events.length=0
  for(const c of w.read(g,1/60)){
   heard[c.k]=(heard[c.k]||0)+1;assert([c.x,c.d,c.v].every(Number.isFinite))
   if(c.k==='step')bits.burst('dust',c.x,c.d,.6,c.v);if(c.k==='fall'&&c.id)bits.strike(c.id,c.x,c.d,c.v);if(c.k==='land')bits.burst('land',c.x,c.d,1,c.v)
  }
  bits.ambient(g.me.d,1/60);bits.live(1/60,g.me.d-7);most=Math.max(most,bits.alive)
  assert(bits.alive>=0&&bits.alive<=bits.mesh.instanceMatrix.count&&bits.mesh.count<=bits.alive)
 }
 assert(g.done);const moving=course.filter(o=>o.states.length>1).length
 assert.equal(heard.gear,moving);assert.equal(heard.clunk,moving)
 for(let i=0;i<400;i++)bits.live(.05,LENGTH);assert.equal(bits.alive,0);assert(!bits.mesh.visible)
 assert.equal(draws,0,'particles must not draw from the shared random numbers')
 bits.burst('confetti',0,9);bits.clear();assert.equal(bits.alive,0)
 console.log(soft?'CPU':'WebGL',{living:top,particles:most,gear:heard.gear})
}
console.log('PASS world')
