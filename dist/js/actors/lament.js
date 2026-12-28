import {MathUtils,Quaternion,Euler,Vector3} from '../../vendor/three/three.module.min.js'
import {champion} from './celebrate.js'
import {seat} from '../world/scenery.js'
import {gaitSeconds,travel,endTravel,walkSeconds} from './steps.js'
// Not first. The King keeps his word to the winner alone. The same meeting, the
// same outstretched hand: the light is born, shows both halves what they were,
// and goes out. Drawn after a race, never read by it.
const {PI,sin,cos,min,max,abs}=Math,rad=PI/180
const S=x=>MathUtils.smoothstep(x,0,1),up=(t,a,b)=>S((t-a)/(b-a)),hump=(t,a,b,c,d)=>up(t,a,b)*(1-up(t,c,d))
// Seconds. A: over the loser's shoulder. B: the two of them.
// The King needs his time: scene A lasts as long as his two sentences.
export const cut=9.1,touch=11.8,dream=13.2,wake=15.2,fall=15.9,embrace=21.4,rise=23.4,over=29.6
const WIN=1.9
export const verdict=rank=>rank===2?'惜しい！ 残念だったな':rank<6?'悪くない。面白かったぞ':'ははは！ 転ぶ姿も面白かったぞ'
// How far the light has left the stadium.
export const nightAt=t=>t<cut?0:.62+.38*up(t,wake,fall+.8)-.5*hump(t,dream-.2,dream+.2,wake-.5,wake+.2)
export function lamentCaption(t,rank,name){
 return t<WIN?name+'だけが、王様に呼ばれた':t<2.4?name+'は、元に戻った':t<5.7?'王様「'+verdict(rank)+'」':t<cut?'王様「だが、約束は1位だけだ」'
  :t<touch-.2?'それでも、そっと手を伸ばす':t<dream?'小さな光が、灯った':t<wake?'……戻れた？':t<fall+.4?'光は、消えた'
  :t<19.2?'人間「どうして……どうして戻れない」':t<embrace+1.1?'馬「ヒィィン……」':t<rise+3.2?'人間「ふたりで、帰りたかった……」':'まだ、元には戻れない'
}
// Sounds of the scene, each given once: when, what, how loud. The public of a
// second place sighs, that of a sixth laughs. A name of music starts the music.
export const score=rank=>[
 ...(rank===2?[[.1,'groan',.9]]:rank<6?[[.1,'cheer',.4]]:[[.1,'hush',.7]]),
 [.5,'pant',.8],[1.2,'magic',.35],[WIN-.1,'hooray',.5],
 [2.35,rank===2?'king2':rank<6?'king3':'king6',1],[3.7,'pant',.55],
 ...(rank===6?[[4.6,'laugh',.85]]:rank>2?[[4.7,'laugh',.3]]:[]),
 [5.75,'rule',1],[cut-1.3,'hush',.55],
 [touch-.1,'fizzle',.75],[wake+.35,'clunk',.16],[fall-.3,'dirge',.75],[fall+.45,'why',1],[fall+2.9,'sob',.6],
 [19.2,'lament',1],[embrace+1.2,'home',1],[rise+3.3,'sob',.7],[rise+5,'lament',.22]
]
const q=new Quaternion(),e=new Euler(),v=new Vector3()
// Blend named joints towards angles in degrees, on top of the sampled clip.
function bend(a,w,table){
 if(w<=0)return
 for(const k in table){const [x=0,y=0,z=0]=table[k];q.setFromEuler(e.set(x*rad,y*rad,z*rad,'YXZ'));a.b[k].quaternion.slerp(q,min(1,w))}
}
// A point of a joint in the space of its own body.
const at=(a,k,x,y,z,to)=>{to.set(x,y,z);for(let o=a.b[k];o&&o!==a.group;o=o.parent)to.applyQuaternion(o.quaternion).add(o.position);return to}
const spot=new Vector3(),soles=[new Vector3(),new Vector3()]
// Height of the lowest real vertex of the named joints. The skin of these parts
// is read once per body and kept in the space of its joint.
const skins=new WeakMap(),turn=new Quaternion()
function lowest(a,names){
 let skin=skins.get(a)
 if(!skin){
  skins.set(a,skin={});const m=a.mesh,{position:p,skinIndex:j,skinWeight:w}=m.geometry.attributes,bones=m.skeleton.bones
  for(let i=0;i<p.count;i++){
   let k=0;for(let n=1;n<4;n++)if(w.getComponent(i,n)>w.getComponent(i,k))k=n
   const b=j.getComponent(i,k),name=bones[b].name
   if(!names.includes(name.slice(0,-1)))continue
   v.fromBufferAttribute(p,i).applyMatrix4(m.skeleton.boneInverses[b]);(skin[name]??=[]).push(v.x,v.y,v.z)
  }
  // Keep the outside of each part: the extremes in 48 directions of the side view.
  for(const name in skin){const all=skin[name],keep=new Set();for(let n=0;n<48;n++){const c=cos(n*PI/24),d=sin(n*PI/24);let best=0,top=-9;for(let i=0;i<all.length;i+=3){const f=all[i+1]*c+all[i+2]*d;if(f>top){top=f;best=i}}keep.add(best)}skin[name]=[...keep].flatMap(i=>all.slice(i,i+3))}
 }
 let y=9
 for(const name in skin){
  turn.identity();for(let o=a.b[name];o&&o!==a.group;o=o.parent)turn.premultiply(o.quaternion)
  const base=at(a,name,0,0,0,spot).y,list=skin[name]
  for(let i=0;i<list.length;i+=3)y=min(y,base+v.set(list[i],list[i+1],list[i+2]).applyQuaternion(turn).y)
 }
 return y-.001
}
// Bend a hind leg so that its hoof stays where it stood. Side view is enough:
// both joints of the model turn about one axis only.
function plant(a,k,target,pitch){
 const [hip,knee,hoof]=['Rear','JointRear','Hind'].map(n=>a.b[n+k]),h=at(a,'Rear'+k,0,0,0,spot)
 const y=target.y-h.y,z=target.z-h.z,A=Math.hypot(knee.position.y,knee.position.z),B=Math.hypot(hoof.position.y,hoof.position.z),l=min(A+B-.0004,Math.hypot(y,z))
 // Angles from straight down, positive backwards, like a turn about x.
 const line=Math.atan2(-z,-y),open=Math.acos(max(-1,min(1,(A*A+l*l-B*B)/(2*A*l)))),shut=Math.acos(max(-1,min(1,(B*B+l*l-A*A)/(2*B*l))))
 const one=line+open-Math.atan2(-knee.position.z,-knee.position.y),two=line-shut-Math.atan2(-hoof.position.z,-hoof.position.y)
 hip.quaternion.setFromEuler(e.set(one-pitch,0,0));knee.quaternion.setFromEuler(e.set(two-one,0,0));hoof.quaternion.setFromEuler(e.set(-two,0,0))
}
// Bare knees on the ground, weight on the heels, horse's neck above.
const kneel={Root:[8,0,0],ThighL:[-54,6,4],ThighR:[-54,-6,-4],ShinL:[137,0,0],ShinR:[137,0,0],FootL:[62,0,0],FootR:[62,0,0],ToeL:[8],ToeR:[8],KneeL:[60],KneeR:[60],ClothL:[-27],ClothR:[-27]}
const KNEE=.335
// Forelegs folded, hindquarters still standing.
const PITCH=28
const bow={Root:[PITCH,0,0],FrontL:[-13,0,0],FrontR:[-39,0,0],JointFrontL:[67],JointFrontR:[91],FootL:[34],FootR:[34],Tail:[-14],Switch:[6]}
const FORE=['JointFront','Foot']
const LEG=['Knee','Shin','Foot','Toe']
export function mourner(a,t,z){
 const s=t-cut,down=up(t,fall,fall+1.25),cry=hump(t,19,19.7,20.6,21.5),hold=up(t,embrace,embrace+1.1),pant=sin(t*2.6),sob=sin(t*7.2)*hump(t,fall+1,fall+1.6,rise+2,over)
 const hope=hump(t,touch-.4,touch+.3,wake+.1,fall)
 a.group.position.set(.53,.022,z);a.group.rotation.y=PI+.94
 a.motion('tired',(max(0,s)/3.6)%1,1)
 // Look up while the hand comes near, sink when it stays dark.
 bend(a,hope*.8,{Neck:[4,8],Poll:[2,6],Head:[-2]})
 if(down>0){
  // Knees give way a moment before the neck does.
  const give=up(t,fall,fall+.85)
  bend(a,give,kneel);a.b.Root.position.lerp(v.set(0,KNEE,.02),give)
  a.b.Root.position.y+=.05*hump(t,fall+.75,fall+.85,fall+.9,fall+1.15)
  const low=lowest(a,LEG);a.b.Root.position.y-=low<0?low:max(0,low-.024)
  bend(a,up(t,fall+.3,fall+1.5),{Neck:[24+1.6*sob+pant,0,0],Poll:[27+pant,0,0],Head:[30+2*sob,0,3],EarL:[-38,0,-16],EarR:[-38,0,16],LidL:[],LidR:[]})
  bend(a,cry,{Root:[0,0,0],Neck:[-15,4,0],Poll:[-20,3,0],Head:[-34+3*sin(t*17),0,0],Jaw:[17+4*sin(t*13)]})
  bend(a,hold,{Neck:[20+1.4*sob,20,-4],Poll:[24,12,-6],Head:[32+2*sob,8,-10],Jaw:[3]})
  // The thighs hang from the hips; keep the knees down while the back moves.
  if(cry>0)bend(a,cry,{ThighL:[-46,6,4],ThighR:[-46,-6,-4]})
  close(a,max(.62*up(t,fall+.4,fall+1.4),hold,cry))
 }
 shade(a,.66)
}
function close(a,w){for(const k of ['L','R']){const s=k==='L'?1:-1;q.setFromAxisAngle(v.set(cos(1.025),0,-s*sin(1.025)),1.45*w);a.b['Lid'+k].quaternion.copy(q)}}
function shade(a,o){a.soft.material.opacity=o}
export function comforter(a,t,z){
 // Arrive on the last steps of the reunion walk, then the same greeting.
 const clock=t-cut+walkSeconds-(touch-cut-1.25),angle=1.15,gap=endTravel-travel(min(clock,walkSeconds)/gaitSeconds)
 a.group.position.set(-.771-sin(angle)*gap,.022,z+.182+cos(angle)*gap);a.group.rotation.y=PI-angle
 if(clock<walkSeconds)a.motion('approach',max(0,clock)/walkSeconds)
 else a.motion('greet',min(.62,(clock-walkSeconds)/3.4))
 const sink=up(t,fall+.35,fall+1.9),face=hump(t,fall+.2,fall+1.5,embrace-.5,embrace+.7),hold=up(t,embrace-.3,embrace+1.1)
 const sob=sin(t*8.4)*hump(t,fall+1.4,fall+2,rise+3,over),b=sin(t*2.2)
 if(sink>0){
  ['L','R'].forEach((k,i)=>at(a,'Hind'+k,0,0,0,soles[i]))
  bend(a,sink,bow)
  // The knees fold ahead of the body, so the hooves clear the ground.
  const fold=up(t,fall+.25,fall+1.2);bend(a,fold,{JointFrontL:bow.JointFrontL,JointFrontR:bow.JointFrontR})
  const c=cos(PITCH*rad),n=sin(PITCH*rad)
  a.b.Root.position.lerp(v.set(0,1.008-.588*n+.009*c,-.55+.588*c+.009*n),sink)
  // The forelegs carry the weight: whatever is lowest touches the ground.
  a.b.Root.position.y-=lowest(a,FORE);['L','R'].forEach((k,i)=>plant(a,k,soles[i],2*Math.atan2(a.b.Root.quaternion.x,a.b.Root.quaternion.w)))
 }
 // Both hands before the face, shoulders shaking.
 bend(a,face,{Spine:[8+b],Chest:[11+2.2*sob],Neck:[14],Head:[19+1.5*sob],ArmL:[-62,-26,-20],ArmR:[-62,26,20],ElbowL:[-74,-34,-34],ElbowR:[-74,34,34],HandL:[-6],HandR:[-6]})
 // Then both arms around the only neck that understands.
 bend(a,hold,{Spine:[17+b],Chest:[17+1.8*sob],Neck:[13,8],Head:[12+1.2*sob,16,9],ArmL:[-66,4,-8],ArmR:[-60,-4,14],ElbowL:[-20,-30,-26],ElbowR:[-26,30,30],HandL:[-6,-14],HandR:[-6,14]})
 shade(a,.7)
}
// Two halves as they were, for two seconds.
function memory(pair,t,z){
 const {human,horse}=pair,s=t-dream
 human.group.position.set(.66,.022,z);human.group.rotation.y=PI+1.32
 horse.group.position.set(-.98,.022,z+.2);horse.group.rotation.y=PI-1.35
 human.motion('idle',(s/4.6)%1);horse.motion('idle',(s/4.6)%1)
 bend(human,up(s,.1,.9),{ArmR:[-78,10,8],ElbowR:[-14],Head:[6],Chest:[4]})
 bend(horse,up(s,.1,1),{Neck:[7],Poll:[6],Head:[8]})
}
// Far group first. Returns which bodies are on stage.
export function lament(pair,winner,loser,t,length){
 const {human,horse,centaur}=pair
 if(t<cut){
  const z=-(length-1.1),clock=t+6.2-WIN
  winner.group.visible=t<WIN
  if(t<WIN)champion(winner,clock,z)
  pair.frame(clock,z)
  loser.group.visible=true;loser.group.position.set(-1.12,.022,-(length-7.4));loser.group.rotation.y=PI-.16
  loser.motion('tired',(t/3.1)%1)
  bend(loser,up(t,WIN+.4,WIN+1.7)*.7,{Neck:[17,-6],Poll:[12],Head:[24]})
  return
 }
 const z=-(length-15),past=t>=dream&&t<wake
 winner.group.visible=false
 loser.group.visible=centaur.group.visible=!past;human.group.visible=horse.group.visible=past
 if(past)memory(pair,t,z);else{mourner(loser,t,z);comforter(centaur,t,z)}
}
export function lamentCamera(cam,t,length,space,side){
 let x,y,z,tx,ty,tz
 if(t<cut){
  const push=up(t,0,cut)
  cam.fov=side?52:58
  x=-.62+.12*push;y=1.72;z=-(length-12.1+.6*push);tx=.12;ty=side?2.35:2.2;tz=-(length-.4)
 }else{
  cam.fov=35
  const near=up(t,cut,touch+.6),low=up(t,fall,fall+1.8),out=up(t,rise,over)
  const wide=1.08+.28*(1-near)-.12*low+1.25*out,span=max(2.5/(side?1:space),2.75/(cam.aspect*(side?.506:1)))*wide
  const dist=span/(2*Math.tan(cam.fov*PI/360)),az=-.30+.36*up(t,cut,rise)+.25*out,lift=.16+.10*low+.52*out*out
  tx=-.34;ty=1.22-.42*low+.12*out;tz=-(length-15)+.1
  x=tx+sin(az)*dist*cos(lift*.8);y=ty+dist*sin(lift*.8);z=tz-cos(az)*dist*cos(lift*.8)
 }
 cam.updateProjectionMatrix()
 cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
 if(space<1||side)cam.setViewOffset(cam.aspect*1000,1000,side?cam.aspect*239:0,side?0:500*(1-space),cam.aspect*1000,1000)
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.updateMatrixWorld()
}
const p=new Vector3()
// Darkness, the light and the tears, over the finished picture.
export function gloom(ctx,w,h,t,cam,length,bodies,flat=0){
 const project=(x,y,z)=>{p.set(x,y,z).project(cam);return [(1+p.x)*w/2,(1-p.y)*h/2]}
 const orb=(x,y,r,a,inner,outer)=>{if(a<=.003)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.globalAlpha=min(1,a);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 ctx.save()
 const black=max(hump(t,cut-.45,cut-.05,cut+.05,cut+.7),1-up(t,-.01,.5))
 if(t<cut){
  const z=-(length-1.1),[x,y]=project(-.05,1.15,z),unit=abs(project(-.05,2.15,z)[1]-y),[sx,sy]=project(seat.tip[0],seat.tip[1],-seat.tip[2])
  // The staff sends the light down to one runner only.
  const beam=hump(t,WIN-1.25,WIN-.45,WIN+.5,WIN+1.9),shine=hump(t,WIN-.7,WIN-.12,WIN+.18,WIN+1.7)
  if(beam>0){
   const g=ctx.createLinearGradient(sx,sy,x,y);g.addColorStop(0,'#c8fff4');g.addColorStop(.4,'#fff0b4');g.addColorStop(1,'#ffd36a00')
   g.addColorStop(.8,'#ffe4a0');ctx.globalAlpha=.5*beam;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(sx-unit*.05,sy);ctx.lineTo(sx+unit*.05,sy);ctx.lineTo(x+unit*1.25,y+unit*.95);ctx.lineTo(x-unit*1.25,y+unit*.95);ctx.fill()
   orb(sx,sy,unit*.6,beam,'#f4fffb','#8ff5e200')
  }
  if(shine>0){
   // Solid in the middle while the bodies are exchanged.
   const r=unit*3.3,g=ctx.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#fffff4');g.addColorStop(.46,'#fff6cf');g.addColorStop(.7,'#ffd77a88');g.addColorStop(1,'#ffc04a00')
   ctx.globalAlpha=shine;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  // The near half of the picture stays in the shade.
  const g=ctx.createLinearGradient(0,h*.3,0,h);g.addColorStop(0,'#0a142a00');g.addColorStop(1,'#0a142ad9');ctx.globalAlpha=up(t,.2,1.4)*.85;ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }else{
  const z=-(length-15),down=up(t,fall,fall+1.6),[x,y]=project(-.12,1.2-.42*down,z+.1),unit=abs(project(-.12,2.2-.42*down,z+.1)[1]-y)
  const past=hump(t,dream-.2,dream+.1,wake-.5,wake+.15),night=(.55+.25*up(t,wake-.2,fall+.6)+flat)*(1-.72*past)
  const r=max(w,h)*1.05,hole=unit*(1.05+.35*past)/r,g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#0b163000');g.addColorStop(min(.5,hole),'#0b16301f');g.addColorStop(min(.8,hole*2.1),'#0a1430b8');g.addColorStop(1,'#050a1cf5')
  ctx.globalAlpha=night;ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  // A cold shaft of light remains on the two.
  const shaft=up(t,wake,fall+1.2)*.13,s=ctx.createLinearGradient(0,0,0,y+unit*.95)
  s.addColorStop(0,'#c9dafa');s.addColorStop(.6,'#b9cdf59a');s.addColorStop(1,'#b9cdf500');ctx.globalAlpha=shaft;ctx.fillStyle=s;ctx.beginPath();ctx.moveTo(x-unit*.7,0);ctx.lineTo(x+unit*.7,0);ctx.lineTo(x+unit*1.7,y+unit*.95);ctx.lineTo(x-unit*1.7,y+unit*.95);ctx.fill()
  const [hx,hy]=project(.234,1.676,z-.15),born=hump(t,touch,dream-.1,wake+.05,wake+1.0)
  // One slow waver, no strobe.
  const waver=t<wake?1:.55+.45*cos((t-wake)*7)
  orb(hx,hy,unit*(.18+.95*up(t,touch+.5,dream)),born*waver*.95,'#fffbe0','#ffc35200')
  // Full cover for the moments when the bodies are exchanged.
  const veil=max(hump(t,dream-.42,dream-.04,dream+.08,dream+.75),hump(t,wake-.42,wake-.04,wake+.08,wake+.6))
  if(veil>0){const c=ctx.createRadialGradient(x,y,0,x,y,Math.hypot(w,h)*.75);const warm=t<(dream+wake)/2;c.addColorStop(0,warm?'#fffbe6':'#cfdaf0');c.addColorStop(1,warm?'#f0c987':'#22335e');ctx.globalAlpha=veil;ctx.fillStyle=c;ctx.fillRect(0,0,w,h)}
  if(past>0){ctx.globalAlpha=.20*past;ctx.fillStyle='#ffe0a0';ctx.fillRect(0,0,w,h)}
  // Embers of the magic drift up and go out, one after another.
  for(let i=0;i<30;i++){
   const life=(t-wake-i*.05)/2.4;if(life<0||life>1)continue
   const a=i*2.4,rr=unit*(.25+.5*(i%7)/7);ctx.globalAlpha=(1-life)**1.6*.9;ctx.fillStyle=i%3?'#ffd98a':'#fff6d6'
   ctx.beginPath();ctx.arc(hx+cos(a)*rr+sin(life*5+i)*unit*.08,hy+sin(a)*rr*.6-life*unit*.75,unit*.017*(1.2-life),0,2*PI);ctx.fill()
  }
  // Tears of the man and of the horse.
  if(t>fall+1.3&&bodies)for(const [k,b] of bodies.entries()){
   b.updateWorldMatrix(true,false)
   for(let i=0;i<2;i++){
    const f=((t*.55+i*.5+k*.3)%1),side=i%2?1:-1
    p.set(k?side*.1:side*.045,k?.03:.06,k?.13:.11).applyMatrix4(b.matrixWorld);const wy=p.y-f*f*.8;if(wy<.03)continue
    const [dx,dy]=project(p.x,wy,p.z);ctx.globalAlpha=.75*min(1,f*8)*(1-.5*f);ctx.fillStyle='#cfe4ff';ctx.beginPath();ctx.ellipse(dx,dy,unit*.0075,unit*(.01+.022*f),0,0,2*PI);ctx.fill()
   }
  }
 }
 if(black>0){ctx.globalAlpha=black;ctx.fillStyle='#04070f';ctx.fillRect(0,0,w,h)}
 ctx.restore()
}
