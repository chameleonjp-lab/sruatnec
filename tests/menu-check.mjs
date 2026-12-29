// The starting screen before and after the race is there: how the key counts
// up, how the race takes the screen over unseen, and what it does behind the
// story.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {createCanvas} from './headless.mjs'
import {createRace} from '../dist/js/race/race.js'
import {paintMenu,bindMenu,prepared} from '../dist/js/menu.js'
import {runnerBytes} from '../dist/js/actors/actor.js'
assert.equal(statSync('dist/assets/models/Ruatnec.glb').size,runnerBytes,'the share of the download')
const main=readFileSync('dist/js/main.js','utf8'),shares=JSON.parse(main.match(/shares=(\{[^}]*\})/)[1].replace(/(\w+):/g,'"$1":').replace(/:\./g,':0.'))
assert(Math.abs(Object.values(shares).reduce((a,b)=>a+b)-1)<1e-9)
const el=()=>({hidden:false,style:{setProperty(k,v){this[k]=v}},classList:{toggle(){},remove(){},add(){}},dataset:{},append(){}})
const all={'#reveal':createCanvas(1,1)},get=s=>all[s]??=el(),panel=get('#racePanel')
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.window={addEventListener(){},matchMedia:()=>({matches:false})}
globalThis.localStorage={getItem:()=>null,setItem(){}}
// ---- the key ----
const key=get('#begin');key.dataset.start=''
prepared(null);paintMenu(panel,2)
assert(/id="begin"[^>]* disabled>レース準備中 0%</.test(panel.innerHTML));assert.equal(panel.className,'start')
prepared(.374);assert(key.disabled);assert.equal(key.innerHTML,'レース準備中 37%');assert.equal(key.style['--done'],'37.4%')
prepared(.2);assert.equal(key.innerHTML,'レース準備中 37%','it never runs backwards')
prepared(.99);assert(key.disabled);assert.equal(key.innerHTML,'レース準備中 99%')
prepared(1);assert(!key.disabled);assert(key.innerHTML.endsWith('レース開始'))
paintMenu(panel,2);assert(!panel.innerHTML.includes('disabled'))
// The key of the pause panel has the same name and is left alone.
delete key.dataset.start;key.innerHTML='つづける';prepared(null);prepared(.5);assert.equal(key.innerHTML,'つづける');prepared(1)
// ---- the race arrives ----
let draws=0,small=0,heard=[],picked=[]
const sound=new Proxy({muted:false,ready:()=>true},{get:(o,k)=>o[k]??((...a)=>{heard.push(k)})})
const renderer={render(){draws++},setScissorTest(on){if(on)small++},setScissor(){},setViewport(){},getViewport:v=>v}
const race=createRace(renderer,()=>{},n=>picked.push(n),sound)
paintMenu(panel,2);panel.innerHTML+='<!-- as it stood -->'
const before=panel.innerHTML
race.open(2,false,true)
assert.equal(panel.innerHTML,before,'painted twice');assert.equal(panel.className,'start')
assert(!heard.includes('hush')&&!heard.includes('music'),'the story is still being told: '+heard)
// Behind the story the work goes on without a picture.
const real=performance.now.bind(performance);let ahead=0;performance.now=()=>real()+ahead
for(let i=0;i<60;i++){ahead+=200;race.tend();await new Promise(r=>setTimeout(r,1))}
assert.equal(draws,small,'nothing is drawn but single points');assert(!race.racing)
race.frame(.016);assert(draws>small)
get('#begin').onclick();assert(race.racing);const n=draws;ahead+=200;race.tend();assert.equal(draws,n,'not during a race')
performance.now=real;race.dispose()
console.log('PASS counting key, take-over, work behind the story')
