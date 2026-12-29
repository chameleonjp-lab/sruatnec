// The small game on the vase: a course that can always be run, pictures at
// every size, and the controls against a scripted page.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.Path2D=Path2D
const {makeRun,speedAt,kinds,figures,STEP,ZONE,HALF,GOAL,LOW,HIGH}=await import('../dist/js/mini/run.js')
const {makeHand}=await import('./mini-hand.mjs')
const {paint,frame,placeAt,places,reach}=await import('../dist/js/mini/picture.js')
const dice=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
// ---- the course ----
const met={},sets={},room=[];let most=0,count=0
for(let seed=1;seed<=45;seed++){
 const r=makeRun(dice(seed*7919)),hand=makeHand(r,undefined,w=>room.push(w));let seen=-1
 while(!r.done&&!r.over){hand(STEP);r.step();for(const o of r.things)if(o.id>seen){seen=o.id;met[o.k]=(met[o.k]||0)+1;sets[o.set]=(sets[o.set]||0)+1
  assert(o.x-o.w/2>=figures[o.set][0],'too early '+o.set);assert(o.x+o.w/2<GOAL-3,'in the way at the goal');if(o.id>4)assert(o.x-r.d>reach({flat:false,pw:390,ph:380},r.speed)*.81,'appears in view')}
  most=Math.max(most,r.things.length)}
 // Every course can be run to the goal.
 assert(r.done&&!r.over,'no way through, seed '+seed+' at '+r.d+' '+r.events.at(-1)?.[1]?.set);count+=seen+1
 // He runs out behind the goal and stands still before the King.
 assert(!r.home);for(let i=0;i<300;i++){r.press();r.step()}assert(r.home&&!r.over&&!r.air&&r.d>GOAL+5&&r.d<GOAL+8);const d=r.d;r.step();assert.equal(r.d,d);assert.equal(r.events.filter(e=>e[0]==='goal').length,1)
 assert(r.eaten>70)
}
assert.deepEqual(Object.keys(met).sort(),Object.keys(kinds).sort());assert.deepEqual(Object.keys(sets).sort(),Object.keys(figures).sort());assert(Object.values(sets).every(n=>n>80));assert(most<45)
assert(count/45>260,'too few obstacles '+count/45)
// There is a fair moment for nearly every jump, even at the end.
room.sort((a,b)=>a-b);assert(room[0]>0&&room[room.length*.01|0]>.09,'too tight '+room[room.length*.01|0])
// Things of one kind differ in height, and what hangs leaves room for a tap only.
{const h={};for(let seed=1;seed<30;seed++){const r=makeRun(dice(seed));const hand=makeHand(r);while(!r.done){hand(STEP);r.step();for(const o of r.things){(h[o.k]??=new Set()).add(o.h.toFixed(2));if(o.y)assert(o.y===LOW||o.y===HIGH)}}}for(const k of ['jar','fence','stump','pillar'])assert(h[k].size>4,k)}
// Hands that are a little off do not come home unharmed, steady ones often do.
const play=(seed,sd)=>{const r=makeRun(dice(seed)),q=dice(seed+99),hand=makeHand(r,()=>sd*(q()+q()+q()+q()-2)*1.73);while(!r.over&&!r.done){hand(STEP);r.step()}return r}
const field=sd=>Array.from({length:40},(_,i)=>play(i*991+5,sd)),middle=l=>l.map(r=>r.d).sort((a,b)=>a-b)[l.length>>1]
const steady=field(.03),fair=field(.05),wild=field(.08),won=steady.filter(r=>r.done).length
assert(won>9,'nobody gets home '+won);assert(fair.filter(r=>r.done).length<8,'too easy');assert(middle(fair)>500&&middle(fair)<1500,'fair '+middle(fair));assert(middle(wild)>120&&middle(wild)<500,'wild '+middle(wild))
assert.equal(play(77,.08).d,play(77,.08).d)
{ // Nobody gets anywhere without jumping, and the first obstacle leaves time.
 const r=makeRun(dice(3));while(!r.over)r.step();assert(r.d>13&&r.d<17&&r.time>2.6);const d=r.d;r.press();r.step();assert.equal(r.d,d)
}
{ // A short tap and a long one. A tap just before landing is not lost.
 const top=hold=>{const r=makeRun(()=>.5);r.press();let y=0,n=0;do{if(n++===hold)r.release();r.step();y=Math.max(y,r.y)}while(r.air);return y},low=top(4),high=top(60);assert(low>.95&&low<1.35&&high>1.6&&high<2.2,[low,high].join())
 const r=makeRun(()=>.5);r.press();r.release();r.step();while(!(r.vy<0&&r.y<.3))r.step();r.press();while(r.air&&r.vy<0)r.step();r.step();assert(r.events.filter(e=>e[0]==='jump').length===2)
}
{ // One touch or one fall ends the run, however many carrots he has had.
 for(const k of Object.keys(kinds).filter(k=>k!=='owl'&&k!=='beam'))for(const jump of [false,true]){const w=kinds[k][0]||2,r=makeRun(()=>.99);r.step();r.things.length=r.carrots.length=0;for(let i=0;i<12;i++)r.carrots.push({x:1+i*.4,y:.62,gone:false});r.things.push({k,x:9,w,h:kinds[k][2],y:0,id:0,done:false})
  // Without a jump, and with one that comes far too early.
  while(!r.over&&r.d<13){if(jump&&r.d>9-w/2-4.2&&!r.events.some(e=>e[0]==='jump')){r.press();r.release()}r.step()}
  assert(r.over&&r.d<9+w/2+HALF,k+' did not stop him');const ends=r.events.filter(e=>e[0]==='over');assert.equal(ends.length,1);assert.equal(ends[0][1].k,k);assert(r.eaten>5);const d=r.d;for(let i=0;i<200;i++){r.press();r.step()}assert.equal(r.d,d)}
 // What the painted body touches is eaten; the high ones need a long press.
 const reachable=y=>{const r=makeRun(()=>.99);r.step();r.things.length=r.carrots.length=0;r.carrots.push({x:1.2,y,gone:false});while(r.d<3)r.step();return r.eaten===1};assert(reachable(1.9)&&!reachable(2.1))
 const high=hold=>{const r=makeRun(()=>.99);r.step();r.things.length=r.carrots.length=0;r.carrots.push({x:4,y:3.3,gone:false});let n=0;while(r.d<6){if(r.d>4-r.speed*.36&&!n){r.press();n=1}if(n&&n++===hold)r.release();r.step()}return r.eaten===1};assert(high(60)&&!high(4))
 // An owl hurts only somebody who jumps.
 const owl=jump=>{const r=makeRun(()=>.99);r.step();r.things.length=0;r.things.push({k:'owl',x:6,w:.62,h:.42,y:1.78,id:0,done:false});while(r.d<8&&!r.over){if(jump&&r.d>4.6&&r.d<5)r.press();r.step()}return r.over};assert(!owl(false)&&owl(true))
 // Under a high beam there is room for a tap, not for a long jump; under a low one for neither.
 const roof=(y,hold)=>{const r=makeRun(()=>.99);r.step();r.things.length=0;r.things.push({k:'beam',x:6,w:3,h:.26,y,id:0,done:false});let n=0;while(r.d<9&&!r.over){if(r.d>4.8&&!n){r.press();n=1}if(n&&n++===hold)r.release();r.step()}return r.over}
 assert(!roof(HIGH,4)&&roof(HIGH,60)&&roof(LOW,4))
}
// ---- the pictures ----
const random=Math.random;Math.random=()=>{throw Error('A picture must not roll dice')}
assert.equal(new Set(places).size,5);assert.equal(placeAt(ZONE*5),placeAt(0));assert.equal(placeAt(GOAL-1),places[0]);assert.equal(placeAt(GOAL+5),places[0])
const states=[]
for(const [d,extra] of [[0,{stand:1,joy:1}],[60,{}],[ZONE-1,{eaten:12}],[190,{fall:1.2}],[300,{eaten:5,pop:1}],[430,{shake:1}],[560,{wet:1.3}],[ZONE*5-2,{stand:.5}],[GOAL,{home:1,joy:1}]]){
 const r=makeRun(dice(d+11)),hand=makeHand(r);while(r.d<d){hand(STEP);r.step()}if(extra.home)while(!r.home)r.step()
 states.push(()=>({cam:r.d,y:extra.wet?-.75:r.y,vy:r.vy,air:r.air?1:0,t:d*.3,stand:0,fell:extra.fall||extra.wet?{t:extra.fall||extra.wet,wet:!!extra.wet,from:extra.wet?-.75:r.y}:null,squash:.5,eaten:3,pop:0,joy:.3,shake:0,speed:r.speed,things:[...r.things,{k:'gap',x:r.d+(extra.wet?.2:3),w:1.8,h:0,y:0,id:99},...Object.keys(kinds).filter(k=>k!=='gap').map((k,i)=>({k,x:r.d+.6+i*.7,w:kinds[k][0]||2.4,h:kinds[k][2],y:k==='owl'?LOW:k==='beam'?HIGH:0,id:i}))],carrots:[{x:r.d+2,y:1.6}],dust:[{x:r.d,y:.2,r:.1,a:0,t:.1,life:.5,c:'dust'},{x:r.d,y:.2,r:.1,a:0,t:.1,life:.5,c:'#fff'}],...extra}))
}
for(const [w,h,safe] of [[320,568,0],[390,844,47],[844,390,0],[568,320,0],[768,1024,0],[1920,1080,0]]){
 const L=frame(w,h,safe);assert(L.y>=safe+40&&L.y+L.ph<h-(L.flat?8:120)&&L.ph>150,[w,h,L.y,L.ph].join())
 const c=createCanvas(w,h),g=c.getContext('2d'),seen=[]
 states.forEach((make,i)=>{
  g.setTransform(1,0,0,1,0,0);const back=paint(g,w,h,make(),{safe,make:createCanvas});assert.equal(g.globalAlpha,1);const m=g.getTransform();assert.deepEqual([m.a,m.b,m.c,m.d,m.e,m.f],[1,0,0,1,0,0],'unbalanced state '+i)
  assert(back.row<h&&back.left>1);if(w<900){const d=g.getImageData(0,0,w,h).data;let sum=0;for(let o=0;o<d.length;o+=28)sum=(sum*31+d[o]*7+d[o+1])%1e9;seen.push(sum)}
 })
 if(w<900)assert.equal(new Set(seen).size,9,'pictures must differ')
}
// The colours of the story: he is black, whatever coat was chosen for the race,
// and the ground behind him is clay in every place.
for(let i=0;i<5;i++){const w=844,h=390,c=createCanvas(w,h),g=c.getContext('2d'),s={...states[1](),cam:ZONE*i+60,y:0,air:0,stand:1,things:[],carrots:[],dust:[]},L=paint(g,w,h,s,{make:createCanvas}),at=(x,y)=>{const d=g.getImageData(Math.round(L.x+(L.left+x)*L.scale),Math.round(L.ground-y*L.scale),1,1).data;return (d[0]+d[1]+d[2])/3}
 assert(at(.03,1.15)<45,'the runner is not black in '+places[i]);assert(at(1.6,2.9)>95,'dark ground in '+places[i])}
