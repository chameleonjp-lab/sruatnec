// The scene after a lost race: the right bodies at the right time, bodies on
// the ground, no pose jump, the cut only behind a full cover, sounds once. The
// losers never get their old bodies back, not even for a moment.
import assert from 'node:assert/strict'
import {T,actor,loadActor,createCanvas} from './headless.mjs'
import {lament,lamentCamera,lamentCaption,gloom,score,nightAt,cut,fall,over} from '../dist/js/actors/lament.js'
import {seat} from '../dist/js/world/scenery.js'
import {restore,receive,magic,FAINT,glowIn,glowOut} from '../dist/js/actors/celebrate.js'
const LENGTH=800,scene=new T.Scene(),pair=await restore(scene),winner=actor(3,true),loser=actor(0,true)
for(const a of [winner,loser])scene.add(a.group)
const cam=new T.PerspectiveCamera(35,390/844,.13,106),canvas=createCanvas(195,422),ctx=canvas.getContext('2d')
const v=new T.Vector3(),sets=new Map(),low={},all=[winner,loser,pair.centaur,pair.human,pair.horse],names=['winner','loser','centaur','human','horse']
function lowest(a){
 const m=a.mesh,n=m.geometry.attributes.position.count;let y=9
 a.group.updateMatrixWorld(true);m.skeleton.update()
 for(let i=0;i<n;i+=3){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);y=Math.min(y,v.y)}
 return y
}
const cover=()=>{const d=ctx.getImageData(0,0,195,422).data;let least=255;for(let i=3;i<d.length;i+=4)least=Math.min(least,d[i]);return least}
let before=null,jump=0
for(let t=0;t<over+1;t+=.05){
 lament(pair,winner,loser,t,LENGTH);lamentCamera(cam,t,LENGTH,.8,false);scene.updateMatrixWorld(true)
 assert([...cam.matrixWorld.elements,...cam.projectionMatrix.elements].every(Number.isFinite))
 sets.set(all.map((a,i)=>a.group.visible?names[i]:'').filter(Boolean).join(),t)
 const pose=[loser,pair.centaur].flatMap(a=>a.group.visible?a.mesh.skeleton.bones.map(b=>b.getWorldPosition(new T.Vector3())):[])
 if(before&&before.length===pose.length&&t>cut+.1)pose.forEach((p,i)=>{jump=Math.max(jump,p.distanceTo(before[i]))})
 before=pose
 if(Math.round(t*20)%16===0)for(const [i,a] of all.entries())if(a.group.visible){const y=lowest(a);const k=names[i]+(t>fall+1.5?' down':'');low[k]=[Math.min(low[k]?.[0]??9,y),Math.max(low[k]?.[1]??-9,y)]}
 ctx.clearRect(0,0,195,422);gloom(ctx,195,422,t,cam,LENGTH,[pair.centaur.b.Head,loser.b.Head])
 assert(lamentCaption(t,2+Math.floor(t)%5,'黒鹿毛の選手').length<24);assert(nightAt(t)>=0&&nightAt(t)<=1)
}
// The spell on the winner is golden and small. It must never light up like a
// lamp, and still hide the moment in which the bodies are exchanged.
{let brightest=0,widest=0
 for(const [w,h,side] of [[195,422,false],[422,195,true]]){
  const c=createCanvas(w,h),x=c.getContext('2d');cam.aspect=w/h
  for(let t=.55;t<cut-.5;t+=.05){
   lamentCamera(cam,t,LENGTH,.7,side);x.clearRect(0,0,w,h);gloom(x,w,h,t,cam,LENGTH,null)
   const d=x.getImageData(0,0,w,h).data;let thick=0,sum=0
   // White means that the weakest colour is strong as well: the mean of small squares.
   for(let j=0;j+6<=h;j+=6)for(let i=0;i+6<=w;i+=6){let white=0;for(let q=0;q<36;q++){const k=4*((j+(q/6|0))*w+i+q%6);white+=Math.min(d[k],d[k+1],d[k+2])*d[k+3]/255/36}brightest=Math.max(brightest,white)}
   for(let k=0;k<d.length;k+=4)if(d[k+3]>150&&d[k]>120)thick++
   widest=Math.max(widest,thick/(w*h))
  }
  const swap=1.9;lamentCamera(cam,swap,LENGTH,.7,side);x.clearRect(0,0,w,h);gloom(x,w,h,swap,cam,LENGTH,null)
  for(const [px,py] of [[-.05,1.15],[-.75,1.2],[.6,1.2],[-.05,1.8],[-.05,.5]]){v.set(px,py,-(LENGTH-1.1)).project(cam);const q=x.getImageData((1+v.x)*w/2,(1-v.y)*h/2,1,1).data;assert(q[3]>225,'the exchange can be seen at '+[px,py,q[3]])}
 }
 cam.aspect=390/844
 console.log('whitest',brightest.toFixed(0),'of 255, covered',(100*widest).toFixed(1)+'%')
 assert(brightest<130,'a white flash '+brightest);assert(widest<.12,'the light covers the scene')}
