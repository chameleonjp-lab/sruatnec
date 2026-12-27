import assert from 'node:assert/strict'
import {T,actor} from './headless.mjs'
import {packRacers} from '../dist/js/actors/actor.js'
import {writeFileSync} from 'node:fs'
const a=Array.from({length:6},(_,i)=>actor(i,true)),s=new T.Scene(),pack=packRacers(s,a,1024)
const batch=s.children[0],stamp=s.children[1]
assert.equal(s.children.length,2)
const evaluate=(o,name=s.children[1]===o?'basic':'standard')=>{
 let sh={...T.ShaderLib[name],uniforms:{}}
 o.material.onBeforeCompile(sh)
 return sh
}
let sh=evaluate(batch)
assert(sh.vertexShader.includes('posePalette[450]'))
for(let j=0;j<90;j++){
 for(let i=0;i<6;i++){
  let r=a[i]
  r.group.visible=j<45||!((i+j)%4)
  r.group.position.set(i*1.24-3,0,-j/5);r.group.rotation.y=Math.PI
  r.motion(['run','jump','headbutt','trip','dash','hit'][i],((j+7*i)%90)/90)
 }
 pack()
 let visible=a.filter(x=>x.group.visible)
 assert.equal(batch.count,visible.length);assert.equal(stamp.count,visible.length*3)
 for(let [i,r] of visible.entries()){
  const m=r.mesh
  const a=sh.uniforms.posePalette.value,b=m.skeleton.boneMatrices
  for(let j=0;j<25;j++)for(let row=0;row<3;row++)for(let col=0;col<4;col++)assert.equal(a[i*300+j*12+row*4+col],b[j*16+row+col*4])
  assert.equal(batch.geometry.index.count,m.geometry.index.count)
 }
}
console.log('90 six-runner pose comparisons passed, 2 draw calls at high uniform capacity')
if(process.argv[2]){
 const chunks=T.ShaderChunk
 function parse(s){return s.replace(/#include <([\w_]+)>/g,(_,n)=>parse(chunks[n])).replaceAll('NUM_SPOT_LIGHT_COORDS','0').replace(/NUM_[A-Z_]+/g,'0')}
 for(let [obj,id] of [[batch,'batch'],[a[0].mesh,'single'],[stamp,'shade']]){
  let shader=evaluate(obj)
  let pre='#version 300 es\nprecision highp float; precision highp int;\n#define attribute in\n#define varying out\n#define texture2D texture\n#define HIGH_PRECISION\n#define USE_MAP\n#define MAP_UV uv\n#define USE_UV\n#define USE_FOG\n#define SHADER_TYPE MeshStandardMaterial\n#define SHADER_NAME Test\nuniform mat4 modelMatrix,modelViewMatrix,projectionMatrix,viewMatrix; uniform mat3 normalMatrix; uniform vec3 cameraPosition;uniform bool isOrthographic; attribute vec3 position,normal; attribute vec2 uv;\n'
  pre+=obj.isInstancedMesh?'#define USE_INSTANCING\nattribute mat4 instanceMatrix;\n':'#define USE_SKINNING\nattribute vec4 skinIndex,skinWeight;\n'
  let vert=pre+parse(shader.vertexShader)
  let frag='#version 300 es\nprecision highp float; precision highp int;\n#define varying in\n#define texture2D texture\n#define textureCube texture\n#define HIGH_PRECISION\n#define OPAQUE\n#define DOUBLE_SIDED\n#define USE_MAP\n#define USE_UV\n#define USE_FOG\n#define SHADER_TYPE MeshStandardMaterial\n#define SHADER_NAME Test\n#define gl_FragColor outputColor\nlayout(location=0) out highp vec4 outputColor;uniform mat4 viewMatrix; uniform vec3 cameraPosition;uniform bool isOrthographic; vec4 linearToOutputTexel(vec4 v){return v;}\n'+parse(shader.fragmentShader)
  writeFileSync(process.argv[2]+'/'+id+'.vert',vert);writeFileSync(process.argv[2]+'/'+id+'.frag',frag)
 }
}
