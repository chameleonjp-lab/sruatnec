import {clouds,beams} from '../dist/js/world/sky.js'
import {weather} from '../dist/js/world/surface.js'
import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {arena} from '../dist/js/world/arena.js'
import {life} from '../dist/js/world/life.js'
import {worked,matter,grain,casts,EARTH,STONE,WOOD,LEAF,WATER,CLOTH,GLOW,ROCK} from '../dist/js/world/surface.js'
import {buildCourse,LENGTH} from '../dist/js/world/circuit.js'
// Every colour finds its material, and the image behind them is always the same.
assert.equal(matter('box',0xf4e2bb),STONE);assert.equal(matter('box',0x7d5236),WOOD);assert.equal(matter('bush',0x5f8a42),LEAF)
assert.equal(matter('bush',0xf4e2bb),ROCK);assert.equal(matter('cloth',0xf4e2bb),CLOTH);assert.equal(matter('box',0x2f86a0),WATER);assert.equal(matter('flame',0xf07a2c),GLOW)
for(const k of [EARTH,WATER,GLOW])assert(!casts(k))
const a=grain(32).image.data,b=grain(32).image.data;assert.deepEqual(a,b)
for(let c=0;c<4;c++){let lo=255,hi=0;for(let i=c;i<a.length;i+=4){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}assert(hi-lo>90,'flat channel '+c)}
let most=0
for(const soft of [false,true]){
 const s=new T.Scene(),show=arena(s,soft),rows=buildCourse(()=>0),dark=[]
 s.traverse(m=>{if(m.material?.uniforms?.slope)dark.push(m)})
 assert.equal(dark.length>0,!soft)
 for(let d=0;d<=LENGTH;d+=4){
  show(d,true,false,rows,d)
  for(const m of dark){assert(m.count<m.instanceMatrix.count,'shadows ran out at '+d);most=Math.max(most,m.count)}
  // A colour keeps its value once the material is taken out of the red channel.
  s.traverse(m=>{if(!m.instanceColor||!m.material.isMeshLambertMaterial)return;const c=m.instanceColor.array;for(let i=0;i<m.count*3;i+=3){const kind=Math.floor(c[i]*.5+.001),r=c[i]-2*kind;assert(r>=-1e-4&&r<=1.0001&&kind>=0&&kind<=12&&(!soft||kind===0))}})
 }
}
{
 const scene=new T.Scene(),stage=arena(scene,false),alive=life(scene,false,stage.material),rows=buildCourse(()=>0)
 let rays
 scene.traverse(m=>{if(m.isInstancedMesh&&m.renderOrder===4)rays=m})
 assert(rays,'light shafts are present in the WebGL scene')
 const distance=644
 alive.show(distance,distance,rows,.016,true)
 assert.equal(alive.meshes[0].count,0,'fixture has no animated boxes')
 assert(rays.count>0,'fixture has light shafts')
 for(let object=rays;object;object=object.parent)assert(object.visible,'light shafts remain drawable with no animated boxes')
 alive.show(distance,distance,rows,.016,false)
 assert.equal(rays.visible,false,'hidden scenery also hides the light shafts')
 alive.show(distance,distance,rows,.016,true)
 assert.equal(rays.visible,true,'showing scenery again restores the light shafts')
 alive.show(distance,distance,rows,.016,true,false)
 assert.equal(rays.visible,false,'the reverse view hides the light shafts')
}
console.log({most})

// GLSL does not define smoothstep when its two edges are reversed.
const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <color_fragment>'}
worked(false).onBeforeCompile(shader)
const sky=new T.Scene()
clouds(sky);beams(sky,weather())
const fragments=[shader.fragmentShader]
sky.traverse(o=>{if(o.material?.fragmentShader)fragments.push(o.material.fragmentShader)})
assert.equal(fragments.length,3)
const ramps=[...fragments.join('\n').matchAll(/smoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)]
assert(ramps.length>0)
for(const [,low,high] of ramps)assert(+low < +high,'invalid smoothstep edges '+low+', '+high)