Math.random=random
// The highest jump stays in the picture, also between the bars of a browser.
for(const [w,h,safe] of [[320,454,0],[375,553,0],[390,500,0],[390,664,47],[390,844,47],[844,390,0],[667,331,0],[568,320,0],[768,1024,0],[1280,720,0]])for(const v of [4.5,6,8]){const L=frame(w,h,safe),high=L.ph/(L.pw/reach(L,v))-.72;assert(high>3.75,'jumps out of the picture at '+[w,h,high])}
// ---- controls ----
const store={'ruatnec.mini':'1999','ruatnec.mini2':'<b>','ruatnec.mini2.carrots':'-4'};globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}}
let tick=null,now=0,frames=0;const on={}
globalThis.requestAnimationFrame=f=>{tick=f;return ++frames};globalThis.cancelAnimationFrame=()=>{tick=null}
globalThis.addEventListener=(n,f)=>{on[n]=f};globalThis.removeEventListener=n=>{delete on[n]}
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});globalThis.devicePixelRatio=1;globalThis.getComputedStyle=()=>({paddingTop:'0px'})
const el=(more={})=>{const names=new Set(),heard={};return Object.assign({heard,names,dataset:{},style:{setProperty(){}},classList:{toggle:(a,b)=>b?names.add(a):names.delete(a),remove:a=>names.delete(a)},attributes:{},setAttribute(k,v){this.attributes[k]=v},getAttribute(k){return this.attributes[k]},addEventListener(k,f){heard[k]=f},focus(){document.activeElement=this},remove(){this.gone=true}},more)}
const canvas=createCanvas(1,1),again=el({tagName:'BUTTON'}),leave=el({tagName:'BUTTON'}),bits={canvas,'#miniPlay':el(),'#miniFar':el(),'#miniBest':el(),'#miniNote':el(),'#miniCard':el({querySelector:s=>s==='.primary'?again:leave}),'#miniHalt':el({tagName:'BUTTON'})}
let root;globalThis.document={activeElement:null,createElement:n=>n==='canvas'?createCanvas(1,1):root=el({clientWidth:390,clientHeight:844,querySelector:s=>bits[s]})}
const panel=el(),speaker=el({id:'sound'}),host={children:[panel,speaker],append(x){this.children.push(x)}}
const {createMini}=await import('../dist/js/mini/play.js'),{createSound}=await import('../dist/js/audio/sound.js')
assert(createSound({make(){throw Error()},get:()=>Promise.resolve(null)}).prepare('mini') instanceof Promise)
const heard=[];let closed=0;const sound={prepare:k=>heard.push('prepare '+k),play:c=>{assert(c.gain===undefined||c.gain>0);heard.push(c.k)},hush:()=>heard.push('hush'),music:(k,v)=>heard.push('music '+k),pace(){}}
let starts=0
const mini=createMini({host,sound,countStart:()=>starts++,closed:()=>closed++,random:dice(5)});assert.equal(mini.best,0)
const run=(s,each)=>{for(let i=0;i<s*50;i++){if(!tick)return;now+=20;const f=tick;tick=null;f(now);if(each?.())return}},touch=(id=1,type='touch',button=0)=>bits['#miniPlay'].heard.pointerdown({pointerId:id,pointerType:type,button}),up=(id=1)=>root.heard.pointerup({pointerId:id}),key=(k,repeat=false)=>on.keydown({key:k,repeat,preventDefault(){}})
mini.pause();assert(!mini.active);mini.open();mini.open();assert(mini.active&&mini.state==='ready'&&!root.hidden&&panel.inert&&!speaker.inert)
run(2);assert.equal(mini.run.d,0,'nothing moves before the first tap');assert(bits['#miniCard'].innerHTML.includes('押すとジャンプ'))
assert.equal(starts,0)
touch(1,'mouse',2);assert.equal(mini.state,'ready');touch();up();assert.equal(mini.state,'run');assert.equal(mini.run.time,0);run(1);assert(mini.run.d>1);assert(heard.includes('step')&&heard.includes('cheer'))
// The jump starts with the finger, not with the click, and quick taps count.
touch();run(.04);assert(mini.run.air&&heard.includes('snort'));up(9);up();while(mini.run.air)run(.02);assert(heard.includes('land'));touch(2);run(.04);assert(mini.run.air);up(2)
// Pause: by the button, by Escape, by leaving the page. Time stands still.
for(const stop of [()=>bits['#miniHalt'].onclick(),()=>key('Escape'),()=>mini.pause()]){stop();assert.equal(mini.state,'pause');const d=mini.run.d;run(1);touch();assert.equal(mini.run.d,d);again.onclick();assert.equal(mini.state,'run');run(.1);assert(mini.run.d>d)}
// Down he goes. The card comes a moment later, taps before it do nothing.
run(30,()=>mini.run.over);assert(mini.run.over);const first=Math.floor(mini.run.d);touch();up();mini.pause();run(.5);assert.equal(mini.state,'run');run(1);assert.equal(mini.state,'over');assert(heard.includes('laugh'));assert.equal(store['ruatnec.mini2'],String(first));assert(bits['#miniCard'].innerHTML.includes(first+'<small>'))
assert.equal(starts,1,'jumps and resumes do not count')
document.activeElement=again;key(' ',true);assert.equal(mini.state,'over','a key held down does not start again');again.onclick();assert.equal(mini.state,'run');assert(mini.run.d<.1)
assert.equal(starts,2,'retry counts once')
// Played by the hand of the first part, through the keys.
{const hand=makeHand({get things(){return mini.run.things},get d(){return mini.run.d},get air(){return mini.run.air},get speed(){return mini.run.speed},get over(){return mini.run.over},get done(){return mini.run.done},press(){key(' ')},release(){on.keyup({key:' '})}});run(60,()=>{hand(.02);return mini.run.d>260||mini.run.over})}
assert(mini.run.d>260,'lost at '+mini.run.d);assert(heard.includes('crunch')&&bits['#miniFar'].textContent.endsWith(' m'))
// Giving up from the pause keeps the distance.
key('Escape');key('Escape');assert.equal(mini.state,'run');mini.pause();const kept=Math.floor(mini.run.d);leave.onclick();assert(!mini.active&&!panel.inert&&closed===1&&tick===null&&!on.keydown&&!on.keyup);assert.equal(store['ruatnec.mini2'],String(kept))
await new Promise(r=>setTimeout(r,360));assert(root.hidden&&canvas.width===1);assert.equal(createMini({host,sound}).best,kept)
mini.open();key('Enter');assert.equal(mini.state,'run');run(.5);mini.dispose();assert(!mini.active&&tick===null)
// All the way: the goal, the feast, the card, and what is kept.
{const {createMini}=await import('../dist/js/mini/play.js');heard.length=0;store['ruatnec.mini2']='99999';const m=createMini({host,sound,random:dice(8)});assert.equal(m.best,GOAL);store['ruatnec.mini2']='300'
 const mini=createMini({host,sound,random:dice(8)});mini.open();touch();up()
 const r=mini.run,h=makeHand(r);while(r.d<GOAL-9){h(STEP);r.step()}r.events.length=0
 const hand=makeHand({get things(){return r.things},get d(){return r.d},get air(){return r.air},get speed(){return r.speed},get over(){return r.over},get done(){return r.done},press(){key(' ')},release(){on.keyup({key:' '})}})
 run(20,()=>{hand(.02);return r.done});assert(r.done&&heard.includes('hooray')&&heard.includes('music victory'));assert.equal(bits['#miniFar'].textContent,GOAL+' m')
 mini.pause();assert.equal(mini.state,'run');run(9,()=>mini.state==='over');assert.equal(mini.state,'over');assert(bits['#miniCard'].innerHTML.includes('ゴール！'));assert(bits['#miniBest'].textContent.includes(r.eaten+'本'))
 assert.equal(store['ruatnec.mini2'],String(GOAL));assert.equal(store['ruatnec.mini2.carrots'],String(r.eaten));run(3);again.onclick();assert.equal(mini.state,'run');assert(mini.run.d<.1);mini.dispose()}
console.log('Verified the small game: 45 courses of '+GOAL+' m with '+Math.round(count/45)+' obstacles, '+won+' of 40 steady hands get home, median '+Math.round(middle(fair))+' m for a fair hand, '+Math.round(middle(wild))+' m for a poor one')
