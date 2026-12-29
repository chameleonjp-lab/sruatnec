// The scene after a lost race: the right bodies at the right time, bodies on
// the ground, no pose jump, the cut only behind a full cover, sounds once. The
// losers never get their old bodies back, not even for a moment.
import assert from 'node:assert/strict'
import {T,actor,loadActor,createCanvas} from './headless.mjs'
import {lament,lamentCamera,lamentCaption,gloom,score,nightAt,cut,fall,over} from '../dist/js/actors/lament.js'
import {seat} from '../dist/js/world/scenery.js'
import {restore,receive} from '../dist/js/actors/celebrate.js'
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
