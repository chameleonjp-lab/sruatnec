// Carrots: where they lie, who may eat, what the leader does, and that a race
// with them stays fair, finite and repeatable.
import assert from 'node:assert/strict'
import * as T from '../dist/vendor/three/three.module.min.js'
import {Meet,LENGTH,xAt} from '../dist/js/race/meet.js'
import {power,ahead} from '../dist/js/race/carrots.js'
import {pilot} from '../dist/js/race/diagnostic.js'
import {watch} from '../dist/js/race/reactions.js'
import {patch} from '../dist/js/world/carrots.js'
const dice=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
const layouts=new Set(),lanes=Array(6).fill(0)
for(let s=0;s<200;s++){
 const g=new Meet(dice(s*7919+3));assert(g.carrots.length>=50&&g.carrots.length<=100,g.carrots.length)
 layouts.add(g.carrots.map(c=>c.l+':'+c.d.toFixed(1)).join())
 for(const c of g.carrots){
  lanes[c.l]++;assert.equal(c.x,xAt(c.l));const prev=g.course.filter(o=>o.d<c.d).at(-1)
  assert(c.d>=prev.end+3.1&&c.d<=(c.next?c.next.d:LENGTH)-4.59,'too close to an obstacle')
  assert(prev.states.every(l=>l[c.l]!=='X'),'a carrot behind a wall')
  assert(!c.next||c.next.states.every(l=>l[c.l]!=='X'),'a trap before a wall')
 }
}
assert.equal(layouts.size,200)
for(let p=3;p<7;p++)assert(power[p][0]>power[p-1][0]&&power[p][1]>power[p-1][1],'further behind, stronger')
assert(Math.min(...lanes)>300,'lanes '+lanes)
function set(lead,l=2){
 const g=new Meet(dice(42));g.bot=()=>{};g.course.length=0
 for(const r of g.list){r.v=7.55;r.d=lead&&!r.i?20:!r.i?17:18.5-r.i*2.2+(lead?0:3);r.l=r.i?(r.i%2?0:5):l;r.x=xAt(r.l);r.cd=9}
 const c=g.carrots[0];g.carrots.length=1;Object.assign(c,{l,x:xAt(l),d:26,end:60,next:null});return {g,c,a:g.me}
}
const won=[]
for(let place=2;place<7;place++){ // Behind: eat, speed up by place, and only for a while.
 const {g,c,a}=set(false),[SWEET]=power[place];g.list.slice(1).forEach((r,i)=>{r.d=i<place-1?22+i:8-i});assert.equal(g.rank(),place);let top=0,start=a.d
 while(c.state==='lie')g.tick(.01);assert.equal(c.state,'eaten');assert.equal(a.bites,1);assert.equal(a.place,place);assert(g.events.some(e=>e[0].startsWith(place+'位の人参')))
 const d=a.d;g.list.slice(1).forEach(r=>r.d=2);for(let i=0;i<240;i++){g.tick(.01);top=Math.max(top,a.v)}
 assert(Math.abs(top-7.55-SWEET)<.01);won.push(a.d-d-7.55*2.4);assert.equal(a.sweet,0);assert.equal(c.state,'gone');assert(a.v<8)
}
assert(won.every((w,i)=>w>.5&&w<3&&(!i||w>won[i-1]+.2)),'metres '+won);console.log('metres won by place',won.map(w=>w.toFixed(2)).join(' '))
for(const l of [0,2,5])for(let s=0;s<6;s++){ // First: a kick to a lane beside, and no gain.
 const {g,c,a}=set(true,l);for(let i=0;i<s;i++)g.carrots.rand();assert.equal(g.rank(),1);while(c.state==='lie')g.tick(.01)
 assert.equal(c.state,'fly');assert.equal(Math.abs(c.l-l),1);assert(c.l>=0&&c.l<6);assert(c.d>30&&c.d<33);const land=c.d;assert.equal(a.sweet,0);assert.equal(a.bites,0);assert.equal(a.kicks,1)
 assert(ahead(g,g.list[1],c.l,60)===c);while(c.state==='fly')g.tick(.01);assert.equal(c.state,'lie');assert.equal(c.kicks,1);assert.equal(c.d,land)
 // It comes down in front of the leader, and so of everybody.
 assert(c.d>a.d+.4,'lands behind '+(c.d-a.d))
 // The one behind in that lane gets it.
 const b=g.list[1];b.l=c.l;b.x=xAt(c.l);b.d=c.d-3;for(let i=0;i<60&&c.state==='lie';i++)g.tick(.01);assert.equal(c.state,'eaten');assert.equal(c.by,1);assert(b.sweet>0)
}
for(const how of ['jump','fail','lane']){const {g,c,a}=set(false);while(a.d<25)g.tick(.01);if(how==='jump')a.jump=.3;if(how==='fail')a.fail=.78;if(how==='lane')a.x+=.7,a.l=3;for(let i=0;i<30;i++)g.tick(.01);assert.equal(a.bites,0,how)}
{const {g,c,a}=set(false);while(c.state==='lie')g.tick(.01);g.impact(g.list[1],a,1,true,0,1,0);assert.equal(a.sweet,0)}
{ // A wall beside: the kick goes to the open side.
 const next={d:60,states:['.X..X.']};for(let s=0;s<20;s++){const {g,c}=set(true,2);for(let i=0;i<s;i++)g.carrots.rand();c.next=next;while(c.state==='lie')g.tick(.01);assert.equal(c.l,3)}
}
{ // Close before an obstacle it flies over it, into a lane open on both sides.
 const next={d:30,end:31,states:['.X....']},after={d:44,end:45,states:['....X.']}
 for(let s=0;s<20;s++){const {g,c}=set(true,2);for(let i=0;i<s;i++)g.carrots.rand();g.course.push(next,after);g.list.forEach(r=>r.obs=2);Object.assign(c,{d:25.2,end:25.4,next,after});while(c.state==='lie')g.tick(.01)
  assert.equal(c.l,3);assert(c.d>=34.2&&c.d<=39.4,c.d);assert.equal(c.next,after);assert.equal(c.after,undefined);assert(c.end<=39.41);while(c.state==='fly')g.tick(.01);assert(c.d>g.me.d+1)}
 // No room anywhere: a short hop, never past the takeoff.
 for(let s=0;s<20;s++){const {g,c}=set(true,2);for(let i=0;i<s;i++)g.carrots.rand();const shut={d:44,end:45,states:['.X.X..']};g.course.push(next,shut);g.list.forEach(r=>r.obs=2);Object.assign(c,{d:24,end:25.4,next,after:shut});while(c.state==='lie')g.tick(.01);assert(c.d<=25.4&&c.l===3&&c.span<.25)}
}
let bites=0,kicks=0,mine=0,flights=0,behind=0;const order=Array(6).fill(0),cues={}
for(let s=0;s<40;s++){
 const run=seen=>{const g=new Meet(dice(s*104729+11)),w=seen&&watch(),crop=seen&&patch(new T.Scene(),s%2===1);g.pilot=pilot;w&&w.reset(g);let i=0
  while(!g.done&&g.time<400){const was=seen&&g.carrots.map(c=>c.kicks);g.advance(1/60);if(seen)g.carrots.forEach((c,k)=>{if(c.kicks>was[k]){flights++;assert(c.d<=c.end+.61&&c.l>=0&&c.l<6&&c.span<2);if(g.list.some(r=>r.i!==c.by&&!r.finish&&r.d+r.v*c.span>c.d+.4))behind++}});g.events.length=0;if(w){for(const c of w.read(g,1/60))cues[c.k]=(cues[c.k]||0)+1;if(++i%5===0){crop.show(g,g.me.d-6,g.me.d+62,g.time,true);for(const m of crop.meshes){assert(m.count<=m.instanceMatrix.count);for(let k=0;k<m.count*16;k++)assert(Number.isFinite(m.instanceMatrix.array[k]))}}}}
  return g}
 const g=run(true);if(s<4)assert.equal(JSON.stringify(g.list.map(r=>[r.d,r.x,r.bites])),JSON.stringify(run(false).list.map(r=>[r.d,r.x,r.bites])))
 while(g.finishers.length<6)g.tick(.01)
 order[g.finishers[0].i]++;for(const r of g.list){bites+=r.bites;kicks+=r.kicks}mine+=g.me.bites
}
assert(behind/flights<.1,'kicked behind those who follow: '+behind+' of '+flights);assert(bites/40>15&&kicks/40>3&&mine>40);assert(order.filter(Boolean).length>=5,'winners '+order);assert(cues.crunch>40&&cues.kick>20)
{ // The CPU renderer has to draw them too.
 const {pipeline}=await import('./headless.mjs'),{renderer}=pipeline(200,300,true),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,2/3,.1,100),g=new Meet(dice(5)),crop=patch(scene,true),c=g.carrots[0]
 scene.fog=new T.Fog(0xffffff,20,80);cam.position.set(c.x,2,-c.d+3);cam.lookAt(c.x,.2,-c.d);crop.show(g,c.d-3,c.d+20,0,true);renderer.render(scene,cam)
 let orange=0;const px=renderer.imd.data;for(let i=0;i<px.length;i+=4)if(px[i]>170&&px[i+1]<150&&px[i+2]<90)orange++
 assert(orange>60,'orange pixels '+orange);renderer.dispose()
}
const crop=patch(new T.Scene(),false);crop.show(new Meet(dice(1)),0,60,0,false);assert(crop.meshes.every(m=>!m.visible))
console.log('PASS carrots',{bites:bites/40,kicks:kicks/40,player:mine/40,order:order.join(),behind:behind+'/'+flights})
process.exit(0)
