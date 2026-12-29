// The race that runs by itself: the horse of the visitor wins, every time and at
// every speed of the screen. It is offered only to those who have run a race.
import assert from 'node:assert/strict'
import {createCanvas} from './headless.mjs'
import {Meet} from '../dist/js/race/meet.js'
import {pilot,trial,shows} from '../dist/js/race/diagnostic.js'
import {createRace} from '../dist/js/race/race.js'
assert.equal(new Set(shows).size,shows.length)
const times=new Set()
shows.forEach((_,n)=>{
 const ends=[[1/60],[1/120],[1/30],[1/60,1/20,1/45],[.1]].map(steps=>{
  const g=new Meet(trial(n));g.pilot=pilot
  for(let i=0;!g.done;i++)g.advance(steps[i%steps.length])
  assert.equal(g.rank(),1,'show '+n+' is lost');return g.me.finish
 })
 assert.equal(new Set(ends).size,1);times.add(ends[0])
})
assert.equal(times.size,shows.length,'the shows differ')
assert.equal(trial(shows.length)(),trial(0)())
// ---- the key ----
const el=()=>({hidden:false,style:{},classList:{toggle(){},remove(){},add(){}},dataset:{},append(){}})
const all={'#reveal':createCanvas(1,1)},get=s=>all[s]??=el(),store={},panel=get('#racePanel')
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.window={addEventListener(){},matchMedia:()=>({matches:false})}
globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)}}
let starts=0
const race=createRace({render(){}},()=>race.open(0),undefined,undefined,undefined,undefined,undefined,()=>starts++)
const offered=()=>panel.innerHTML.includes('id="testRun"')
race.open(0);assert(!offered(),'offered before the first race');assert(panel.innerHTML.includes('柵はジャンプ'))
get('#begin').onclick();race.frame(.1);race.pause();get('#back').onclick()
assert.equal(starts,0,'cancel before GO')
get('#begin').onclick();for(let i=0;i<40;i++)race.frame(.1)
race.pause();get('#begin').onclick();race.frame(.1)
assert.equal(starts,1,'resume')
race.pause();get('#again').onclick();for(let i=0;i<40;i++)race.frame(.1)
assert.equal(starts,2,'restart')
race.pause();get('#back').onclick();assert(!offered(),'giving up is not an end')
get('#begin').onclick();for(let i=0;i<20000&&!store['ruatnec.played'];i++)race.frame(.05)
assert.equal(store['ruatnec.played'],'1');get('#back').onclick()
assert(offered());assert(!panel.innerHTML.includes('柵はジャンプ'),'the hint is for the first race')
const best=store['ruatnec.time.slow2.800'];assert(best>0)
get('#testRun').onclick();for(let i=0;i<20000&&(race.racing||!i);i++)race.frame(.05)
assert(panel.innerHTML.includes('優勝！'));assert.equal(store['ruatnec.time.slow2.800'],best)
get('#back').onclick()
// A time kept from before this rule counts as well.
delete store['ruatnec.played'];race.open(0);assert(offered())
assert.equal(starts,3,'one more normal start, no automatic races')
race.dispose()
console.log('PASS',shows.length,'shows, all won; the key appears after the first race')
