// A steering button that is kept down repeats. When the browser never tells that
// the finger has gone, the runner must not go on by itself.
import assert from 'node:assert/strict'
import {createCanvas} from './headless.mjs'
import {Meet} from '../dist/js/race/meet.js'
import {createRace} from '../dist/js/race/race.js'
const el=()=>({hidden:false,style:{},classList:{toggle(){},remove(){},add(){}},dataset:{},append(){},setPointerCapture(){},contains(t){return t===this}})
const all={'#reveal':createCanvas(1,1)},get=s=>all[s]??=el(),on={}
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.window={addEventListener(t,f){(on[t]??=[]).push(f)},matchMedia:()=>({matches:false})};globalThis.localStorage={getItem:()=>null,setItem(){}}
const tell=(type,e={})=>on[type]?.forEach(f=>f({preventDefault(){},...e}))
let steps=[];const move=Meet.prototype.move;Meet.prototype.move=function(r,s){if(r===this.me){steps.push(s);r.fail=r.hit=0;r.attack=null}return move.call(this,r,s)}
const race=createRace({render(){}},()=>{}),left=get('#left'),right=get('#right'),pad=get('#rCanvas')
let id=0;const event=(more={})=>({pointerId:++id,pointerType:'touch',preventDefault(){},...more})
const run=s=>{for(let i=0;i<s*60;i++)race.frame(1/60)},taken=()=>steps.splice(0)
const begin=()=>{race.open(0);get('#begin').onclick();run(4);taken()}
begin()
// As it should be: down, a while, up.
let e=event();right.onpointerdown(e);run(.8);right.onpointerup(e);assert.deepEqual(taken(),[1,1,1]);run(1);assert.deepEqual(taken(),[],'the finger is gone')
// The end is never told. Left wins at once, and nothing goes right any more.
right.onpointerdown(event());run(.1);taken();e=event();left.onpointerdown(e);run(1);left.onpointerup(e);const got=taken()
assert(got.length>=3&&got.every(s=>s===-1),'left is pressed, the runner went '+got);run(2);assert.deepEqual(taken(),[],'both are up')
// Nothing is touched at all: it ends after as many lanes as there are.
right.onpointerdown(event());run(6);assert(taken().length<=5,'goes on for ever')
// A later touch anywhere shows that the finger is no longer there.
right.onpointerdown(event());run(.1);taken();tell('touchstart',{touches:[{target:pad}]});run(1);assert.deepEqual(taken(),[],'another finger')
right.onpointerdown(event());tell('touchstart',{touches:[{target:right}]});run(.8);assert.equal(taken().length,3,'its own finger');tell('touchend',{touches:[]});run(1);assert.deepEqual(taken(),[])
e=event();right.onpointerdown(e);taken();tell('pointerup',{pointerId:e.pointerId});run(1);assert.deepEqual(taken(),[],'lifted elsewhere')
// A second finger on the picture does not steer against the button.
const xy=(x,y,p)=>event({clientX:x,clientY:y,pointerId:p})
e=event();left.onpointerdown(e);taken();pad.onpointerdown(xy(200,300,900));pad.onpointermove(xy(280,300,900));assert.deepEqual(taken(),[]);pad.onpointerup(xy(280,300,900));left.onpointerup(e)
// Keys: the last one down counts, and its release ends it.
tell('keydown',{code:'ArrowRight'});tell('keydown',{code:'ArrowLeft'});run(.5);tell('keyup',{code:'ArrowRight'});run(.2);assert.deepEqual(taken(),[1,-1,-1,-1]);tell('keyup',{code:'ArrowLeft'});run(1);taken();run(1);assert.deepEqual(taken(),[])
// A pause forgets it.
right.onpointerdown(event());race.pause();get('#begin').onclick();taken();run(1);assert.deepEqual(taken(),[])
// Resume, retry and rotation forget both the old contact and any down while inactive.
for(const action of ['begin','again','orientationchange']){
 const old=xy(120,300,901),during=xy(120,300,902)
 pad.onpointerdown(old)
 if(action==='orientationchange')tell(action)
 else{
  race.pause();pad.onpointerdown(during);get('#'+action).onclick()
  if(action==='again'){pad.onpointerdown(xy(120,300,903));run(4)}
 }
 for(const id of [901,902,903])pad.onpointermove(xy(200,300,id))
 assert.deepEqual(taken(),[],action+' reused a stale swipe')
 pad.onpointerdown(xy(120,300,904));pad.onpointermove(xy(200,300,904));pad.onpointerup(xy(200,300,904))
 assert.deepEqual(taken(),[1],action+' ignored a new swipe')
}
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 pad.onpointerdown(xy(120,300,905));tell(type,{pointerId:905})
 pad.onpointermove(xy(200,300,905));assert.deepEqual(taken(),[],type+' outside')
}
race.dispose()
console.log('PASS steering ends with the finger')
