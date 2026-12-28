import {loadActor,actor} from './actor.js'
import {MathUtils,Vector3} from '../../vendor/three/three.module.min.js'
import {gaitSeconds,travel,endTravel,walkSeconds} from './steps.js'
const {PI,sin,cos,min,max}=Math
const S=x=>MathUtils.smoothstep(x,0,1)
const up=(t,start,end)=>S((t-start)/(end-start))
const from=.53,to=-.771,depth=.182,angle=1.15
export const change=6.20
export function flashAt(t){return up(t,5.46,6.01)*(1-up(t,6.38,7.15))}
export function captionAt(t){
 return t<1.3?'スロウケンタ、優勝！':t<5?'王様「見事だ！ 約束どおり、元に戻そう」':t<6.7?'金色の光が、体を包む':t<7.3?'光が、消えていく':t<9.4?'人間「戻れた！ 元の姿に、戻れた！」':'人間と馬は、元の姿に戻りました'
}
// Sounds of the scene, as in lament.js. The burst of the magic falls on the change.
export const joy=[[.15,'hooray',.75],[.9,'neigh',.55],[1.3,'promise',1],[change-1.7,'magic',.9],[6.65,'hooray',1],[6.9,'victory',.8],[7.35,'free',1],[9.3,'neigh',.9]]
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
// While a race runs, `busy` says so: then every step of the work waits for some
// frames of the race first, and each body is drawn once behind the camera, so
// that its shader and its buffers are ready before the finish.
export async function restore(scene,renderer,cam=null,busy=()=>false){
 const rest=()=>cam&&busy()?new Promise(go=>setTimeout(go,140)):null
 const bodies=[]
 for(const name of ['Centaur','Horse','Human']){
  await loadActor(name,renderer);await rest()
  const a=actor(0,true,name);a.group.visible=false;bodies.push(a)
  if(cam&&busy()&&renderer.compileAsync){
   try{
    await renderer.compileAsync(a.group,cam,scene);await rest()
    renderer.initTexture(a.mesh.material.map);await rest()
    if(busy()){
     // Submit once, not on every frame of the 140 ms loading interval.
     // Keep the interval as a fallback for pause, context loss or tab hide.
     const after=a.mesh.onAfterRender
     a.mesh.onAfterRender=function(...args){
      a.group.visible=false
      after.apply(this,args)
     }
     try{
      scene.add(a.group);a.group.position.copy(cam.position).y+=60
      a.group.visible=true;await rest()
     }finally{
      a.group.visible=false;a.mesh.onAfterRender=after;scene.remove(a.group)
     }
    }
   }catch{a.group.visible=false}
  }
 }
 // A failed load cannot leave half a cast attached to the active course.
 const [centaur,horse,human]=bodies
 function attach(){for(const a of bodies)if(a.group.parent!==scene)scene.add(a.group)}
 if(!cam)attach()
 function hide(){for(const a of bodies){a.group.visible=false;scene.remove(a.group)}}
 function setCoat(color){for(const a of bodies)a.coat(color)}
 function frame(elapsed,z){
  attach()
  let t=elapsed-change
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
 return {human,horse,centaur,hide,setCoat,frame}
}
// Leave undistorted space for the result card. The camera follows the pair;
// no actor translation or model scale is used to reframe the shot.
export function ceremonyCamera(cam,t,z,space=1,side=false){
 const wide=up(t,.08,1.54),gather=up(t,1.48,4.37),after=up(t,5.92,7.98)
 const x=from-1.28*wide+.37*gather+.34*after
 const h=2.55+.36*wide-.25*gather+.10*after
 const w=2.18+2.76*wide-1.82*gather+.79*after
 const span=max(h/(side?1:space),w/(cam.aspect*(side?.506:1)))
 const dist=span/(2*Math.tan(cam.fov*PI/360))
 const az=-.32*(1-wide)+.07*wide-.17*gather+.21*after
 const mid=.96+.145*wide-.102*after
 cam.position.set(x+sin(az)*dist,mid+.21+.26*wide,z-cos(az)*dist)
 cam.lookAt(x,mid,z+.12*wide)
 if(space<1||side)cam.setViewOffset(cam.aspect*1000,1000,side?cam.aspect*239:0,side?0:500*(1-space),cam.aspect*1000,1000)
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.updateMatrixWorld()
}
const point=new Vector3()
export function magic(ctx,w,h,t,cam,z){
 if(t<5.08||t>8.42)return
 const project=(x,y,offset)=>{point.set(x,y,z+offset).project(cam);return [(1+point.x)*w/2,(1-point.y)*h/2]}
 const [tx,ty]=project(.234,1.676,-.15)
 const [cx,cy]=project(-.16,1.08,.09)
 const unit=Math.abs(project(-.16,2.08,.09)[1]-cy)
 const flash=flashAt(t),birth=up(t,5.08,5.42),spread=up(t,5.22,6.08),fade=1-up(t,6.38,8.42)
 const x=tx+(cx-tx)*spread,y=ty+(cy-ty)*spread
 ctx.save();ctx.globalCompositeOperation='source-over'
 const fill=(gx,gy,r,alpha,core,edge)=>{
  if(alpha<=0)return
  const g=ctx.createRadialGradient(gx,gy,0,gx,gy,r)
  g.addColorStop(0,core);g.addColorStop(.29,'#fff6c9e5');g.addColorStop(.62,'#ffcc6184');g.addColorStop(1,edge)
  ctx.fillStyle=g;ctx.globalAlpha=alpha;ctx.fillRect(gx-r,gy-r,2*r,2*r)
 }
 // A single glint at the outstretched hand opens into two luminous streams.
 const shine=birth*fade
 const r=unit*(.07+.22*birth+1.64*spread)
 fill(x,y,r,shine,'#fffef2','#ffae2300')
 for(let j=0;j<2;j++){
  const [mx,my]=project(j?.54:-.78,1.02,j?0:.18)
  const u=tx+(mx-tx)*spread
  const v=ty+(my-ty)*spread
  fill(u,v,unit*(.29+1.36*spread),shine*spread*.82,'#fffff2','#ffc84000')
  ctx.globalAlpha=shine*spread*.68
  const beam=ctx.createLinearGradient(u-unit*.63,v,u+unit*.63,v)
  beam.addColorStop(0,'#ffbe4400');beam.addColorStop(.5,'#fff8d1ad');beam.addColorStop(1,'#ffbe4400')
  ctx.fillStyle=beam;ctx.fillRect(u-unit*.63,0,1.26*unit,h)
  for(let i=0;i<3;i++){
   ctx.beginPath()
   const q=(t-5.4)*1.78+j*PI+i*PI*.667
   for(let k=0;k<=55;k++){
    const f=k/55,spin=q+f*4.5
    const ax=u+unit*spread*(.63+.22*sin(f*PI))*cos(spin)
    const ay=v+unit*spread*(.99-f*2.1+.09*sin(spin))
    if(k)ctx.lineTo(ax,ay);else ctx.moveTo(ax,ay)
   }
   ctx.globalAlpha=shine*spread*.8;ctx.lineWidth=unit*(i===0?.012:.006)
   ctx.strokeStyle=i===1?'#ffc65f':'#fffdd8';ctx.stroke()
  }
 }
 // Solid coverage across the entire frame for 370 ms, including on slow devices.
 if(flash>0){
  const cover=ctx.createRadialGradient(x,y,0,x,y,Math.hypot(w,h)*.75)
  cover.addColorStop(0,'#fffff7');cover.addColorStop(.4,'#fff4cb');cover.addColorStop(1,'#ffcf78')
  ctx.globalAlpha=flash;ctx.fillStyle=cover;ctx.fillRect(0,0,w,h)
 }
 for(let i=0;i<112;i++){
  const v=(i*.618034+(t-5.08)*(.28+(i%9)*.018))%1,b=i*2.4+t*(i%2?.81:-.91)
  const a=unit*(.085*birth+spread*(1.83-.92*(i%13)/13))
  const xx=x+sin(b)*a, yy=y+a*(1.1-2.34*v)
  const radius=unit*(.003+.012*(i%7)/7+.01*(i%12===0))
  ctx.globalAlpha=shine*(.14+.86*sin(PI*v))*(1-flash*.72)
  ctx.fillStyle=i%4?'#fffcd9':'#ffc65b'
  ctx.beginPath()
  for(let k=0;k<8;k++){
   const s=k%2?.3:1,f=k*PI*.25
   ctx.lineTo(xx+cos(f)*radius*s,yy+sin(f)*radius*s*1.58)
  }
  ctx.closePath();ctx.fill()
 }
 ctx.restore()
}
