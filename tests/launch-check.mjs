// Driver programs needed at the count. No race state or animation is advanced
// by the warm-up, and it must leave the original buffers and viewport intact.
import assert from 'node:assert/strict'
import {T,createCanvas} from './headless.mjs'
import {prepareField,createRace} from '../dist/js/race/race.js'
const el=()=>({style:{},hidden:false,classList:{toggle(){},remove(){},add(){}},append(){}})
const all={},get=s=>all[s]??=el()
globalThis.document={createElement:k=>k==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.localStorage={getItem:k=>k==='ruatnec.played'?'1':null,setItem(){}}
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}}
for(const cancel of [0,1,2,3]){
 let clock=0,links=0,draws=0,live=true,scene
 const original=new T.Vector4(2,3,402,874),view=original.clone(),state=new Map()
 const renderer={capabilities:{maxVertexUniforms:1024},
  getViewport:v=>v.copy(view),
  setViewport:(...args)=>{assert(live);if(args.length===1)view.copy(args[0]);else view.set(...args)},
  compile(s){scene=s;links++;s.traverse(m=>{if(m.isInstancedMesh)state.set(m,m.count)})},
  render(s,cam){
   assert(live);assert.equal(s,scene)
   assert.equal(clock,++draws)
   assert.deepEqual(view.toArray(),[0,0,1,1])
   const list=[]
   s.traverseVisible(m=>{
    if(!m.isMesh)return
    assert(!m.isSkinnedMesh)
    if(m.isInstancedMesh){assert.equal(m.count,1);m.computeBoundingSphere()}
    list.push(m)
   })
   assert.equal(list.length,[3,1,3][draws-1])
  }}
 const field=await prepareField(renderer,async()=>{if(++clock===cancel)live=false},()=>!live)
 assert.equal(links,1);assert.equal(draws,cancel?cancel-1:3)
 assert.equal(!!field.prepared,!cancel)
 for(const [mesh,n] of state){
  assert.equal(mesh.count,n);assert.equal(mesh.visible,false)
  assert.equal(mesh.boundingSphere,null)
 }
 assert.equal(field.day.deck.visible,false)
 assert.equal(field.cam.position.z,0)
 if(cancel)continue
 assert(view.equals(original))
 let first=0,prime=0
 renderer.compileAsync=async()=>{prime++}
 renderer.render=s=>{assert.equal(s,scene);first++}
 const race=createRace(renderer,()=>{},undefined,undefined,undefined,undefined,field)
 race.resize(402/874);race.open(2);race.frame(0)
 assert.equal(first,1);assert.equal(prime,0);assert(!race.racing)
 get('#testRun').onclick();race.frame(1/60)
 assert(race.racing);assert.equal(get('#banner').textContent,'3')
 assert.equal(prime,0)
 race.pause();race.dispose()
}
console.log('PASS warm-up, cancellation, original scene state, first start')
