import {LENGTH,SECTION,CUE,xAt,pools} from './circuit.js'
import {flags,wheels} from './obstacles.js'
import {batch} from './arena.js'
import {ship} from './scenery.js'
import {beams} from './sky.js'
// Everything that keeps moving on its own: sails, wheels, water, flames,
// animals. Redrawn from the clock alone, so it can never influence a race.
const {PI,sin,cos,max,min,floor,ceil,abs}=Math
const ivory=0xf4e2bb,gold=0xddaa4e,bronze=0xab6435,wood=0x7d5236
const flicker=t=>.5+.26*sin(t*9.1)+.16*sin(t*14.7+1)+.08*sin(t*23)
export function life(scene,soft,mat){
 const B=batch(scene,mat,{box:soft?150:620,col:soft?24:130,bush:soft?60:300,ring:soft?14:26,...(soft?{}:{flame:72})}),{box,col,bush,ring}=B,air=mat.userData.air
 const reach=soft?30:62,rays=soft?null:beams(scene,air)
 let time=0,key=null,eye=0
 const clamp=v=>max(0,min(1,v))
 // Doves wait beside the rail and leave when the first runner is close.
 function doves(x,d,s,n){
  for(let i=0;i<n;i++){
   const z=d+i*.55+.3*sin(i*5),u=clamp((13.5-(z-eye)-i*.7)/9),e=u*u,q=time*(2.1+i*.2)+i*2,flap=u>0?sin(time*21+i*1.9):0
   const px=x+s*(.25*(i%2)+4.6*e),py=.17+6.4*u*(.35+.65*u),pz=z+7*e,peck=u>0?0:.09*max(0,sin(q))**4
   if(u>=1)continue
   bush(i%3?0xf4efe6:0xb9c0cc,px,py,pz,.2,.18,.36,0,u*.3,s*-.5*u);bush(i%3?0xf4efe6:0x8f9aac,px-s*.02,py+.12-peck,pz-.17+peck*.6,.12,.13,.13)
   if(u>0)for(const w of [-1,1])box(0xe6e2dc,px+w*.2,py+.06+.1*flap,pz,.36,.03,.2,w*(.15+.75*flap),0,0)
  }
 }
 function butterflies(x,d,s){
  for(let i=0;i<3;i++){const q=time*.7+d+i*2.1,px=x+s*(.6+.7*sin(q*1.3+i)),py=.75+.3*sin(q*2.7),z=d+1.3*cos(q),f=.25+1.05*abs(sin(time*11+i*2)),c=[0xffd54a,0xf4f0ff,0xe8743c][i]
   for(const w of [-1,1])box(c,px+w*.055*cos(f),py+.055*sin(f),z,.12,.012,.13,w*f)}
 }
 // A fish leaves the water now and then, in one bow.
 function fish(x,d,phase){
  const t=(time*.42+phase)%1,u=t/.24;if(u>1.5)return
  if(u<1){const y=1.05*4*u*(1-u)-.1;bush(0x9fb6c0,x+(u-.5)*1.2,y,d,.44,.17,.12,(.5-u)*2.4);box(0x7f97a4,x+(u-.5)*1.2-.24*cos((.5-u)*2.4),y-.24*sin((.5-u)*2.4),d,.13,.17,.03,(.5-u)*2.4)}
  for(const [e,at] of [[0,-.6],[1,.6]]){const v=clamp((u-e)*2.2);if(v>0&&v<1)for(let i=0;i<3;i++)bush(0xf3fffb,x+at+(i-1)*.22*v,.05+.34*v*(1-v)*4*(i===1?1:.6),d,.13*(1-v)+.03,.16*(1-v)+.03,.1)}
 }
 // Ships ride the swell at their ropes.
 function sail(x,d,s,c){
  const a=.028*sin(time*.9+d),y0=.1*sin(time*1.15+d)-.02,C=cos(a),N=sin(a),turn=f=>(k,px,y,z,w,h,e,rz=0,rx=0,ry=0)=>f(k,x+(px-x)*C-y*N,y*C+(px-x)*N+y0,z,w,h,e,rz+a,rx,ry)
  ship({box:turn(box),col:turn(col)},x,d,s,c)
 }
 function flame(x,y,d,size=1,cold=false){
  const t=time+d*1.7+x,f=flicker(t),c=cold?[0x5bd6e6,0xc9fff6]:[0xf07a2c,0xffd873]
  if(!soft){B.flame(c[0],x,y-.04,d,.62*size,1.12*size,.62*size);B.flame(c[1],x,y-.02,d-.08,.34*size,.66*size,.34*size);return}
  bush(c[0],x+.05*sin(t*7),y+.24*size,d,.42*size,(.66+.34*f)*size,.42*size,.16*sin(t*5))
  bush(c[1],x,y+.16*size,d-.05,.24*size,(.4+.26*f)*size,.26*size)
 }
 function wheel(x,y,d,w,a,c=wood){
  ring(c,x,y,d,w,w,w);for(let i=0;i<4;i++)box(c,x,y,d,w*.84,.07,.08,i*PI/4+a)
  for(let i=0;i<8;i++){const q=i*PI/4+a;box(bronze,x+cos(q)*w*.49,y+sin(q)*w*.49,d,.12,.17,.22,q)}
  col(gold,x,y,d-.06,w*.24,.17,w*.24,0,PI/2)
 }
 function sails(x,y,d,r,a,c){
  for(let i=0;i<4;i++){
   const q=a+i*PI/2,u=-sin(q),v=cos(q)
   box(0x5a3d2a,x+u*r*.5,y+v*r*.5,d,.11,r,.1,q)
   box(i%2?ivory:c,x+u*r*.6+v*r*.13,y+v*r*.6-u*r*.13,d-.05,r*.25,r*.7,.05,q)
  }
  col(gold,x,y,d-.12,.5,.24,.5,0,PI/2)
 }
 // Two-metre slices, the same grid as the scenery.
 function slice(d){
  const zone=max(0,min(9,floor(d/SECTION))),n=d-zone*SECTION
  for(const s of [-1,1]){
   if(zone===0){
    if(!soft&&n%40===(s>0?18:36))doves(s*4.7,d,s,6)
    if(!soft&&n%20===(s>0?6:16))butterflies(s*4.9,d,s)
    if(n%56===(s>0?14:42)&&!soft)flame(s*5.3,1.5,d)
   }else if(zone===1){
    if(!soft&&n%20===(s>0?4:14))butterflies(s*4.8,d,s)
    if(n%64===(s>0?44:12))sails(s*9.4-s*1.45,6.6,d-1.5,3.6,time*.62*s+d,0xc8513f)
    if(n%16===(s>0?6:12)&&!soft)for(let i=0;i<2;i++){
     const x=s*(5.6+i*1.5),z=d+i*1.2,q=max(0,sin(time*.8+d+i*2)),b=.02*sin(time*3+i)
     bush(0xf6efdf,x,.72+b,z,.82,.68,1.05);bush(0x4a3a34,x-s*.12,.82-.42*q,z-.68,.3,.36,.42,0,.5*q)
     for(const [a,e] of [[-.22,-.3],[.22,-.3],[-.22,.3],[.22,.3]])box(0x4a3a34,x+a,.22,z+e,.09,.44,.09)
    }
   }else if(zone===3){
    if(!soft&&n%14===8)fish(s*(5.6+.03*(n%50)),d,n*.137+(s>0?.4:0))
    if((n+4)%28===0){
     for(let i=0;i<(soft?3:7);i++){const f=(time*.85+i/7)%1;box(i%2?0xe6fbf6:0x9fdde0,s*(8.3+.12*sin(i*5)),5.2-5*f,d-.5+((i*.37)%1),.5,1.25,.12)}
     box(0x6cc5cc,s*8.6,2.65,d,.62,5.2,.9);for(let i=0;i<3;i++){const f=(time*1.3+i/3)%1;bush(0xf3fffb,s*(8.4+(i-1)*.7),.2+f*.7,d-.7,.5*(1-f)+.1,.5*(1-f)+.1,.5)}
    }
    if((n+4)%28===0&&s>0&&!soft)for(const x of [-6.3,6.3])for(let i=0;i<4;i++){const f=(time*1.1+i/4)%1;box(0xcdf3f0,x,8.4-2.1*f,d,.34,.6,.4)}
   }else if(zone===5){
    if(!soft&&n%32===(s>0?8:24))sail(s*9.4,d,s,flags[5])
    if(!soft&&n%18===10)fish(s*6.7,d,n*.171+(s>0?.5:0))
    if(n%16===8&&!soft){
     // Gulls circle above the masts.
     const q=time*.5+d,x=s*(7+3*cos(q)),z=d+4*sin(q),y=6.6+.5*sin(q*2),w=.5*sin(time*7+d)
     bush(0xfdfbf2,x,y,z,.2,.18,.6,0,0,q);for(const e of [-1,1])box(0xf3f3ee,x+e*.38*cos(q),y+.12*w+.04,z-e*.38*sin(q),.74,.04,.24,e*w,0,q)
    }
    if(n%4===0&&!soft)for(let i=0;i<2;i++){const f=(time*.22+i*.5+d*.13)%1;box(0xd8f3ec,s*(6.2+5*f),.0,d+i*1.3,1.5*sin(f*PI),.03,.11)}
    if(n===64&&s>0)box(0xffefb0,14,10.8,d,.3,.5,7,0,0,time*.9)
   }else if(zone===6){
    if(n%48===20&&!soft){const q=time*.32+d,x=s*6+4*cos(q),z=d+5*sin(q);bush(0x4c342c,x,9.2,z,.24,.2,.85,0,0,-q);for(const e of [-1,1])box(0x5d4034,x+e*.62*sin(q),9.25+.07*sin(time*2),z+e*.62*cos(q),1.25,.05,.36,e*.16,0,q+PI/2)}
   }else if(zone===7){
    // Every trestle of the workshop drives a wheel of its own.
    if(n%8===0){const big=n%16===0,a=time*(big?.9:-1.4)*s+d;if(big)wheel(s*5.55,2.9,d-.3,2.3,a,wood);else{ring(gold,s*5.55,2.75,d-.3,1.5,1.5,1.9,a);for(let i=0;i<8;i++){const q=i*PI/4+a;box(gold,s*5.55+cos(q)*.74,2.75+sin(q)*.74,d-.3,.26,.2,.24,q)}col(bronze,s*5.55,2.75,d-.4,.5,.3,.5,0,PI/2)}}
    if(n%16===4&&!soft){const p=.45*max(0,sin(time*2.6+d));col(0xc9b08a,s*4.75,1.05+p,d,.16,1.5,.16);box(bronze,s*4.75,1.85+p,d,.62,.42,.62);box(0x6d4a3a,s*4.75,.3,d,.9,.6,.9)}
    if(n%32===(s>0?4:20)&&!soft)for(let i=0;i<4;i++){const f=(time*.16+i/4)%1;bush(0xe2d2c4,s*11.4+f*1.6,8.8+f*4.4,d+2,.7+f*1.9,.7+f*1.6,.8+f*1.7,f*2)}
    if(n%4===0&&!soft)for(let i=0;i<2;i++)box(i%2?gold:0x8d5a34,s*4.5,5.42,d+((time*1.5+i*2)%4)-2,.17,.12,.4)
   }else if(zone===4){
    if(!soft&&n%32===(s>0?26:10))doves(s*4.75,d,s,7)
    if((n+11)%28===14)flame(s*5.3,1.5,d)
   }else if(zone===8){
    if(n%16===(s>0?2:10))flame(s*5.2,1.5,d,1.25,true)
    if((n+4)%14===0&&!soft)flame(s*5.72,5.5,d,1)
   }else if(zone===9){
    if(n%8===4&&!soft)flame(s*9.2,8.3,d,1.3)
   }
   if(d%SECTION===0&&d>0&&d<LENGTH&&zone!==2&&zone!==3&&zone!==5&&!soft)flame(s*5,7.8,d,1.3,zone===8)
  }
 }
 function mechanism(o,front){
  const zone=o.section,gap=o.d-front,t=o.states.length>1?max(0,min(1,(CUE+10-gap)/10)):-1
  for(const s of [-1,1]){
   if(wheels.has(o.id)&&!soft)wheel(4.95*s,1.93,o.d,1.13,time*(t>0&&t<1?5:1.1)*s)
   if(o.id===73&&!soft)sails(5.35*s,3.7,o.d-.4,1.42,time*(t>0&&t<1?4.5:1.2)*s,0xc8513f)
   if(t>=0){
    // Amber beats while the stop can still change, green once it is final.
    const on=t<1?.5+.5*sin(time*(t>0?17:5)):1,c=t<1?(on>.5?0xffb52e:0x9c5a1e):0x5ff0b4
    bush(c,3.892*s,2.02,o.d-.02,.3+.09*on,.34+.09*on,.3+.09*on)
   }else if(zone===4||zone===8||zone===9)flame(3.892*s,1.86,o.d,.62,zone===8)
   else if(!soft)for(let i=0;i<2;i++)box(i?ivory:flags[zone],3.892*s+s*(.17+i*.25),2.05+.03*sin(time*6+o.id-i),o.d+.05*sin(time*6+o.id-i),.27,.27-.08*i,.03,0,0,s*.35*cos(time*6+o.id-i))
  }
  if(soft)return
  const lanes=o.lanes
  for(let l=0;l<6;l++){
   const k=lanes[l],x=xAt(l)
   if(t<0&&(k==='S'||k==='W'&&pools.has(o.id)))for(let i=0;i<3;i++){
    const f=(time*.36+i/3+l*.21)%1;box(0xe9fffa,x+(f-.5)*.95,.054,o.d+(i-1)*.36+.05*sin(time*2+i),.34*sin(f*PI),.012,.045)
   }
   if(o.id===36&&k==='X')for(let i=0;i<(soft?5:11);i++){const f=(time*.9+i/(soft?5:11))%1,q=i*2.5,k=soft?1:.5*(1-.4*f);bush(0xd9fbf8,x+cos(q)*.6*f,2.1+1.1*f-1.9*f*f,o.d+sin(q)*.45*f,.15*k,.2*k,.15*k)}
   if(o.id===88&&k==='X'&&sin(time*3.1+l*2)>.55){
    // One bolt from above into the block, bent anew at every flash.
    const beat=floor(time*9)+l*7;let ax=x+.9*sin(beat*3.1),ay=4.7
    for(let i=1;i<=5;i++){const last=i===5,bx=last?x:x+.34*sin(beat*12.9+i*4.7)*(1.4-i*.2),by=4.7-i*.58,len=Math.hypot(bx-ax,by-ay),r=Math.atan2(by-ay,bx-ax);box(0xfff3a8,(ax+bx)/2,(ay+by)/2,o.d-.1,len+.03,.03+.009*(5-i),.04,r);if(i===3)box(0xffefb0,bx+.2,by-.16,o.d-.1,.46,.022,.03,-.7);ax=bx;ay=by}
   }
  }
  // The cranes hold their loads on ropes, before and after they work.
  if(o.id===54&&(t<=0||t>=1)){const at=t<=0?o.states[1-(o.state||0)]:lanes;for(let l=0;l<6;l++)if(at[l]==='U')for(const q of [-.4,.4])box(0x4a3527,xAt(l)+q,3.35,o.d,.045,1.6,.045)}
 }
 function show(distance,front,rows,dt,visible,ahead=true){
  time=(time+dt)%7200;if(air)air.clock.value=time
  rays?.(distance,visible&&ahead)
  if(!visible){if(key!==''){key='';B.reset();B.flush()}return}
  // Without a GPU the props stand still and are renewed only on the way.
  const next=soft?floor(distance/8)+(ahead?'a':'b'):NaN
  if(soft&&next===key)return
  key=next;B.reset();eye=front
  const lo=ceil((distance-(ahead?7:reach-20))/2)*2,hi=min(LENGTH+22,distance+(ahead?reach:12))
  for(let d=max(0,lo);d<hi;d+=2)slice(d)
  if(ahead)for(const o of rows){if(o.d<distance-6)continue;if(o.d>distance+(soft?24:46))break;mechanism(o,front)}
  B.flush()
 }
 return {show,get time(){return time},meshes:B.entries}
}
