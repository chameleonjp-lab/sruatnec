import * as T from '../../vendor/three/three.module.min.js'
import {SECTION,LENGTH} from './circuit.js'
import {clouds} from './sky.js'
// One day, from the first practice ground to the evening of the home stadium.
// Haze, sky, sunlight and far hills of each section, mixed over 36 metres.
const {min,max,floor,round,PI,sin,cos,abs}=Math
//  haze, top of the sky, sky light, bounce, sun, light levels (sky, sun), hill height, hill tint, how much sky is repainted
const days=[
 [0xc7dacb,0x2f6a6a,0xfff6e3,0xf4d1a8,0xffedd0,1.96,2.14,.8,0x5f8f86,0],
 [0xf3dfb4,0x7fb0b0,0xfff3d6,0xf2cc8c,0xffe3ac,1.9,2.4,.55,0x9aa66c,.86],
 [0xb4cda0,0x3b6a4c,0xeaf6d2,0xb9b57e,0xf6f0b4,1.85,1.85,.5,0x4f7a54,.9],
 [0xc0e2e6,0x2f82ad,0xf0fbff,0xcfd9c4,0xfff4dc,2,2.2,1.05,0x6ea1ad,.9],
 [0xefdfc8,0x5b97b8,0xfff8ea,0xf0d2ac,0xfff0d2,2.05,2.3,.8,0xb09a8a,.9],
 [0xaedbe0,0x1f6d9b,0xf0fbff,0xc7d6cc,0xfff2d4,2,2.25,.22,0x5d9cae,.9],
 [0xf2bd8e,0xb0634c,0xffe9cf,0xeba273,0xffd29a,1.85,2.4,1.9,0xb9694e,.92],
 [0xdfb98f,0x72586a,0xffead0,0xdca77c,0xffd6a0,1.8,2.15,.7,0x96706a,.92],
 [0xa595bb,0x2c2856,0xdcd6ff,0xb59ab4,0xffd7b8,1.62,1.75,1.25,0x5c4f86,.95],
 [0xf4cb97,0x44608c,0xffecd2,0xf0c08e,0xffd9a2,1.95,2.35,.75,0xa87f76,.94]
].map(r=>({haze:new T.Color(r[0]),top:new T.Color(r[1]),sky:new T.Color(r[2]),bounce:new T.Color(r[3]),sun:new T.Color(r[4]),a:r[5],b:r[6],hill:r[7],tint:new T.Color(r[8]),paint:r[9]}))
const dusk=[0x101a34,0x070c1e,0x8fa6e0,0x2c3560,0xa9bcf0].map(c=>new T.Color(c))
const css=(c,a)=>{const h=c.getHex();return 'rgba('+(h>>16)+','+(h>>8&255)+','+(h&255)+','+a.toFixed(2)+')'}
export function mood(scene,lights,soft,sky){
 const now={haze:new T.Color(),top:new T.Color(),tint:new T.Color(),hill:1,paint:0,night:0,stars:0,zone:0,a:1,b:1},mix=new T.Color()
 let key=null,last=-1
 const far=[],deck=soft?null:clouds(scene)
 if(!soft){
  for(const [z,hill,seed] of [[101,9,3],[93,5.2,17]]){
   // A jagged ribbon. Its foot lies below the horizon.
   const pos=[],index=[],n=72
   for(let i=0;i<=n;i++){
    const x=(i/n-.5)*250,h=hill*(.42+.3*sin(i*.37+seed)+.22*sin(i*.83+seed*2)+.13*abs(sin(i*1.9+seed)))
    pos.push(x,-6,0,x,max(.4,h),0);if(i<n)index.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)
   }
   add(pos,index,z)
  }
  // The home citadel stands at the end of the road and comes closer all day.
  const pos=[],index=[],quad=(x0,y0,x1,y1,x2,y2,x3,y3)=>{const k=pos.length/3;pos.push(x0,y0,0,x1,y1,0,x2,y2,0,x3,y3,0);index.push(k,k+1,k+2,k,k+2,k+3)}
  quad(-13,-6,13,-6,6.2,3.4,-6.4,3);quad(-5.2,3,5.2,3,5,3.6,-5,3.6);quad(-4.7,6.2,4.7,6.2,4.7,6.8,-4.7,6.8);quad(-5.1,6.8,5.1,6.8,.05,8.7,-.05,8.7)
  for(let i=0;i<7;i++)quad(-4.5+i*1.4,3.5,-3.9+i*1.4,3.5,-3.9+i*1.4,6.3,-4.5+i*1.4,6.3)
  add(pos,index,90)
 }
 function add(pos,index,z){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({fog:false,side:T.DoubleSide,depthWrite:false}))
  m.frustumCulled=false;m.renderOrder=-10+far.length;m.userData.z=z;scene.add(m);far.push(m)
 }
 function at(distance){
  const d=max(0,min(LENGTH-1,distance)),zone=floor(d/SECTION),into=d-zone*SECTION
  const f=zone?min(1,into/36):1,u=f*f*(3-2*f),a=days[max(0,zone-1)],b=days[zone]
  const blend=(k,to)=>to.copy(a[k]).lerp(b[k],u),n=k=>a[k]+(b[k]-a[k])*u
  now.stars=(zone===8?u:zone===9?1-u:0);now.zone=d/SECTION
  blend('haze',now.haze);blend('top',now.top);blend('tint',now.tint);now.hill=n('hill');now.paint=n('paint')
  if(scene.fog)scene.fog.color.copy(now.haze)
  blend('sky',lights.sky.color);blend('bounce',lights.sky.groundColor);blend('sun',lights.sun.color);now.a=n('a');now.b=n('b')
  if(now.night>0){
   // After a lost race the light leaves the place, not only the picture.
   const k=now.night;now.haze.lerp(dusk[0],.93*k);now.top.lerp(dusk[1],.95*k);now.tint.lerp(dusk[1],k);if(scene.fog)scene.fog.color.copy(now.haze)
   lights.sky.color.lerp(dusk[2],k);lights.sky.groundColor.lerp(dusk[3],k);lights.sun.color.lerp(dusk[4],k);now.a*=1-.60*k;now.b*=1-.36*k
  }
  lights.sky.intensity=now.a;lights.sun.intensity=now.b
 }
 // `horizon` is the height of the horizon on the page, 0 at the top.
 function show(distance,x,visible,horizon=.36,night=0,dt=0){
  if(soft)return
  const dark=round(night*40)/40,block=(visible?round(distance):-9)+dark*1e5
  if(block!==last){last=block;now.night=dark;at(visible?distance:0)}
  for(const m of far)m.visible=visible&&distance<LENGTH-SECTION+10
  deck.show(visible,x,distance,now,dt)
  if(visible){
   const near=min(1,distance/(LENGTH-SECTION))
   far.forEach((m,i)=>{
    m.position.set(i===2?x*.86:x*.94-distance*(i?.006:.003),0,-distance-m.userData.z)
    if(i<2)m.scale.y=now.hill
    else{m.position.y=-1.5+2.4*near;m.scale.setScalar(.55+.6*near)}
    m.material.color.copy(now.haze).lerp(i===2?mix.copy(now.tint).lerp(now.top,.2):now.tint,i===2?.5:.24+.18*i)
   })
  }
  const next=visible?last+'/'+horizon.toFixed(2):''
  if(sky&&next!==key){
   key=next;sky.hidden=!visible||now.paint<.02
   if(!sky.hidden){const p=100*horizon,m=mix.copy(now.top).lerp(now.haze,.5);sky.style.background='linear-gradient('+css(now.top,now.paint)+' 0,'+css(m,now.paint)+' '+(p*.55).toFixed(1)+'%,'+css(now.haze,1)+' '+p.toFixed(1)+'%)'}
  }
 }
 return {show,now,far,deck}
}
