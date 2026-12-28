import * as T from '../../vendor/three/three.module.min.js'
import {SECTION,LENGTH,course} from './circuit.js'
// Dust, water, splinters and leaves. A fixed ring of little blocks with its own
// random numbers: the oldest one is reused, nothing is allocated in a race.
const {PI,sin,cos,max,min,floor}=Math
const dust=[0xd9ab80,0xd6aa6c,0xb08a63,0xe5c598,0xdcb795,0xd2a578,0xd2947a,0xcfa07a,0xdcbf9b,0xd8a87a]
const kinds={
 //      count, side speed, up, gravity, size, life, stretch
 dust:[5,.7,.8,1.2,.085,.5],land:[14,1.8,1.2,2.6,.1,.6],water:[15,1.3,3.3,9.5,.085,.62],chips:[17,2.2,3.4,9.5,.13,.95],
 leaf:[16,1.7,2.6,3.6,.12,1.3],spark:[11,2.5,2.3,7,.06,.42],rumble:[7,.8,1.1,2,.17,.7],confetti:[26,2.6,4.6,2.4,.1,2.6]
}
const party=[0xe45a45,0xf6c750,0x3aa38f,0xfff3d2,0x5b7fc0,0xb8639a]
export function sparks(scene,soft){
 const N=soft?44:230,mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),N)
 mesh.setColorAt(0,new T.Color());mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.count=0;scene.add(mesh)
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?.35:1
 const F=14,p=new Float32Array(N*F),pen=new T.Object3D(),tone=new T.Color()
 let head=0,seed=20011,drift=0,alive=0
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function put(x,y,d,vx,vy,vd,g,size,life,color,flat=0){
  const i=head*F;head=(head+1)%N;if(p[i+8]<=0)alive++
  p[i]=x;p[i+1]=y;p[i+2]=d;p[i+3]=vx;p[i+4]=vy;p[i+5]=vd;p[i+6]=g;p[i+7]=size;p[i+8]=p[i+9]=life;p[i+10]=color;p[i+11]=rand()*6.28;p[i+12]=(rand()-.5)*13;p[i+13]=flat
 }
 function burst(kind,x,d,power=1,speed=0,y=.06,tint){
  const [n,side,up,g,size,life]=kinds[kind],zone=max(0,min(9,floor(d/SECTION))),count=max(1,Math.round(n*power*calm*(soft?.4:1)))
  for(let j=0;j<count;j++){
   const a=rand()*2*PI,r=.4+.6*rand()
   const c=tint??(kind==='water'?(j%3?0xd6f6f4:0x66bfcb):kind==='leaf'?(j%2?0x6f9a49:0x44713a):kind==='chips'?(j%3?0xb37846:0xf2e0b8):kind==='spark'?(j%2?0xffe48a:0xffffff):kind==='confetti'?party[j%6]:dust[zone])
   put(x+cos(a)*.16,y+rand()*.12,d+sin(a)*.16,cos(a)*side*r,up*(.35+.65*rand()),sin(a)*side*r*.7+speed*.45,g,size*(.6+.8*rand()),life*(.65+.5*rand()),c,kind==='chips'||kind==='leaf'||kind==='confetti'?1:0)
  }
 }
 // What came off a fence depends on the fence.
 function strike(id,x,d,speed){
  const o=course[id-1],leafy=id===2||id===25||id===24||id===28,k=o.section
  burst(leafy?'leaf':'chips',x,d,1,speed,.5,!leafy&&(k===3||k===4||k===6)?0xcab99e:undefined);burst('land',x,d,.6,speed)
 }
 // Leaves, spray, embers and confetti that belong to the place itself.
 function ambient(distance,dt){
  if(soft)return
  const zone=max(0,min(9,floor(distance/SECTION))),rate=[0,3,9,5,1,4,7,7,6,distance>LENGTH-70?34:3][zone]*calm
  drift=min(3,drift+dt*rate)
  while(drift>=1){
   drift--;const x=(rand()-.5)*11,d=distance+3+rand()*22
   if(zone===2)put(x,5+rand()*2,d,(rand()-.5)*.8,-.5,-.3,.35,.11,4,rand()>.5?0x8fb052:0xd2b04c,2)
   else if(zone===1)put(x,.6+rand()*2,d,.9,.15,0,-.02,.05,3,0xfbe7a6,2)
   else if(zone===3||zone===5)put(x<0?-4.4-rand():4.4+rand(),.1,d,(rand()-.5)*.6,1.7+rand(),0,4.4,.06,.9,0xe6fbf8)
   else if(zone===6)put(-7,.3+rand()*3,d,3.4+rand()*2,.25,0,.1,.07,3.4,0xe9b27f,2)
   else if(zone===9&&distance>LENGTH-70)put(x,7+rand()*2,d,(rand()-.5)*1.1,-.7,0,.75,.1,4.6,party[floor(rand()*6)],2)
   else if(zone>=7)put(x<0?-4.6-rand()*2:4.6+rand()*2,1.6,d,(rand()-.5)*.5,1.1+rand(),0,-.4,.05,2.1,zone===8?0xa9f3f0:0xffc264)
  }
 }
 function live(dt,eye){
  if(!alive){if(mesh.visible){mesh.visible=false;mesh.count=0}return}
  let n=0
  for(let i=0;i<N*F;i+=F){
   if(p[i+8]<=0)continue
   p[i+8]-=dt
   if(p[i+8]<=0){alive--;continue}
   p[i+4]-=p[i+6]*dt;p[i]+=p[i+3]*dt;p[i+1]+=p[i+4]*dt;p[i+2]+=p[i+5]*dt;p[i+11]+=p[i+12]*dt*(p[i+13]===2?.35:1)
   if(p[i+1]<.03){p[i+1]=.03;p[i+4]*=-.32;p[i+3]*=.6;p[i+5]*=.6;p[i+12]*=.5}
   // Never let a crumb fill the picture right in front of the lens.
   if(eye-p[i+2]>-1.1)continue
   const u=p[i+8]/p[i+9],grow=min(1,(1-u)*9)*min(1,u*2.4),s=p[i+7]*grow,q=p[i+11]
   pen.position.set(p[i]+(p[i+13]===2?.3*sin(q):0),p[i+1],-p[i+2]);pen.rotation.set(q,q*.7,q*1.3)
   pen.scale.set(p[i+13]?s*1.5:s,p[i+13]?s*.34:s,s);pen.updateMatrix()
   mesh.setMatrixAt(n,pen.matrix);mesh.setColorAt(n++,tone.setHex(p[i+10]))
  }
  mesh.count=n;mesh.visible=n>0
  for(const a of [mesh.instanceMatrix,mesh.instanceColor]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 }
 function clear(){p.fill(0);alive=drift=0;mesh.count=0;mesh.visible=false}
 return {burst,strike,ambient,live,clear,mesh,get alive(){return alive}}
}
