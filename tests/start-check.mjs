// Menu, direct entry, six colour choices, return paths, responsive camera.
import assert from 'node:assert/strict'
import {createCanvas} from './headless.mjs'
import {createRace} from '../dist/js/race/race.js'
import {choice} from '../dist/js/navigation.js'
import {coats} from '../dist/js/ui.js'
import {t} from '../dist/js/words.js'
for(const value of ['','x','#coat--1','#coat-6','#film-17','#coat-1?x=5','#coat-0&x','#coat-a'])assert.deepEqual(choice(value,'2'),2)
for(let n=0;n<6;n++){
 assert.deepEqual(choice('#film-'+n,'0'),0)
 assert.deepEqual(choice('#coat-'+n,'1'),n)
}
const el=()=>({hidden:false,style:{},classList:{toggle(){},remove(){}},dataset:{},append(){},setAttribute(k,v){this[k]=v}})
const all={'#reveal':createCanvas(1,1)},get=s=>all[s]??=el()
let W=402,H=874
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.window={addEventListener(){},matchMedia(q){return {matches:q.includes('6/5')?W/H>=1.2&&W>=560:W>H&&H<=520}}}
const options=coats.map((v,i)=>({...el(),dataset:{coat:String(i)}}))
const panel=get('#racePanel')
panel.querySelectorAll=()=>options
let selected=0,away=[],samples=0,guides=0
get('#guide').showModal=()=>guides++
const renderer={render(scene,camera){
 camera.updateMatrixWorld();scene.updateMatrixWorld()
 const runners=[]
 scene.traverseVisible(o=>{if(o.isSkinnedMesh)runners.push(o)})
 if(!panel.hidden&&panel.className==='start'){
  assert.equal(runners.length,6)
  assert.deepEqual(runners[0].material.userData.tone.shift.value.toArray(),coats[selected][2])
  for(let m of runners){
   let root=m.skeleton.bones[0].position.clone()
   for(let y of [.01,1,2.1]){
    const point=root.set(0,y,0).applyMatrix4(m.matrixWorld).project(camera)
    assert(Math.abs(point.x)<1.001&&Math.abs(point.y)<1.001,[W,H,point.x,point.y].join(' '))
    if(W/H>=1.2)assert(point.x<.1)
    else assert(point.y>-.15)
   }
  }
  samples++
 }
}}
const race=createRace(renderer,coat=>away.push(coat),n=>selected=n)
const sizes=[[320,568],[390,844],[402,874],[430,932],[874,402],[568,320],[768,1024],[1280,720],[1440,900]]
for([W,H] of sizes){
 race.resize(W/H)
 selected=0;race.open(0)
 for(let i=0;i<6;i++){
  options[i].onclick()
  assert.equal(options.filter(x=>x['aria-pressed']==='true').length,1)
  assert.equal(get('#coatName').textContent,t('coat'+i))
  for(let j=0;j<4;j++)race.frame(.15)
 }
 get('#how').onclick()
 assert(!panel.innerHTML.includes('エディター'))
 race.open(5);get('#begin').onclick()
 for(let i=0;i<33;i++)race.frame(.1)
 race.pause();get('#back').onclick()
 assert.equal(away.at(-1),5)
}
race.dispose()
assert.equal(guides,sizes.length)
assert.equal(away.length,sizes.length)
console.log({sizes:sizes.length,coats:6,frames:samples,returns:away.length,guides})
