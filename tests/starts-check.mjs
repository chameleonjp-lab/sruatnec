import assert from 'node:assert/strict'
import {createCounter} from '../dist/js/starts.js'
const calls=[],events={},disk={}
const site={location:new URL('https://chameleonjp.com/sruatnec/?lang=ja'),crypto,
 addEventListener:(key,fn)=>events[key]=fn,
 localStorage:{getItem:k=>disk[k],setItem:(k,v)=>disk[k]=v,removeItem:k=>delete disk[k]}}
Object.setPrototypeOf(disk,site.localStorage)
site.localStorage=disk
let accept=false
const load=async()=>({recordPlayStart(slug,row){calls.push({slug,...row});return accept}})
const tick=()=>new Promise(resolve=>setImmediate(resolve))
for(const url of ['https://example.org/sruatnec/','https://chameleonjp.com/other/']){
 createCounter({...site,location:new URL(url)},load)()
}
assert.deepEqual(events,{})
const start=createCounter(site,async()=>{throw Error('offline')})
start();start();await tick()
assert.equal(Object.keys(disk).length,2)
const count=createCounter(site,load)
await tick()
assert.equal(calls.length,2)
assert.notEqual(calls[0].id,calls[1].id)
assert.equal(calls[0].slug,'sruatnec')
accept=true
await events.online();await events.pageshow()
assert.deepEqual(calls.slice(2),calls.slice(0,2))
assert.deepEqual(Object.keys(disk),[])
Object.defineProperty(site,'localStorage',{get(){throw Error('storage unavailable')}})
count();await tick()
assert.equal(calls.length,5)
console.log('PASS: canonical URL, offline starts, stable IDs, retry and blocked storage')
