import * as T from '../../vendor/three/three.module.min.js'
import {FLIGHT} from '../race/carrots.js'
// Draws the carrots of a race: on the ground, in the air after a kick, and on
// the way to a mouth. Reads the race, never changes it.
const {PI,sin,min,max}=Math
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
export function patch(scene,soft){
 const N=soft?8:14,meshes=[],pen=new T.Object3D(),hub=new T.Matrix4(),part=new T.Matrix4(),turn=new T.Euler(),spot=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3()
 // The CPU renderer takes the colour of each copy, never that of the material.
 const add=(geometry,material,n,c)=>{const m=new T.InstancedMesh(geometry,material,n),tone=new T.Color(c);for(let i=0;i<n;i++)m.setColorAt(i,tone);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.count=0;scene.add(m);meshes.push(m);return m}
 const root=add(new T.CylinderGeometry(.15,.022,.74,soft?6:9),new T.MeshLambertMaterial({emissive:soft?0:0x5a1c00}),N,0xff7a1c)
 const leaf=add(new T.ConeGeometry(.06,.36,4),new T.MeshLambertMaterial({emissive:soft?0:0x0c2a06}),N*3,0x4fae3a)
 const mark=add(new T.RingGeometry(.4,.48,soft?14:28),new T.MeshBasicMaterial({side:T.DoubleSide}),N,0xffb648)
 // Three leaves in the crown of the root.
 const crown=[-1,0,1].map(i=>{pen.position.set(i*.075,.52,i===0?-.04:.03);pen.rotation.set(i===0?-.25:.15,0,-i*.42);pen.updateMatrix();return pen.matrix.clone()})
 function show(game,from,to,time,on){
  let n=0,rings=0
  // Where it lies, or where it is about to come down.
  const ring=(x,d,s)=>{pen.position.set(x,.034,-d);pen.rotation.set(-PI/2,0,0);pen.scale.setScalar(s);pen.updateMatrix();mark.setMatrixAt(rings++,pen.matrix)}
  if(on)for(const c of game.carrots){
   if(n===N)break
   if(c.state==='gone'||c.d<from||c.d>to)continue
   let x=c.x,d=c.d,y=.17,s=1
   // Lying across the lane, with a small hop now and then.
   const beat=max(0,sin(time*2.6+c.id*1.7)),tilt=[.12*beat,.35+.25*sin(c.id*2.3),PI/2-.16-.2*beat]
   y+=.1*beat
   if(c.state==='fly'){
    const u=min(1,c.t/c.span);x=c.fx+(c.x-c.fx)*u;d=c.fd+(c.d-c.fd)*u;y=.17+4.4*max(.6,c.span/FLIGHT)*u*(1-u);tilt[0]=u*4*PI;tilt[2]=PI/2-.16+u*2*PI
    ring(c.x,c.d,.6+.4*u)
   }else if(c.state==='eaten'){
    const r=game.list[c.by],u=c.t/.42,k=smooth(u*1.7);x=c.x+(r.x-c.x)*k;d=r.d+.2+.34*k;y=.17+1.5*k;s=1-.94*smooth(u*1.9-.85);tilt[2]=PI/2*(1-k)+2.5*k
   }else ring(x,d,1+.07*sin(time*4+c.id))
   hub.compose(spot.set(x,y,-d),q.setFromEuler(turn.set(...tilt)),size.setScalar(s))
   root.setMatrixAt(n,hub);for(let i=0;i<3;i++)leaf.setMatrixAt(n*3+i,part.multiplyMatrices(hub,crown[i]))
   n++
  }
  root.count=n;leaf.count=n*3;mark.count=rings
  for(const m of meshes){m.visible=m.count>0;if(m.count){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true}}
 }
 return {show,meshes,capacity:N}
}
