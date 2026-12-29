// Fingers must not zoom or leave the page, and every button must still work.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {guardTouch,guardBack} from '../dist/js/touch.js'
let time=1000;const on={},view={innerWidth:390},page={addEventListener(t,f,o){assert(o.capture&&o.passive===false,t);on[t]=f}}
guardTouch(page,view,()=>time)
const el=(drive='')=>({clicks:0,click(){this.clicks++},closest:s=>s.split(',').includes(drive)?{}:null})
const fire=(type,target,changed,touches=changed)=>{let stopped=false;on[type]({type,target,changedTouches:changed,touches,cancelable:true,preventDefault(){stopped=true}});return stopped}
const at=(id,x,y,target)=>({identifier:id,clientX:x,clientY:y,target})
const tap=(b,x,y=300)=>{const t=at(1,x,y,b),s=fire('touchstart',b,[t]);time+=60;return [s,fire('touchend',b,[t],[])]}
let b=el();assert.deepEqual(tap(b,200),[false,false],'a plain tap is left to the browser');assert.equal(b.clicks,0)
time+=100;assert.deepEqual(tap(b,200),[true,true],'a double tap must not zoom');assert.equal(b.clicks,1,'its click is kept')
time+=900;assert.deepEqual(tap(b,200),[false,false])
for(const x of [0,12,25,366,389]){time+=900;b=el();assert.deepEqual(tap(b,x),[true,true],'edge '+x);assert.equal(b.clicks,1)}
for(const x of [4,386]){time+=900;b=el();const t=at(1,x,300,b);assert(fire('touchstart',b,[t]));fire('touchmove',b,[at(1,x<200?90:300,304,b)]);fire('touchend',b,[at(1,180,304,b)],[]);assert.equal(b.clicks,0,'a swipe is no click')}
time+=900;b=el();const one=at(1,150,300,b),two=at(2,250,300,b);assert(!fire('touchstart',b,[one]));assert(fire('touchstart',b,[two],[one,two]));assert(fire('touchmove',b,[one,two],[one,two]),'pinch')
fire('touchend',b,[two],[one]);assert.equal(b.clicks,1);fire('touchend',b,[one],[]);assert.equal(b.clicks,1)
time+=900;b=el();fire('touchstart',b,[at(1,10,9,b)]);fire('touchcancel',b,[at(1,10,9,b)],[]);assert.equal(b.clicks,0)
// Steering answers pointer events, so a click here would act twice.
for(const place of ['#gameButtons','#miniPlay','#rCanvas'])for(let i=0;i<3;i++){time+=90;b=el(place);assert.equal(tap(b,20,700)[0],true);assert.equal(b.clicks,0)}
for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){let n=0;on[type]({preventDefault(){n++}});assert.equal(n,1)}
// A stroke over the race belongs to the race alone, from its first point on.
time+=900;b=el('#rCanvas');assert(fire('touchstart',b,[at(1,150,400,b)]));assert(fire('touchmove',b,[at(1,240,400,b)]));fire('touchend',b,[at(1,240,400,b)],[]);assert.equal(b.clicks,0)
// Scrolling the panels with one finger stays possible.
time+=900;b=el();fire('touchstart',b,[at(1,200,500,b)]);assert(!fire('touchmove',b,[at(1,200,400,b)]))
const entries=[null];let i=0,pop,stays=0
const win={history:{get state(){return entries[i]},pushState(s){entries.length=++i;entries.push(s)}},addEventListener(t,f){assert.equal(t,'popstate');pop=f}}
const keep=guardBack(win,()=>stays++);assert.equal(entries.length,1,'nothing before the first tap')
keep();keep();keep();assert.equal(entries.length,2,'one spare entry only')
i--;pop();assert.equal(stays,1);keep();keep();assert.equal(entries.length,2);assert.equal(i,1)
const css=readFileSync(new URL('../dist/css/race.css',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
assert(!/touch-action:[^;}]*(manipulation|pinch-zoom|auto)/.test(css));assert(/html,body\{[^}]*touch-action:pan-y/.test(css));assert(/maximum-scale=1,user-scalable=no/.test(html))
console.log('PASS touch')
