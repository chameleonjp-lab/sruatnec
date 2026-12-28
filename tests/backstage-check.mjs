// Work done behind a race: in order, one job at a time, only in quiet moments
// while racing, and all of it at once after the finish.
import assert from 'node:assert/strict'
import {backstage} from '../dist/js/race/backstage.js'
const real=performance.now.bind(performance);let now=1000
performance.now=()=>now
const settle=()=>new Promise(r=>setImmediate(r))
let quiet=false
const wings=backstage(()=>quiet,90),did=[]
const jobs=['a','b'].map(k=>wings.soon(()=>{did.push(k);return k+k}))
const drawn=wings.draw(()=>{did.push('draw');return ()=>did.push('tidy')})
const broken=wings.soon(()=>{throw Error('broken')});broken.catch(()=>{})
wings.turn();assert.deepEqual(did,[])
quiet=true
wings.turn();wings.turn();assert.deepEqual(did,['a'])
now+=89;wings.turn();assert.deepEqual(did,['a'])
now+=1;wings.turn();assert.deepEqual(did,['a','b'])
assert.deepEqual(await Promise.all(jobs),['aa','bb'])
now+=90;const tidy=wings.turn();assert.deepEqual(did,['a','b','draw']);tidy();await drawn
assert.equal(did.at(-1),'tidy')
now+=90;wings.turn();await assert.rejects(broken,/broken/)
// A slow parse must not overlap another job, even after the normal gap.
let resume
const pending=wings.soon(()=>new Promise(r=>resume=r))
const after=wings.soon(()=>did.push('after'))
now+=90;wings.turn();now+=500;wings.turn()
assert.equal(did.at(-1),'tidy')
resume();await pending;await settle()
wings.turn();await after;assert.equal(did.at(-1),'after')
const rejected=wings.soon(async()=>{throw Error('link')})
now+=90;wings.turn();await assert.rejects(rejected,/link/);await settle()
let release
const waiting=wings.soon(()=>new Promise(r=>release=r))
now+=90;wings.turn()
// After the finish nothing waits for a frame, and drawing is skipped.
did.length=0;quiet=false
let skipped=false
wings.draw(()=>did.push('never')).then(()=>skipped=true)
const last=[1,2,3].map(n=>wings.soon(()=>{did.push(n);return n}))
wings.hurry()
assert.deepEqual(await Promise.all(last),[1,2,3]);assert.deepEqual(did,[1,2,3]);assert(skipped)
release();await waiting;await settle()
assert.equal(await wings.soon(()=>4),4);await wings.draw(()=>did.push('never'));assert.deepEqual(did,[1,2,3])
// The next race goes back to small steps.
wings.relax()
wings.soon(()=>did.push(5));await settle();await new Promise(r=>setTimeout(r,20));assert.equal(did.length,3)
quiet=true;wings.turn();assert.equal(did.length,4)
performance.now=real
console.log('PASS order, quiet moments, spacing, errors, finish and next race')
