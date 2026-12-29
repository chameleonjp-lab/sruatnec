import * as T from '../../vendor/three/three.module.min.js'
import {fetchActor,loadActor,actor,stageMap} from './actor.js'
import {gaitSeconds,travel,endTravel,walkSeconds} from './steps.js'
import {palaceSteps,riser} from './palace.js'
import {giveStaff} from './staff.js'
import {places} from '../world/scenery.js'
import {t as words} from '../words.js'
const {PI,sin,cos,min,max}=Math
const up=(t,start,end)=>T.MathUtils.smoothstep(t,start,end)
const from=.53,to=-.771,depth=.182,angle=1.15
const honour=1.65,arrive=4.55,walk=3.62,invocation=7.62,cast=9.26,spell=9.38,hit=10.03
export const change=11.47,duration=16.5
export const glowIn=7.68,glowOut=14.4
export function flashAt(t){return up(t,10.68,11.24)*(1-up(t,11.72,12.47))}
export function captionAt(t){
 const say=(who,what)=>words('say',words(who),words(what))
 return t<honour?words('won'):t<arrive?say('king','kept'):t<invocation?words('comes'):t<9.94?say('wizard','spell'):t<12.15?words('light'):t<14.55?say('human','free'):words('restored')
}

export const joy=[[.15,'hooray',.75],[.9,'neigh',.55],[honour,'promise',1],[change-1.7,'magic',.9],[11.92,'hooray',1],[12.17,'victory',.8],[12.62,'free',1],[14.57,'neigh',.9]]
// The other winner in the losing ending stays in the stadium.
export function champion(a,t,z){
 a.group.position.set(from,.022,z)
 a.group.rotation.y=PI+.94
 if(t<2.4)a.motion('win',t/2.4)
 else a.motion('idle',(t-2.4)/4.8)
 // Acknowledge the approach, then lean forward to meet the open hand.
 const meet=up(t,3.78,5.21)
 a.b.Neck.rotateY(-.46*(1-up(t,.24,2.53))+.19*meet)
 a.b.Poll.rotateY(.13*meet)
 a.b.Neck.rotateX(.094*meet)
 a.b.Poll.rotateX(-.0444*meet)
 a.b.EarL.rotateZ(.22*meet);a.b.EarR.rotateZ(-.22*meet)
}
const at=job=>Promise.resolve(job())
// Everything below is made of short jobs. `soon` decides when each may run:
// during a race one at a time, in quiet moments, and at once after it.
async function enter(name,renderer,soon){
 // While racing the bytes come first, so that no quiet moment waits for them.
 if(soon!==at)await fetchActor(name)
 await soon(()=>loadActor(name,renderer))
 const a=await soon(()=>actor(0,true,name))
 a.group.visible=false
 await stageMap(renderer,a.mesh.material.map,soon)
 return a
}
// The defeated pair shares the stadium. Keep the cast detached until it is
// on camera. The arrival promise never adds partial results to an active race.
export async function restore(scene,renderer,detached=false,soon=at){
 const bodies=[]
 for(const name of ['Centaur','Horse','Human'])bodies.push(await enter(name,renderer,soon))
 const [centaur,horse,human]=bodies
 function attach(){for(const a of bodies)if(a.group.parent!==scene)scene.add(a.group)}
 if(!detached)attach()
 function hide(){for(const a of bodies){a.group.visible=false;scene.remove(a.group)}}
 function setCoat(color){for(const a of bodies)a.coat(color)}
 function frame(elapsed,z){
  attach()
  let t=elapsed-6.2
  human.group.visible=horse.group.visible=t>=0
  centaur.group.visible=t<0
  if(t<0){
   const gap=endTravel-travel(elapsed/gaitSeconds)
   centaur.group.position.set(to-sin(angle)*gap,.022,z+depth+cos(angle)*gap)
   centaur.group.rotation.y=PI-angle
   if(elapsed<walkSeconds)centaur.motion('approach',elapsed/walkSeconds)
   else centaur.motion('greet',(elapsed-walkSeconds)/3.4)
   return
  }
  // Both recovered bodies have their feet planted from the first visible frame.
  human.group.position.set(.78,.022,z)
  horse.group.position.set(-.71,.022,z+.25)
  human.group.rotation.y=PI+.45
  horse.group.rotation.y=PI-.99
  const cheer=max(0,t-.36)
  human.motion(cheer<3.8?'cheer':'idle',cheer<3.8?cheer/3.8:((cheer-3.8)/4.6)%1)
  horse.motion(cheer<3.8?'bow':'idle',cheer<3.8?cheer/3.8:((cheer-3.8)/4.6)%1)
 }
 return {human,horse,centaur,bodies,hide,setCoat,frame}
}
// The walk and the contact pose share their original stride and placement.
function saluteWinner(a,t,opening){
 a.group.position.set(from,0,0)
 a.group.rotation.y=PI+.94
 if(opening&&t<2.4)a.motion('win',t/2.4)
 else a.motion('idle',((t+2.4)%4.8)/4.8)
 const meet=up(t,3.78,5.21)
 a.b.Neck.rotateY(-.46*(1-up(t,.24,2.53))+.19*meet)
 a.b.Poll.rotateY(.13*meet)
 a.b.Neck.rotateX(.094*meet)
 a.b.Poll.rotateX(-.0444*meet)
 a.b.EarL.rotateZ(.22*meet);a.b.EarR.rotateZ(-.22*meet)
}
function play(a,t,id,start,seconds,period){
 if(t<start)a.motion('idle',(t/period)%1)
 else if(t<start+seconds)a.motion(id,(t-start)/seconds)
 else a.motion('idle',((t-start-seconds)/period)%1)
}
// The King and the Wizard again, for the box behind the finish line. They share
// everything heavy with those of the court, so they come after them.
export async function receive(soon=at){
 const king=await soon(()=>actor(0,true,'King')),wizard=await soon(()=>actor(0,true,'Wizard'))
 const staff=await soon(()=>giveStaff(wizard)),bodies=[king,wizard]
 const put=(a,[x,y,d],turn)=>{a.group.position.set(x,y,-d);a.group.rotation.y=turn;a.group.visible=false}
 put(king,places.king,.1);put(wizard,places.wizard,-.12)
 // t: seconds of the scene, light: when the winner is restored, word: when the King speaks.
 function frame(t,light,word){
  play(king,t,'decree',word-.25,3.8,5.6)
  const s=t-light+change
  play(wizard,s+6.2,'cast',7.55+6.2,4.32,6.2)
  staff.grip(s,up(s,7.66,8.99)*(1-up(s,10.62,11.81)),up(s,9.04,9.77)*(1-up(s,10.47,11.81)))
 }
 function show(scene){for(const a of bodies){if(a.group.parent!==scene)scene.add(a.group);a.group.visible=true}}
 function hide(){for(const a of bodies){a.group.visible=false;a.group.removeFromParent()}}
 function dispose(){hide();for(const a of bodies){a.mesh.skeleton.dispose();a.mesh.material.dispose()}staff.mesh.geometry.dispose();staff.mesh.material.dispose()}
 return {bodies,staff,frame,show,hide,dispose}
}
// The palace needs no download, so it can be built during the count.
export async function buildCourt(renderer,arrival,soon=at){
 const scene=new T.Scene(),work=palaceSteps(scene)
 let step
 do step=await soon(()=>work.next());while(!step.done)
 // The pair comes first: whoever loses needs only those three.
 await arrival
 // These two never appear on the track. Keep the rigs already built by
 // enter() instead of cloning them a second time in the last frame of work.
 const king=await enter('King',renderer,soon)
 const wizard=await enter('Wizard',renderer,soon)
 return soon(()=>makeCourt(scene,king,wizard))
}
// The course and the court share the decoded geometry and textures. Never
// light the race with the spell, or keep rendering the crowd behind the court.
function makeCourt(scene,king,wizard){
 const [centaur,horse,human,winner]=['Centaur','Horse','Human','Ruatnec'].map(name=>actor(0,true,name))
 const staff=giveStaff(wizard)
 const bodies=[king,wizard,centaur,horse,human,winner]
 const light=new T.PointLight(0x72eeff,0,2.9,1.6),sun=new T.PointLight(0xffda73,0,4,1.26)
 scene.add(light,sun)
 sun.position.set(-.12,1.64,-.46)
 for(const a of bodies)scene.add(a.group)
 king.group.position.set(1.62,riser,2.58);king.group.rotation.y=PI+.41
 wizard.group.position.set(-1.78,riser,2.57);wizard.group.rotation.y=PI-.52
 human.group.position.set(.78,0,0);horse.group.position.set(-.71,0,.25)
 human.group.rotation.y=PI+.45;horse.group.rotation.y=PI-.99
 function setCoat(color){for(const a of [centaur,horse,human,winner])a.coat(color)}
 function frame(t){
  const praise=t>=honour&&t<arrive,chant=t>=invocation&&t<cast
  const full=!praise&&!chant,back=t>=change
  king.group.visible=!chant;wizard.group.visible=!praise
  winner.group.visible=full&&!back
  centaur.group.visible=winner.group.visible&&t>=arrive
  horse.group.visible=human.group.visible=full&&back
  play(king,t,'salute',1.32,3.99,5.6)
  const nod=up(t,2.05,2.55)*(1-up(t,2.55,3.18))
  king.b.Head.rotateX(.14*nod+.07)
  king.b.Neck.rotateY(.075*nod)
  if(t>12.08)play(king,t,'decree',12.08,3.8,5.6)
  play(wizard,t,'cast',7.55,4.32,6.2)
  const lift=up(t,7.66,8.99)*(1-up(t,10.62,11.81))
  const point=up(t,9.04,9.77)*(1-up(t,10.47,11.81))
  staff.grip(t,lift,point)
  light.position.copy(staff.tip)
  light.intensity=up(t,glowIn,9.09)*(1.44+.21*sin(t*11))*(1-up(t,10.6,11.45))
  sun.intensity=4.12*up(t,9.76,11.17)*(1-up(t,11.78,13.27))
  if(back){
   const cheer=max(0,t-change-.36)
   play(human,cheer,'cheer',0,3.8,4.6)
   play(horse,cheer,'bow',0,3.8,4.6)
  }else{
   const raw=max(0,t-walk),local=min(raw,5.47)+max(raw-5.47,0)*.19
   saluteWinner(winner,t<arrive?t:local,t<arrive)
   const gap=endTravel-travel(local/gaitSeconds)
   centaur.group.position.set(to-sin(angle)*gap,0,depth+cos(angle)*gap)
   centaur.group.rotation.y=PI-angle
   if(local<walkSeconds)centaur.motion('approach',local/walkSeconds)
   else centaur.motion('greet',(local-walkSeconds)/3.4)
  }
 }
 // Everything that has to reach the GPU, to be shown alone once beforehand.
 const props=scene.children.filter(o=>!o.isLight)
 function only(prop){for(const o of props)o.visible=o===prop}
 function all(){for(const o of props)o.visible=true}
 function dispose(){
  // Race skin and the soft contact-shadow texture are shared with the course.
  const skipMap=new Set([winner.mesh.material.map,winner.soft.material.map])
  const maps=new Set(),mats=new Set(),geos=new Set()
  scene.traverse(o=>{
   if(o.isSkinnedMesh)o.skeleton.dispose()
   else if(o.isMesh)geos.add(o.geometry)
   if(o.material){
    mats.add(o.material)
    if(o.material.map&&!skipMap.has(o.material.map)&&!o.isSkinnedMesh)maps.add(o.material.map)
   }
  })
  for(const m of [...maps,...mats,...geos])m.dispose()
  scene.clear()
 }
 return {scene,props,only,all,king,wizard,staff,centaur,winner,horse,human,frame,setCoat,dispose}
}
// Separate lenses for four cuts. Match screen space to the open area above
// (or beside) the result panel, preserving the scale of the actual actors.
export function ceremonyCamera(cam,t,space=1,side=false){
 let x,y,z,w,h,az,lift,fov=34
 if(t<honour){
  const p=up(t,-.53,2.02)
  x=from+.045;y=1.02+.09*p;z=0;w=2.02-.255*p;h=2.52-.26*p;az=-.129-.031*p;lift=.066
 }else if(t<arrive){
  const p=up(t,1.18,4.83)
  x=1.64;y=1.71+.068*p;z=2.48;w=1.32-.20*p;h=1.48-.21*p;az=-.39+.17*p;lift=-.046
 }else if(t<invocation){
  const p=up(t,arrive-.27,invocation+.08)
  x=-.46+.20*p;y=1.13;z=.19;w=5.35-1.58*p;h=3.05-.27*p;az=-.021-.066*p;lift=.108-.078*p
 }else if(t<cast){
  const p=up(t,invocation-.22,cast+.48)
  x=-1.72+.09*p;y=1.81+.15*p;z=2.36;w=1.59-.20*p;h=1.87-.14*p;az=.30+.21*p;lift=-.045
 }else{
  const p=up(t,cast,11.92),q=up(t,11.54,15.88)
  x=-.19+.13*q;y=1.18+.032*p-.12*q;z=.31-.15*q
  w=4.68+.37*p-.66*q;h=3.24+.15*p-.46*q;az=-.05+.063*p+.021*q;lift=.131+.051*p-.11*q
 }
 const span=max(h/(side?1:space),w/(cam.aspect*(side?.505:1)))
 const dist=span/(2*Math.tan(fov*PI/360))
 cam.fov=fov
 cam.position.set(x+sin(az)*dist,y+lift*dist,z-cos(az)*dist)
 cam.lookAt(x,y,z)
 if(space<1||side)cam.setViewOffset(cam.aspect*1000,1000,side?cam.aspect*239:0,side?0:500*(1-space),cam.aspect*1000,1000)
 else{if(cam.view?.enabled)cam.clearViewOffset();cam.updateProjectionMatrix()}
 cam.updateMatrixWorld()
}
const point=new T.Vector3()
// On an iPhone a gradient painted with next to no alpha came out as a solid
// white shape for a moment. So no gradient fainter than this is painted.
export const FAINT=.01
export function magic(ctx,w,h,t,cam,tip){
 if(t<glowIn||t>glowOut)return
 // All emitters and ribbon paths are in metres. Project them through the
 // same off-centre lens as the staff, including during a device rotation.
 const project=(x,y,z)=>{
  point.set(x,y,z).project(cam)
  return [(1+point.x)*w/2,(1-point.y)*h/2]
 }
 const [sx,sy]=project(tip.x,tip.y,tip.z)
 const [cx,cy]=project(-.13,1.06,-.09)
 const unit=Math.abs(project(-.13,2.06,-.09)[1]-cy)
 const gem=Math.abs(project(tip.x,tip.y-.48,tip.z)[1]-sy)/.48
 const charged=up(t,glowIn,8.99), power=charged*(1-up(t,10.6,11.2))
 const flash=flashAt(t),spread=up(t,hit,11.33),fade=1-up(t,11.8,glowOut)
 const shine=up(t,hit-.1,hit+.23)*fade
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.lineCap='round';ctx.lineJoin='round'
 function halo(x,y,r,k,cool=false){
  if(k<=FAINT||r<.1)return
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffff8')
  g.addColorStop(.19,cool?'#b4fff5d9':'#fffacedd')
  g.addColorStop(.47,cool?'#46e4ff79':'#ffc35395')
  g.addColorStop(1,cool?'#249fff00':'#ff963000')
  ctx.fillStyle=g;ctx.globalAlpha=min(k,1);ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,r,k,color,spin=0){
  if(k<=.003)return
  ctx.globalAlpha=min(k,1);ctx.fillStyle=color;ctx.beginPath()
  for(let i=0;i<8;i++){
   const a=i*.25*PI+spin,l=r*(i%2?.19:1)
   ctx.lineTo(x+cos(a)*l,y+sin(a)*l*1.31)
  }
  ctx.closePath();ctx.fill()
 }
 function stroke(width,col,k){
  if(k<=0)return
  ctx.lineWidth=max(.54,width);ctx.strokeStyle=col;ctx.globalAlpha=min(k,1);ctx.stroke()
 }
 if(power>0){
  halo(sx,sy,gem*(.133+.205*charged+.014*sin(15*t)),power*1.13,true)
  star(sx,sy,gem*(.12+.07*charged),power,'#fffeee',.19*t)
  star(sx,sy,.101*gem,power,'#e3ffff',.19*t+.79)
  for(let i=0;i<28;i++){
   const f=(i*.618+.85*t)%1,a=2.4*i+3*t
   const r=gem*(.04+.24*(1-f))
   star(sx+cos(a)*r,sy+sin(a)*r,r*.06,power*sin(f*PI),i%3?'#a1fcff':'#ffffe0')
  }
 }
 // The leading end reaches the contact between the palm and forehead;
 // the rear of the spell then leaves the jewel, like a travelling pulse.
 if(t>=spell&&t<10.86){
  const cold=1-up(t,10.03,10.86),last=up(t,spell,hit),first=up(t,10.02,10.77)
  const sample=(f,sign)=>{
   const wave=sin(f*PI),spin=17*f-10*t
   return project(tip.x+(.234-tip.x)*f,tip.y+(1.676-tip.y)*f+wave*(.68+sign*.068*sin(spin)),tip.z+(-.15-tip.z)*f+sign*.093*wave*cos(spin))
  }
  for(let sign of [0,-1,1]){
   ctx.beginPath()
   for(let j=0;j<=55;j++){
    const [x,y]=sample(first+(last-first)*j/55,sign)
    if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y)
   }
   if(!sign){
    stroke(unit*.146,'#49ffed',cold*.16)
    stroke(unit*.078,'#8ffff8',cold*.52)
    stroke(unit*.034,'#fffde1',cold)
   }else stroke(unit*.012,sign>0?'#fff3a8':'#cffeff',cold)
  }
  const [x,y]=sample(last,0)
  halo(x,y,.386*unit,cold,true);star(x,y,.115*unit,cold,'#fffdf0',t*.25)
 }
 if(shine>0){
  const [tx,ty]=project(.234,1.676,-.15)
  const x=tx+(cx-tx)*spread,y=ty+(cy-ty)*spread
  const soften=shine*(1-up(t,11.71,12.64))
  halo(x,y,unit*(.42+1.75*spread),soften)
  star(x,y,unit*(.165+.7*spread),soften,'#ffffec',.32*t)
  const reach=up(t,hit,10.76),after=up(t,11.61,13.55)
  for(const d of [-1,1]){
   const body=d===1?.53:-.79,z=d===1?0:.18
   const [u,v]=project(.234+(body-.234)*reach,1.676-.61*reach,z)
   const radius=unit*(.14+reach*.92+.56*spread)
   halo(u,v,radius,soften*.915)
   const ray=soften*spread*.86
   if(ray>FAINT){
    const beam=ctx.createLinearGradient(u-radius*.5,v,u+radius*.5,v)
    beam.addColorStop(0,'#ffdf7000');beam.addColorStop(.5,'#fffacaed');beam.addColorStop(1,'#ffdf7000')
    ctx.globalAlpha=ray;ctx.fillStyle=beam;ctx.fillRect(u-radius*.5,0,radius,h)
   }
   for(let j=0;j<3;j++){
    ctx.beginPath()
    for(let i=0;i<=78;i++){
     const f=i/78,a=6.7*f+4.64*t+2.094*j+d*.8,r=(.57+.17*sin(PI*f)+.34*after)*reach
     const [xx,yy]=project(body+cos(a)*r,1.676+(2.47*f-1.715)*reach+.8*after,z+sin(a)*r)
     if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy)
    }
    stroke(.043*unit,'#ffdb70',soften*reach*.22)
    stroke(unit*(j?.009:.017),j===1?'#ffdc6a':'#fffef0',soften*reach)
   }
  }
  if(flash>FAINT){
   const cover=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(w,h)*.77)
   cover.addColorStop(0,'#fffffa');cover.addColorStop(.42,'#fff3c4');cover.addColorStop(1,'#ffc779')
   ctx.globalAlpha=flash;ctx.fillStyle=cover;ctx.fillRect(0,0,w,h)
  }
  for(let i=0;i<144;i++){
   const f=(i*.618034+(t-hit+1)*(.269+(i%9)*.017))%1,a=i*2.4+t*(i%2?.83:-.9)
   const r=(.14+reach*(1.84-1.32*(i%13)/13))
   const [u,v]=project(-.18+sin(a)*r,1.48+reach*(3.75*f-1.68),.12+r*cos(a)*.71)
   star(u,v,unit*(.005+.015*(i%7)/7+.023*(i%9===0)),shine*reach*sin(PI*f)*(1-flash*.74),i%4?'#fffde2':'#ffbd46',i+t*.7)
  }
 }
 ctx.restore()
}

