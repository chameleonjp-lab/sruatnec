import {Quaternion,Euler,Vector3,Matrix4} from '../../vendor/three/three.module.min.js'
export const unit=.00188
export const rig=[
 ['Root',null,0,495,738],['Neck','Root',0,408,741],['Poll','Neck',0,255,738],['Head','Poll',0,140,790],['Jaw','Head',0,175,814],
 ['Mane1','Head',0,83,757],['Mane2','Poll',0,161,700],['Mane3','Neck',0,268,664],['Fringe','Head',0,53,820]]
for(let s of [-1,1]){
 let k=s>0?'L':'R'
 rig.push(['Ear'+k,'Head',s*35,70,802],['Lid'+k,'Head',s*45.7,117,852],
 ['Thigh'+k,'Root',s*55,500,738],['Shin'+k,'Thigh'+k,s*68,688,728],['Foot'+k,'Shin'+k,s*82,940,700],['Toe'+k,'Foot'+k,s*88,984,777],
 ['Cloth'+k,'Root',s*55,500,738],['Knee'+k,'Thigh'+k,s*68,688,728])
}
export const actions=[
 ['idle','待機',4.8,'静止姿勢から首をかしげる'],
 ['walk','歩く',1.12,'かかとから接地して、つま先で地面を押す'],
 ['run','走る',.64,'左右の蹴り出しと、両足が浮く瞬間'],
 ['dash','全力疾走',.52,'前傾し、かかとを引き上げる'],
 ['jump','障害飛越',1.44,'踏み切り、抜き脚、着地'],
 ['dodge','横移動',1.12,'一歩横に避けて戻る'],
 ['shove','体当たり',1.28,'首と体重を横へ振る'],
 ['hit','よろける',1.52,'接触でバランスを崩し、踏み直す'],
 ['trip','つまずく',1.60,'足を取られて前につんのめる'],
 ['finish','ゴール',1.92,'頭を突き出して走り抜ける'],
 ['win','勝利',2.4,'小さく跳ねて胸を張る'],
 ['tired','息切れ',2.8,'膝を緩めて大きく呼吸する'],
 ['headbutt','頭突き',.84,'首を引いて踏み込み、額を振り抜く'],
 ['squat','屈伸',2.7,'腰を引いて膝を曲げ、両足で地面を押す'],
 ['hops','軽いジャンプ',2.1,'2回跳ねて、膝と足首で着地を受け止める'],
 ['side','伸脚',5.2,'片脚を横へ踏み出し、左右交互に伸ばす'],
 ['calf','アキレス腱',5.6,'後ろのかかとを床につけ、前の膝へ体重を移す'],
 ['knees','もも上げ',2.4,'軸脚に重心を乗せ、反対の膝を引き上げる'],
 ['raises','かかと上げ',2.8,'つま先を支点にして、ゆっくり上下する']
]
export const warmups=actions.slice(13)
export const variants={
 Ruatnec:actions,
 Centaur:[['idle','待機',4.8,'息を整えながら、しっぽを揺らす'],['walk','常歩',1.12,'四本の脚を順番に運んで歩く'],['approach','立ち止まる',3.8976,'歩幅を小さくしながら四つのひづめを地面につける'],['greet','お迎え',3.4,'顔を近づけ、そっと手を伸ばす']],
 Horse:[['idle','呼吸',4.6,'耳を傾け、しっぽを揺らす'],['bow','おじぎ',3.8,'首を下げて、相棒に顔を寄せる']],
 Human:[['idle','呼吸',4.6,'肩の力を抜き、胸と両腕をゆっくり動かす'],['cheer','歓声',3.8,'両手を高く上げて喜ぶ']]
}
const {PI,sin,cos,min,max,abs,sqrt,exp}=Math,rad=PI/180,tau=2*PI
const clamp=v=>max(0,min(1,v)),blend=(a,b,f)=>a+(b-a)*f,S=v=>{v=clamp(v);return v*v*(3-2*v)},pulse=(t,a,b,c)=>S((t-a)/(b-a))*S((c-t)/(c-b))
const rest=rig.map(([,,x,y,z])=>new Vector3(x,1002-y,z-738).multiplyScalar(unit))
const map=Object.fromEntries(rig.map(([n],i)=>[n,i]))
export const offsets=rig.map(([,p],i)=>p?rest[i].clone().sub(rest[map[p]]):rest[i].clone())
// The shoe is a two-link lever. The heel or the metatarsal pivot stays fixed
// relative to the ground while the leg moves past it. Lengths are in metres.
export const stride=4.16
export const gait={walk:[1.36,.583],run:[stride,.194],dash:[stride,.182]}
const angle=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x*rad,y*rad,z*rad,'YXZ'))
const V=(...a)=>new Vector3(...a),negY=V(0,-1,0)
const axis=(cross,bend,rest)=>{
 let x=cross,y=bend.clone().normalize().negate(),z=x.clone().cross(y).normalize()
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z)).multiply(new Quaternion().setFromUnitVectors(rest.clone().normalize(),negY))
}
// Smooth curves with bounded tangents. Avoid overshoot through contact, including
// when the sampling interval straddles the last frame of a looping action.
function curve(points,t,col){
 let j=0
 while(j<points.length-2&&t>points[j+1][0])j++
 const slope=k=>(points[k+1][col]-points[k][col])/(points[k+1][0]-points[k][0])
 function tangent(k){
  if(!k||k===points.length-1)return 0
  const a=slope(k-1),b=slope(k)
  return a*b<=0?0:2*a*b/(a+b)
 }
 let a=points[j],b=points[j+1],h=b[0]-a[0],f=clamp((t-a[0])/h)
 return blend(a[col],b[col],S(f))+h*f*(1-f)*((1-f)*tangent(j)-f*tangent(j+1))
}
function sideAt(id,t){
 t=t-Math.floor(t)
 if(id==='dodge')return .43*pulse(t,.04,.47,.96)
 if(id==='hit')return -.152*pulse(t,.025,.27,.84)+.036*pulse(t,.6,.79,1)
 if(id==='shove')return .139*pulse(t,.19,.43,.72)-.04*pulse(t,.02,.18,.29)
 if(id==='headbutt')return .199*pulse(t,.17,.435,.747)-.043*pulse(t,.02,.185,.34)-.031*pulse(t,.51,.71,.88)
 return 0
}
function footPath(id,a,t,cycles,s,action,up,air,ground){
 let walk=id==='walk',fast=id==='dash',[travel,stance]=gait[walk?'walk':fast?'dash':'run']
 let x=s*(walk?.098:.09),y=0,z=0,pitch=0,flex=0,heading=s*(walk?5:2),toe=0
 const start=walk?.276:fast?.224:.251
 const land=walk?-12:fast?1:-4,end=walk?40:fast?57:53
 const roll=angle=>ground.roll?ground.roll(angle):angle>0?.08272*sin(angle*rad)+.14476*(1-cos(angle*rad)):-.049*(1-cos(angle*rad))+.111*sin(angle*rad)
 if(!cycles){
  x=s*.146;z=-.05;heading=s*6
  if(id==='win'){y=up+.061*air;pitch=21*air;z-=.055*air}
 }else{
  let plant=t-a/cycles,side0=sideAt(id,plant+.5*stance/cycles),side1=sideAt(id,plant+(1+.5*stance)/cycles)
  if(a<=stance){
   pitch=land*(1-S(a/stance/.31))+end*S((a/stance-(walk?.58:.38))/(walk?.42:.62))
   toe=-max(0,pitch);z=start-a*travel+roll(pitch)
   x+=side0+roll(pitch)*sin(heading*rad)
   z+=roll(pitch)*(cos(heading*rad)-1)
  }else{
   let f=(a-stance)/(1-stance)
   let origin=start-travel*stance+roll(end)
   // s, ankle z, sole clearance, absolute pitch, toe joint flexion
   let points=walk?[
    [0,origin,0,end,-end],[.08,origin-.032,.023,48,-19],[.27,-.286,.088,39,-5],[.5,-.053,.058,12,0],[.76,.227,.047,-7,0],[.92,.304,.024,-13,0],[1,start+roll(land),0,land,0]
   ]:[
    [0,origin,0,end,-end],[.10,origin-.144,.069,end+14,-10],[.22,-.582,.178,82,0],[.36,-.504,fast?.385:.312,fast?105:96,0],[.49,-.296,fast?.392:.328,87,0],[.61,-.018,fast?.286:.224,51,0],[.74,.295,.153,11,0],[.86,.394,.068,-8,0],[.935,.358,.028,-8,0],[1,start+roll(land),0,land,0]
   ]
   z=curve(points,f,1);y=curve(points,f,2);pitch=curve(points,f,3);toe=curve(points,f,4)
   let tail=1-S(f/.158),head=S((f-.91)/.09)
   z-=travel*(1-stance)*(tail*f*(1-f/.158)**2-head*(1-f)*(1-(1-f)/.09)**2)
   let swing=blend(roll(end),roll(land),S(f))
   z+=swing*(cos(heading*rad)-1)
   x+=swing*sin(heading*rad)+blend(side0,side1,S(f))+s*(walk?.021:.047)*sin(f*PI)**2
   if(id==='trip'){let l=action*sin(f*PI)**2;y*=1-.69*l;pitch+=23*l;z-=.064*l}
   if(id==='hit')x+=s*.098*action*sin(f*PI)**2
  }
 }
 // Switch to the actual GLB sole support height when baking. Toe flexion is
 // independent of the ankle, so both heel plant and toe-off remain continuous.
 if(id==='jump'&&air>0){
  const hurdle=s>0?[
   [.19,.01,.17,26,0],[.29,.207,.52,30,.02],[.39,.591,.969,-9,.06],[.48,.789,1.225,-24,.06],[.535,.79,1.18,-24,.056],[.637,.598,.749,-10,.02],[.716,.369,.265,0,0],[.78,.118,.13,1,0]
  ]:[
   [.24,-.358,.205,44,0],[.31,-.506,.56,48,.064],[.411,-.576,1.014,61,.225],[.511,-.464,1.226,74,.387],[.602,-.213,1.104,58,.344],[.703,-.105,.621,36,.113],[.8,-.41,.546,72,.04]
  ]
  let p=curve(hurdle,t,3)
  let floor=ground(pitch,toe)+y
  z=blend(z,curve(hurdle,t,1),air)
  pitch=blend(pitch,p,air);toe*=1-air
  x+=s*curve(hurdle,t,4)*air
  if(s<0){flex=-53*air*sin(PI*clamp((t-.27)/.51));heading+=flex*.7}
  y=max(0,blend(floor,curve(hurdle,t,2),air)-ground(pitch,toe))
 }
 return {pos:V(x,y+ground(pitch,toe),z),pitch,toe,heading,flex}
}
export function solveLeg(q,root,k,s,f){
 let a=map['Thigh'+k],b=map['Shin'+k],c=map['Foot'+k]
 let hip=offsets[a].clone().applyQuaternion(q[0]).add(root),d=f.pos.clone().sub(hip)
 let L=offsets[b].length(),M=offsets[c].length(),l=min(L+M-.0025,max(.18,d.length()))
 let h=(l*l+L*L-M*M)/(2*l),r=sqrt(max(0,L*L-h*h))
 d.normalize()
 let pole=V(0,0,1).applyQuaternion(angle(0,s*5+f.flex))
 pole.addScaledVector(d,-d.dot(pole)).normalize()
 let thigh=d.clone().multiplyScalar(h).addScaledVector(pole,r)
 let shin=d.multiplyScalar(l).sub(thigh)
 let cross=pole.clone().cross(shin.clone().add(thigh)).normalize()
 let upper=axis(cross,thigh,offsets[b]),lower=axis(cross,shin,offsets[c])
 q[a].copy(q[0]).invert().multiply(upper)
 q[b].copy(upper).invert().multiply(lower)
 q[c].copy(lower).invert().multiply(angle(f.pitch,f.heading))
 q[map['Toe'+k]].copy(angle(f.toe))
 // The hem follows the thigh. The middle of the cloth and the kneecap keep
 // their cross-section when the bend gets deep.
 q[map['Cloth'+k]].identity().slerp(q[a],.49)
 q[map['Knee'+k]].identity().slerp(q[b],.50)
}
export function pose(id,t,ground=(p,a)=>.117){
 let root=offsets[0].clone(),q=rig.map(()=>new Quaternion()),set=(n,...xyz)=>q[map[n]]=angle(...xyz)
 let idle=id==='idle',walk=id==='walk',fast=id==='dash',jump=id==='jump',win=id==='win',tired=id==='tired'
 const warm=warmups.some(a=>a[0]===id)
 const cycles=warm?0:({jump:2.5,dodge:2,shove:2,trip:2,hit:2,finish:3})[id]??(idle||tired||win?0:1)
 let cyc=jump?2.5*t+.075+.5*S((t-.29)/.41):cycles*t,w=cyc*tau,p=t*tau
 let move=cycles>0,lean=idle?1.1*sin(2*p):move?walk?3.3:fast?18:11:0,turn=move?(walk?4:5)*cos(w):1.35*sin(p)
 let roll=move?2.3*sin(w):1.1*sin(p),nod=idle?2.9*sin(2*p+.3):move?(walk?1.65:2.56)*cos(2*w-.65):0
 let yaw=idle?13*sin(p)*(.8+.24*cos(p)):0,bank=0,ear=0,impact=0,air=0,up=0,strike=0
 let height=walk?.893-.016*cos((cyc-.054)*tau*2):move?.863-(fast?.064:.055)*cos((cyc-.087)*tau*2):.945-.003*cos(2*p)
 if(jump){
  let h=clamp((t-.248)/.522);up=4*h*(1-h)*.56;air=S((t-.244)/.086)*S((.77-t)/.103)
  let tuck=pulse(t,.24,.52,.78),compress=pulse(t,.095,.191,.257)+pulse(t,.741,.804,.924)
  lean+=20*tuck+8*compress;nod-=14*tuck;turn=4*cos(w)*(1-.72*air);roll-=4*tuck
  height=blend(height,.881,air)+up-.07*compress
 }
 if(id==='dodge'){roll-=6*sin(p);bank=-7*sin(p-.0);yaw=13*sin(p)}
 if(id==='shove'){let f=pulse(t,.19,.43,.72),pull=pulse(t,.02,.18,.29);bank=-19*f+10*pull;yaw=26*f-12*pull;roll-=6*f;ear=-33*f}
 if(id==='headbutt'){
  let load=pulse(t,0,.181,.354),s=pulse(t,.197,.431,.656),snap=pulse(t,.48,.693,.928)
  strike=s;lean+=18*load+19*s-10*snap;nod+=19*load+11*s-9*snap
  yaw=-24*load+68*s-16*snap;bank=10*load-49*s+12*snap;roll+=3*load-8*s+2*snap
  turn+=14*s-9*load;ear=-35*(s+.66*load);height-=.078*load+.025*s
 }
 if(id==='hit'){impact=pulse(t,.015,.24,.82);roll+=8*impact;bank=17*impact-7*pulse(t,.53,.76,1);lean-=26*impact;yaw=29*impact;ear=-40*impact;height-=.055*pulse(t,.28,.52,.78)}
 if(id==='trip'){impact=pulse(t,.13,.41,.87);lean+=37*impact;nod+=21*impact;ear=-26*impact;roll+=5*impact;height-=.095*impact}
 if(id==='finish'){let l=pulse(t,.15,.48,.86);lean+=26*l;nod-=16*l;turn*=1-l*.6}
 if(tired){lean=26+5*sin(p*2);nod=14+6*sin(p*2-.6);ear=-27;turn=3*sin(p);roll=0;height=.903-.017*sin(2*p)}
 if(win){
  let h=clamp((t-.22)/.24);up=.18*4*h*(1-h);air=sin(h*PI)**2
  let bend=pulse(t,.012,.153,.234)+pulse(t,.453,.52,.7)
  height+=up-.104*bend-.012*air
  lean=-12*pulse(t,.23,.44,.75)+16*pulse(t,0,.155,.28);nod=-21*pulse(t,.22,.55,.86);yaw=21*sin(p);ear=14*sin(p*3)
 }
 root.x=sideAt(id,t)+(move?(walk?.035:.018)*cos(w-1.1):.013*sin(p))
 // Warm-ups begin and finish on the same neutral stance. Lift before
 // moving an ankle. In the stretch the planted ankle animations are constant.
 let half=t<.5?1:-1,local=(t*2)%1,step=S((local-.085)/.19)*S((.91-local)/.19)
 let knee=pulse(local,.12,.48,.85),load=pulse(local,.248,.5,.76)
 let shift=S(local/.13)*S((1-local)/.15),raise=0
 if(warm){
  root.x=0;roll=turn=0
  if(id==='squat'){
   let d=pulse(t,.04,.405,.895)
   root.z=-.182*d;height-=.272*d;lean=26*d;nod=10*d;ear=-9*d
  }
  if(id==='side'){
   root.x=-half*(.10*shift+.07*load);height-=.08*step+.194*load
   root.z=-.112*load;bank=half*14*load;yaw=27*half*load;lean=16*load
  }
  if(id==='calf'){
   root.x=-.092*half*shift;height-=.057*step+.04*load
   root.z=.158*load;lean=21*load;nod=4*load;bank=3*half*step
  }
  if(id==='knees'){
   root.x=-half*.129*shift;lean=-6*knee;yaw=half*12*knee;turn=half*6*knee;roll=half*4*knee
  }
  if(id==='hops'){
   let k=clamp((local-.235)/.408)
   up=.198*k*(1-k)*4;air=sin(PI*k)**2
   let dip=pulse(local,.002,.124,.235)+pulse(local,.643,.738,.998)
   height+=up-.133*dip+.038*air;lean=17*dip-7*air;nod=9*dip-4*air;ear=-13*air
  }
  if(id==='raises'){
   raise=pulse(local,.015,.47,.985);height+=.089*raise;root.z=.074*raise;nod=-8*raise
  }
 }
 root.y=height
 set('Root',lean*.205,turn,roll)
 let plans=[1,-1].map(s=>{
  const k=s>0?'L':'R',a=(cyc+(s<0?.5:0))%1
  let f=footPath(id,a,t,cycles,s,impact,up,air,ground)
  if(warm){
   let lift=0
   if(s===half){
    if(id==='side'||id==='calf'){
     lift=.078*(pulse(local,.063,.18,.313)+pulse(local,.69,.812,.94))
     if(id==='side'){f.pos.x+=s*.317*step;f.heading+=s*29*step;f.flex=s*26*step}
     else{f.pos.z-=.312*step;f.heading+=s*4*step}
    }
    if(id==='knees'){lift=.333*knee;f.pitch=29*knee;f.pos.z+=.32*knee}
   }
   if(id==='squat')f.flex=s*15*pulse(t,.04,.405,.895)
   if(id==='hops'){lift=up+.02*air;f.pitch=12*air}
   if(id==='raises'){
    f.pitch=raise*34;f.toe=-f.pitch
    f.pos.x+=ground.roll(f.pitch)*sin(f.heading*rad);f.pos.z+=ground.roll(f.pitch)*cos(f.heading*rad)
   }
   f.pos.y=ground(f.pitch,f.toe)+lift
  }
  const hip=offsets[map['Thigh'+k]].clone().applyQuaternion(q[0]).add(root)
  const reach=offsets[map['Shin'+k]].length()+offsets[map['Foot'+k]].length()-.006
  const ceiling=f.pos.y+sqrt(max(.01,reach*reach-(hip.x-f.pos.x)**2-(hip.z-f.pos.z)**2))-(hip.y-root.y)
  // Smooth minimum prevents the knee from locking and the pelvis from popping.
  let d=max(0,.05-abs(root.y-ceiling));root.y=min(root.y,ceiling)-d*d/.2
  return {k,s,f}
 })
 for(let {k,s,f} of plans)solveLeg(q,root,k,s,f)
 set('Neck',lean*.47+.78*sin(2*p),yaw*.16-turn*.34,bank*.5)
 set('Poll',lean*.305+nod*.34,yaw*.35-turn*.26,bank*.39)
 set('Head',nod*.66-lean*.38,yaw*.49-turn*.365,bank*.11-roll*.72)
 set('Jaw',tired?5+3*sin(p*2):win?7*pulse(t,.26,.52,.81):(1+cos(p))*(1-strike))
 for(let {s,k} of plans){
  let twitch=pulse(t,s<0?.19:.56,s<0?.24:.63,s<0?.31:.72)
  set('Ear'+k,ear-(move?6:18)*twitch+(move?-13+3*sin(2*w-.56):0),s*(10*twitch+4*sin(p)),s*(-5-8*twitch))
  let blink=pulse(t,.196,.22,.252)+pulse(t,.804,.828,.863)
  if(!idle&&!tired&&!warm)blink=id==='hit'?pulse(t,.035,.133,.26):id==='trip'?pulse(t,.27,.38,.49):.24*strike
  q[map['Lid'+k]].setFromAxisAngle(V(cos(1.025),0,-s*sin(1.025)),1.50*blink)
 }
 return {q,root,move,walk,w}
}
// Use delayed motion of the attachment in world space. Because the input is
// periodic, the lag is identical in playback, reverse scrubbing and export.
export function hairDynamics(samples,duration){
 const N=samples.length-1
 for(let [j,key] of ['Mane1','Mane2','Mane3','Fringe'].entries()){
  let b=map[key],parent=rig[b][1],lag=[.076,.092,.115,.047][j]
  const world=samples.map(p=>{let w=p.q[map[parent]].clone()
   for(let k=rig[map[parent]][1];k;k=rig[map[k]][1])w.premultiply(p.q[map[k]])
   return w
  })
  for(let i=0;i<=N;i++){
   let p=samples[i],x=(i+N*2-lag*N/duration)%N,k=Math.floor(x)
   let delay=world[k].clone().slerp(world[k+1],x-k)
   let delta=world[i].clone().invert().multiply(delay)
   const angleLimit=(j===3?9:14)*rad
   let q=new Quaternion().slerp(delta,min(.46,angleLimit/max(.00001,delta.angleTo(new Quaternion()))))
   let phase=p.move?p.w:tau*i/N,weight=p.move?(p.walk?.5:1):.22
   q.multiply(angle(weight*((j===3?-3.5:6)+4.7*sin(phase*2-.72*j-.86)),weight*2*sin(phase-j*.31),weight*4*cos(phase-.54*j)))
   p.q[b].copy(q)
  }
 }
}
