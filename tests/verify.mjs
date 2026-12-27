import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {actions,rig} from '../dist/js/actors/motion.js'
import * as T from '../dist/vendor/three/three.module.min.js'
import {Meet,course,LENGTH} from '../dist/js/race/meet.js'
import {pilot} from '../dist/js/race/diagnostic.js'
const glb=readFileSync('dist/assets/models/Ruatnec.glb'),l=glb.readUInt32LE(12)
assert.equal(glb.length,glb.readUInt32LE(8));assert.equal(glb.readUInt32LE(4),2)
let json=JSON.parse(glb.slice(20,20+l))
function view(k){let a=json.accessors[k],v=json.bufferViews[a.bufferView],C=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array})[a.componentType];return new C(glb.buffer,glb.byteOffset+28+l+v.byteOffset,v.byteLength/C.BYTES_PER_ELEMENT)}
let prim=json.meshes[0].primitives[0],at=prim.attributes,pos=view(at.POSITION),weights=view(at.WEIGHTS_0),joints=view(at.JOINTS_0),tri=view(prim.indices),region=view(at._REGION)
const bones=json.skins[0].joints.length,sz=pos.length/3
for(let i of tri)assert(i<sz)
assert.equal(json.animations.length,actions.length);assert.equal(bones,rig.length)
let feet=[]
for(let i=0;i<sz;i++){
 for(let j=0;j<4;j++)assert(joints[4*i+j]<bones)
 assert(Math.abs(weights[4*i]+weights[4*i+1]+weights[4*i+2]+weights[4*i+3]-1)<.0001)
 if(region[i]===3&&pos[3*i+1]<.195)feet.push(i)
}
console.log({bones,vertices:sz,triangles:tri.length/3,footVertices:feet.length})
let parent=rig.map(([,p])=>rig.findIndex(b=>b[0]===p)),nodes=json.nodes.slice(1),one=new T.Vector3(1,1,1),qq=new T.Quaternion(),vec=new T.Vector3()
let inv=nodes.map((n,i)=>new T.Matrix4().fromArray(view(json.skins[0].inverseBindMatrices),i*16)),world=nodes.map(()=>new T.Matrix4()),skin=nodes.map(()=>new T.Matrix4())
let ground=1
for(let anim of json.animations){
 let tracks=anim.samplers.map(s=>view(s.output)),frames=tracks[0].length/3,lo=1,hi=-1
 for(let f=0;f<frames;f++){
  for(let i=0;i<nodes.length;i++){
   let q=qq.fromArray(tracks[i+1],4*f);assert(Math.abs(1-q.length())<.0003)
   let p=i?vec.fromArray(nodes[i].translation):vec.fromArray(tracks[0],3*f)
   world[i].compose(p,q,one);if(i)world[i].premultiply(world[parent[i]])
   skin[i].multiplyMatrices(world[i],inv[i])
  }
  let floor=2
  for(let i of feet){
   let y=0
   for(let t=i*4;t<i*4+4;t++){
    let w=weights[t];if(!w)break
    let m=skin[joints[t]].elements
    y+=w*(pos[i*3]*m[1]+pos[i*3+1]*m[5]+pos[i*3+2]*m[9]+m[13])
   }
   floor=Math.min(floor,y)
  }
  lo=Math.min(lo,floor);hi=Math.max(hi,floor)
 }
 console.log(anim.name,frames,'minimum and peak ground clearance (mm)',Math.round(1000*lo),Math.round(1000*hi))
 ground=Math.min(ground,lo);assert(lo>-.000001&&lo<.0011,anim.name)
}
let wins=0
for(let trial=0;trial<24;trial++){
 let seed=trial+140,rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 let g=new Meet(rng)
 if(trial%4!==0)g.pilot=pilot
 while(!g.done&&g.time<440){
  g.advance([.008,.016,.033,.064][trial%4])
 }
 assert(g.done&&g.me.obs===course.length&&g.me.finish>0)
 assert(g.list.every(o=>o.d<=LENGTH&&Math.abs(o.x)<=3.41))
 if(g.rank()===1)wins++
}
console.log('Race finishes: 24, wins:',wins)
assert(wins>0&&wins<24)
