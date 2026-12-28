// Allocation, strip boundaries and normal full-image fallback for a browser
// that cannot crop the bitmap, or loses its context part way through.
import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {stageMap} from '../dist/js/actors/actor.js'
const original=globalThis.createImageBitmap
try{
 for(const mode of ['strip','crop','copy','loss','small','skip','version']){
  const image={width:2048,height:mode==='small'?64:1031}
  const map=new T.Texture(image)
  map.flipY=false
  const init=[],copies=[],closed=[]
  let parts=0,inTurn=false,lost=false
  globalThis.createImageBitmap=async(source,x,y,w,h)=>{
   assert.equal(source,image);assert.equal(x,0)
   if(mode==='crop'&&y>0)throw Error('Unsupported')
   parts++
   return {width:w,height:h,y,close(){closed.push(y)}}
  }
  const renderer={
   properties:{},capabilities:{maxTextureSize:4096},
   getContext:()=>({isContextLost:()=>lost}),
   initTexture(texture){assert(inTurn);assert.equal(texture,map);init.push(map.source.dataReady)},
   copyTextureToTexture(source,target,area,offset){
    assert(inTurn);assert.equal(target,map)
    const {y,height}=source.image
    assert.equal(offset.x,0);assert.equal(offset.y,y)
    copies.push([y,height,map.generateMipmaps])
    if(mode==='copy')throw Error('Unsupported')
    if(mode==='loss')lost=true
    if(mode==='version')renderer.properties={}
   }
  }
  if(mode==='skip')renderer.copyTextureToTexture=null
  await stageMap(renderer,map,async job=>{
   assert(!inTurn);inTurn=true
   try{return job()}finally{inTurn=false}
  })
  assert.equal(map.image,image)
  assert.equal(map.source.dataReady,true)
  assert.equal(map.generateMipmaps,true)
  assert.equal(parts,closed.length);assert.equal(new Set(closed).size,parts)
  if(mode==='strip'){
   assert.deepEqual(copies,[[0,256,false],[256,256,false],[512,256,false],[768,256,false],[1024,7,true]])
   assert.deepEqual(init,[false])
  }else if(mode==='small'||mode==='skip'){
   assert.deepEqual(init,[true]);assert.equal(parts,0)
  }else {
   assert.deepEqual(init,mode==='loss'||mode==='version'?[false]:[false,true])
   assert.equal(map.version,1)
  }
 }
}finally{if(!original)delete globalThis.createImageBitmap;else globalThis.createImageBitmap=original}
console.log('PASS partial uploads, mipmaps, fallback, lost and restored graphics')
