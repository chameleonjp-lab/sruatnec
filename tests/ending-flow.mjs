// Feed the actual race/preview controller deliberate cancellations, replay
// during the white-out, a slow display, a rotation, and a non-player win.
import {fetchActor} from '../dist/js/actors/actor.js'
import {restore} from '../dist/js/actors/celebrate.js'
import {createCanvas,loadActor,T} from './headless.mjs'
import {createRace} from '../dist/js/race/race.js'
import {coats} from '../dist/js/ui.js'
import {t} from '../dist/js/words.js'
import {trial} from '../dist/js/race/diagnostic.js'
import assert from 'node:assert/strict'
const el=()=>({hidden:false,style:{},classList:{toggle(){},remove(){},add(){}},dataset:{},append(){},insertAdjacentHTML(){}})
let writes=0,side=false,back=0
const all={'#reveal':createCanvas(1,1)},$=s=>all[s]??=el()
const veil=all['#reveal']
veil.clientWidth=240;veil.clientHeight=340
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:$}
globalThis.window={addEventListener(){},matchMedia(){return {matches:side}}}
globalThis.localStorage={getItem(){return null},setItem(){writes++}}
const panel=$('#racePanel')
panel.clientHeight=874;panel.firstElementChild={offsetTop:630}
let seen=[],colors=[]
const renderer={render(scene,camera){
 seen=[];colors=[]
 scene.traverseVisible(o=>{
  if(!o.isSkinnedMesh)return
  seen.push(o.name)
  if(!['King','Wizard'].includes(o.name))colors.push(o.material.userData.tone.shift.value.toArray())
 })
 assert(camera.projectionMatrix.elements.every(Number.isFinite))
}}
// The bytes of a body can wait in the background. Fetching alone does not parse
// the high-detail skins, create their textures or draw anything on the track.
const native=globalThis.fetch,image=globalThis.createImageBitmap
const fetched=[]
let interrupted=true
globalThis.fetch=(url,init)=>{
 fetched.push([url.split('/').at(-1),init.priority])
 if(interrupted){interrupted=false;return Promise.reject(Error('Interrupted preload'))}
 return native(url,init)
}
let decoded=0
globalThis.createImageBitmap=(...args)=>{decoded++;return image(...args)}
try{
 await assert.rejects(fetchActor('Centaur'))
 await Promise.all([fetchActor('Centaur'),fetchActor('Centaur')]);await fetchActor('Horse')
 assert.deepEqual(fetched,[['Centaur.glb','low'],['Centaur.glb','low'],['Horse.glb','low']])
 assert.equal(decoded,0)
}finally{globalThis.fetch=native;globalThis.createImageBitmap=image}
let race=createRace(renderer,()=>back++)
const untilReady=async()=>{
 for(let i=0;$('#againFilm').disabled&&i<800;i++)await new Promise(r=>setTimeout(r,20))
 assert(!$('#againFilm').disabled)
}
const expect=(names,color)=>{
 assert.deepEqual(seen.slice().sort(),names.slice().sort())
 if(color>=0)for(const tone of colors)assert.deepEqual(tone,coats[color][2])
}
const before=['Ruatnec','Centaur'],after=['Horse','Human']
const opening=['King','Wizard','Ruatnec'],transformed=['King','Wizard',...after]
race.resize(402/874)
race.open(0,true)
race.frame(.1);$('#back').onclick()
race.open(3,true)
await untilReady()
for(let color of [3,1,2,4,5,0]){
 if(color!==3)race.open(color,true)
 race.frame(.01);expect(opening,color)
 for(let i=1;i<=96;i++){
  race.frame(.12)
  if(i===21)expect(['King'],-1)
  if(i===52)expect([...opening,'Centaur'],color)
  if(i===70)expect(['Wizard'],-1)
  if(i===86)expect([...opening,'Centaur'],color)
 }
 expect(transformed,color);assert(!veil.hidden)
 const pixels=veil.getContext('2d').getImageData(0,0,veil.width,veil.height).data
 for(let k=3;k<pixels.length;k+=4)assert(pixels[k]===255)
 $('#againFilm').onclick();race.frame(.02);assert(veil.hidden)
 expect(opening,color)
 side=!side
 race.resize(side?874/402:402/874)
 for(let i=0;i<145;i++)race.frame(.71)
 expect(transformed,color);assert(veil.hidden)
 $('#back').onclick()
}
assert.equal(writes,0);assert.equal(back,7)
side=false;race.resize(402/874)
Math.random=trial()
race.open(1);$('#begin').onclick()
for(let j=0;j<19000&&panel.hidden;j++)race.frame(.025)
assert(!panel.hidden&&panel.innerHTML.includes('位</h2>')&&!panel.innerHTML.includes('優勝！'))
race.frame(.012)
// Not first: the winner is restored in the distance, in the winner's coat,
// while the player stands in front. Then the player's own pair, unchanged.
const marker=coats.findIndex((_,i)=>$('#sceneLine').textContent.includes(t('coat'+i)+'の選手'))
assert(marker>=0&&marker!==1)
const tones=n=>assert.deepEqual(colors.map(c=>coats.findIndex(x=>x[2].every((v,i)=>v===c[i]))).sort(),n.slice().sort())
const scene=()=>{expect(['Ruatnec',...before],-1);tones([marker,marker,1])
 for(let j=0;j<28;j++)race.frame(.1)
 expect(['Ruatnec',...after],-1);tones([marker,marker,1])
 for(let j=0;j<90;j++)race.frame(.1)
 for(let j=0;j<67;j++){expect(before,1);race.frame(.1)}
 expect(before,1);assert(!veil.hidden)
 assert.match($('#sceneLine').textContent,/^(ケンタウロス|スロウタンケ)「/)}
scene()
// Watching again starts from the beginning, and it can be left at any point.
$('#againFilm').onclick();race.frame(.012);scene()
for(let j=0;j<140;j++)race.frame(.1)
assert.equal($('#sceneLine').textContent,'まだ、元の姿には戻れない');assert(!race.needsFrame())
assert.equal(writes,2)
$('#begin').onclick();race.frame(.1)
expect(Array(6).fill('Ruatnec'),-1);assert(veil.hidden)
console.log('PASS interrupt, replay, opacity at swap, resize, 6 coats, no preview records, CPU win and lament, restart')

// Replaying the losing ending reattaches the same three bodies exactly once.
{
 const scene=new T.Scene(),pair=await restore(scene,renderer,true)
 assert.equal(scene.children.length,0)
 pair.frame(0,-800);pair.frame(1,-800)
 assert.equal(scene.children.length,3)
 pair.hide();assert.equal(scene.children.length,0)
 pair.frame(8,-800);assert.equal(scene.children.length,3)
 assert(pair.horse.group.visible&&pair.human.group.visible)
}