// An iPhone showed a gradient of almost no alpha as a solid white shape. Every
// single frame is looked at: such a fill lives for a few of them only. After
// the cut no light shape is painted at all, only darkness and the tears.
{let paints=0,light=0;const kinds=new WeakSet(),pale=new WeakSet()
 const watched=new Proxy(ctx,{get(o,k){
  if(/^create(Linear|Radial)Gradient$/.test(k))return (...a)=>{const g=o[k](...a),add=g.addColorStop.bind(g);kinds.add(g);g.addColorStop=(q,c)=>{if(Math.max(...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))>90)pale.add(g);add(q,c)};return g}
  if(k==='fill'||k==='fillRect')return (...a)=>{if(kinds.has(fill)){paints++;assert(alpha>=FAINT,'a gradient of alpha '+alpha+' at '+now);if(late&&pale.has(fill))light++}o[k](...a)}
  const v=o[k];return typeof v==='function'?v.bind(o):v},
  set(o,k,v){if(k==='fillStyle')fill=v;if(k==='globalAlpha')alpha=v;o[k]=v;return true}})
 let fill=null,alpha=1,now=0,late=false
 for(let t=0;t<over;t+=1/240){now=t;late=t>=cut;lamentCamera(cam,t,LENGTH,.8,false);gloom(watched,195,422,t,cam,LENGTH,null)}
 assert.equal(light,0,'a light shape over the two')
 late=false;cam.clearViewOffset();cam.position.set(-1,2,7);cam.lookAt(0,1.2,0);cam.updateMatrixWorld()
 for(let t=glowIn;t<glowOut;t+=1/240){now=t;magic(watched,195,422,t,cam,new T.Vector3(1.4,2.2,.3))}
 assert(paints>5000,'nothing was watched '+paints);console.log('gradients',paints,'none fainter than',FAINT)}
for(const t of [cut]){ctx.clearRect(0,0,195,422);lamentCamera(cam,t,LENGTH,.8,false);gloom(ctx,195,422,t,cam,LENGTH,null);assert(cover()>=250,'uncovered change at '+t+' '+cover())}
console.log(Object.fromEntries(Object.entries(low).map(([k,a])=>[k,a.map(x=>+x.toFixed(3))])),'largest step',jump.toFixed(3))
assert.deepEqual([...sets.keys()].sort(),['loser,centaur','loser,human,horse','winner,loser,centaur'].sort())
for(const [k,[a,b]] of Object.entries(low))assert(a>-.035&&b<.05,k+' leaves the ground '+a+' '+b)
assert(jump<.16,'pose jump')
for(let rank=2;rank<7;rank++){const list=score(rank);assert(list.every(([t,k,gain],i)=>(!i||t>=list[i-1][0])&&t<over+1&&gain>0&&gain<=1&&k),'cues of place '+rank);assert.equal(list.filter(c=>/^king/.test(c[1])).length,1)}
assert.equal(new Set([2,3,6].map(r=>JSON.stringify(score(r)))).size,3,'every place is answered in its own way')
assert(sets.get('loser,human,horse')<cut,'only the winner is restored')
// The King and the Wizard stand on the platform, in the picture, and only until the cut.
{await loadActor('King');await loadActor('Wizard');const hosts=await receive(),stage=new T.Scene(),p=new T.Vector3();hosts.show(stage);let far=0,last=null
 for(let t=0;t<cut;t+=.1){
  hosts.show(stage);lament(pair,winner,loser,t,LENGTH,hosts);stage.updateMatrixWorld(true)
  for(const side of [false,true]){cam.aspect=side?844/390:390/844;lamentCamera(cam,t,LENGTH,.7,side);for(const a of hosts.bodies){a.b.Head.getWorldPosition(p).project(cam);assert(Math.abs(p.x)<.95&&Math.abs(p.y)<.95&&p.z<1,'out of the picture '+t)}}
  if(Math.round(t*10)%8===0)for(const a of hosts.bodies){const y=lowest(a)-seat.y;assert(y>-.06&&y<.06,'feet '+y)}
  if(last)assert(last.distanceTo(hosts.staff.tip)<.45,'staff jumps '+t);last=hosts.staff.tip.clone();far=Math.max(far,last.y)
 }
 assert(far>seat.y+1.7);lament(pair,winner,loser,cut+.1,LENGTH,hosts);assert(hosts.bodies.every(a=>!a.group.visible&&!a.group.parent));hosts.dispose()}
console.log('PASS lament')
