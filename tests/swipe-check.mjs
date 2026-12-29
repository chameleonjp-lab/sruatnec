// Strokes over the picture, and the keys of a computer, steer the race.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from './headless.mjs'
import {Meet} from '../dist/js/race/meet.js'
import {createSwipe,STROKE} from '../dist/js/race/swipe.js'
import {createRace} from '../dist/js/race/race.js'
const pad={},did=[];createSwipe(pad,k=>did.push(k))
const e=(x,y,id=1,pointerType='touch')=>({clientX:x,clientY:y,pointerId:id,pointerType})
const draw=(surface,points,id=1,type='touch')=>{surface.onpointerdown(e(...points[0],id,type));for(const p of points.slice(1))surface.onpointermove(e(...p,id,type));surface.onpointerup(e(...points.at(-1),id,type));return did.splice(0).join()}
const line=(x,y,n=12)=>Array.from({length:n+1},(_,i)=>[200+x*i/n,400+y*i/n])
assert.equal(draw(pad,line(90,0)),'right');assert.equal(draw(pad,line(-90,0)),'left');assert.equal(draw(pad,line(0,-90)),'leap')
assert.equal(draw(pad,line(0,90)),'','down does nothing');assert.equal(draw(pad,line(5,-7)),'','a tap');assert.equal(draw(pad,line(STROKE-1,0)),'')
assert.equal(draw(pad,line(330,0,60)),'right','one stroke is one lane');assert.equal(draw(pad,line(90,30)),'right');assert.equal(draw(pad,line(25,-90)),'leap')
assert.equal(draw(pad,[[200,400],[290,400]]),'right','a quick stroke of a single event')
assert.equal(draw(pad,[...line(90,0),[290,360],[290,320]]),'right,leap','a turn');assert.equal(draw(pad,[...line(90,0),[250,400],[200,400]]),'right,left','there and back')
assert.equal(draw(pad,line(90,0),1,'mouse'),'','the mouse has the buttons')
pad.onpointermove(e(0,0));assert.equal(did.length,0,'no finger down')
pad.onpointerdown(e(100,400,1));pad.onpointerdown(e(300,400,2));pad.onpointermove(e(60,400,1));pad.onpointermove(e(300,340,2));assert.equal(did.splice(0).join(),'left,leap','two fingers');pad.onpointercancel(e(0,0,1));pad.onpointermove(e(300,400,1));assert.equal(did.length,0,'a lost finger')
// ---- in the race ----
const el=()=>({hidden:false,style:{},classList:{toggle(){},remove(){},add(){}},dataset:{},append(){}})
const all={'#reveal':createCanvas(1,1)},get=s=>all[s]??=el(),on={}
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):el(),querySelector:get}
globalThis.window={addEventListener(t,f){on[t]=f},matchMedia:()=>({matches:false})};globalThis.localStorage={getItem:()=>null,setItem(){}}
const calls=[];for(const k of ['move','jump','strike']){const f=Meet.prototype[k];Meet.prototype[k]=function(r,x){if(r===this.me)calls.push(k==='move'?(x<0?'left':'right'):k==='jump'?'leap':x);return f.call(this,r,x)}}
const race=createRace({render(){}},()=>{}),surface=get('#rCanvas'),stroke=p=>{draw(surface,p);return calls.splice(0).join()}
const press=(code,more={})=>{let kept=0;on.keydown({code,preventDefault(){kept++},...more});on.keyup({code});return calls.splice(0).join()+(kept?'!':'')}
race.open(0);assert.equal(stroke(line(90,0)),'','not before the start');get('#begin').onclick();race.frame(.1);assert.equal(stroke(line(90,0)),'','not while counting')
for(let i=0;i<40;i++)race.frame(.1)
calls.length=0;assert.equal(stroke(line(90,0)),'right');assert.equal(stroke(line(-90,0)),'left');assert.equal(stroke(line(0,-90)),'leap')
for(const [code,k] of Object.entries({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'leap',Space:'leap',KeyC:'butt',KeyX:'shove',KeyJ:'butt'}))assert.equal(press(code),k+'!',code)
assert.equal(press('KeyC',{ctrlKey:true}),'','copy');assert.equal(press('KeyX',{metaKey:true}),'','cut');assert.equal(press('KeyC',{repeat:true}),'!')
race.pause();assert.equal(stroke(line(0,-90)),'','not in a pause');assert.equal(press('ArrowLeft'),'');race.dispose()
// The signs on the buttons and the guide name the same keys.
const page=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
for(const [id,key] of [['shove','X'],['butt','C'],['leap','↑'],['pauseRace','Esc']])assert(new RegExp('id="'+id+'"[^>]*data-key="'+key+'"').test(page),id)
for(const l of ['ja','en','de','th']){const {gKeys}=(await import('../dist/js/words/'+l+'.js')).default;assert(/← →.*↑.*C.*X/.test(gKeys),l)}
console.log('PASS strokes and keys')
