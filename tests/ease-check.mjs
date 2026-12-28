import assert from 'node:assert/strict'
import {makeEase} from '../dist/js/render/ease.js'
const run=(gapFor,frames=1200)=>{const e=makeEase();let t=1000,changes=0;for(let i=0;i<frames;i++){t+=gapFor(e.scale);if(e.tick(t,true))changes++}return [e.scale,changes]}
// Smooth: nothing changes. Slow drawing: coarser until it is smooth again.
assert.deepEqual(run(()=>16.7),[1,0])
assert.deepEqual(run(s=>s===1?33:20),[.84,1])
assert.deepEqual(run(s=>70*s*s),[.7,2])
// A screen held at 30 pictures a second gains nothing, so the sharp picture stays.
assert.deepEqual(run(()=>33.3),[1,2])
function sampler(){
 const ease=makeEase()
 let now=1000
 return (gapFor,frames,active=true)=>{
  let changes=0
  for(let i=0;i<frames;i++)if(ease.tick(now+=gapFor(ease.scale),active))changes++
  return [ease.scale,changes]
 }
}
const demanding=sampler()
assert.deepEqual(demanding(()=>33.3,120),[1,2])
assert.deepEqual(demanding(()=>36,240),[1,0])
assert.deepEqual(demanding(()=>16.7,20,false),[1,0])
assert.deepEqual(demanding(s=>70*s*s,240),[.7,2])
const capped=sampler()
assert.deepEqual(capped(()=>33.3,120),[1,2])
assert.deepEqual(capped(()=>50,240),[1,2])
assert.deepEqual(capped(()=>50,240),[1,0])
// Waiting, pauses and single hitches do not count.
const e=makeEase();let t=0;for(let i=0;i<500;i++)assert(!e.tick(t+=40,false));for(let i=0;i<500;i++)assert(!e.tick(t+=i%2?900:16,true));assert.equal(e.scale,1)
console.log('ok')
