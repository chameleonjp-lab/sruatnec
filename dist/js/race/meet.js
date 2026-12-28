import {stepSpeed,startJump,takeoffTime} from './pace.js'
import {track,duration} from './forehead.js'
import {LENGTH,xAt,buildCourse,makeBands,offset,jumpTiles} from '../world/circuit.js'
import {steer} from './strategy.js'
import {cross} from './crossing.js'
import {sow,forage} from './carrots.js'
export {leapTime} from './crossing.js'
export {LENGTH,SPACING,course,xAt,safeLane,blocked} from '../world/circuit.js'
const {abs,min,max,sign}=Math,clamp=(v,a,b)=>max(a,min(b,v))
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
// How long a press waits for the end of a jump or a stumble.
const PATIENCE=1.1
const timers=['patience','wet','hit','cd','fail','guard','boost','sweet','shove','move']
export function strikePose(r){
 const a=r.attack,p=a.t/duration,f=ease((p-.135)/.282)*ease((.78-p)/.30)
 const x=a.nx*f*a.step,z=a.nz*f*a.step,turn=a.turn*f
 const j=clamp(p*(track.length-1),0,track.length-1.00001),i=Math.floor(j),w=j-i
 const m=track[i],n=track[i+1],u=m[0]+(n[0]-m[0])*w,v=m[2]+(n[2]-m[2])*w
 const h=Math.sin(turn),c=Math.cos(turn)
 return {x,z,p,turn:turn*-a.dir,mirror:a.dir>0,hx:r.x+x+a.dir*(u*c+v*h),hz:r.d+z+v*c-u*h,hy:m[1]+(n[1]-m[1])*w}
}
export const canStrike=r=>!r.finish&&!r.attack&&!r.shove&&!r.fail&&!r.hit&&!r.cd&&r.jump<0
const vulnerable=o=>!o.finish&&o.guard<=0&&o.fail<=.10&&!(o.jump>.13&&o.jump<.85)
export class Meet{
 constructor(random=Math.random){
  this.rand=random;this.time=0;this.done=false;this.finishers=[];this.events=[];this.debt=0;this.impacts=[]
  this.course=buildCourse(random);this.front=0;this.carrots=sow(this.course,random)
  for(let o of this.course)o.bands=makeBands(o)
  this.list=[2,3,1,4,0,5].map((l,i)=>({i,l,x:xAt(l),d:0,v:0,scale:1,slow:0,ramp:0,jumps:0,top:7.55,phase:random(),facing:0,dashMix:0,apex:.52,step:i,obs:0,clears:0,strikes:0,butts:0,attempts:0,shoves:0,want:'',patience:0,attack:null,hitDir:1,hit:0,cd:i?1.2+random()*2.4:0,shove:0,jump:-1,fail:0,guard:0,boost:0,sweet:0,zest:0,place:0,bites:0,kicks:0,move:0,lean:0,think:1+random(),decided:-1,draft:0,goal:l,threat:0,wet:0,replans:0,dodges:0,mark:'',fault:'',precise:false,finish:0,xPush:0}))
  this.me=this.list[0]
 }
 rank(r=this.me){return r.finish?this.finishers.indexOf(r)+1:this.position(r)}
 position(r){let n=1;for(const o of this.list)if(o!==r&&(o.finish||o.d>r.d+.001))n++;return n}
 move(r,s){if(!r.finish&&r.fail<.35&&r.hit<.35&&(!r.attack||r.attack.t>.42)){r.l=clamp(r.l+s,0,5);r.move=.28}}
 jump(r){
  r.want=''
  if(r.jump<0&&r.hit<.23&&(!r.attack||r.attack.t>.415)&&r.fail<.26&&!r.finish){let o=this.course[r.obs],key=o?.lanes[r.l],eta=o?takeoffTime(r,o.d+offset(key)-r.d):1
   // The leading foot reaches a high bar or the first rail before the hip.
   r.apex=(o&&jumpTiles.includes(key)&&eta>=.243&&eta<=.746)?clamp(eta-(key==='H'?.035:key==='W'?.046:0),.29,.687):.52
   startJump(r);r.jump=0;r.shove=0;r.attack=null;return true}
  return false
 }
 near(r,body=false){
  let best,bestD=Infinity
  for(let o of this.list){
   if(o===r||!vulnerable(o))continue
   let dx=o.x-r.x,dz=o.d-r.d
   if(body){if(abs(dx)>.9||abs(dz)>.54)continue}
   else{
    dz+=clamp((o.v-r.v)*.33,-.34,.34)+.075
    if(dz<-.28||dx*dx+dz*dz>1.34**2)continue
   }
   let d=dx*dx+dz*dz-(dz>.18?.16:0)
   if(d<bestD){best=o;bestD=d}
  }
  return best
 }
 // The player's two attack keys always answer: at once, or as soon as the
 // feet are back on the ground.
 strike(r,key){
  if(r.finish)return false
  if(canStrike(r)){r.want='';return key==='butt'?this.headbutt(r):this.push(r)}
  r.want=key;r.patience=PATIENCE;return false
 }
 // With nobody in reach the player strikes the air, towards whoever is nearest.
 side(r){
  let best=9,to=r.x>0?-1:1
  for(const o of this.list)if(o!==r&&!o.finish&&abs(o.d-r.d)<3){const w=abs(o.x-r.x)+abs(o.d-r.d);if(w<best){best=w;to=sign(o.x-r.x)||to}}
  return to
 }
 headbutt(r){
  if(!canStrike(r))return false
  let o=this.near(r)
  if(!o){
   if(r.i)return false
   const dir=this.side(r);r.attack={t:0,target:-1,dir,turn:-.5,step:.2,nx:dir*.5,nz:.87,spent:false};r.attempts++
   return true
  }
  const dx=o.x-r.x,dz=o.d-r.d+clamp((o.v-r.v)*.33,-.34,.34)+.075
  const dir=sign(dx)||(r.x>0?-1:1),dist=Math.hypot(dx,dz)||1
  r.attack={t:0,target:o.i,dir,turn:Math.atan2(abs(dx),dz)-1.36,step:clamp(dist-.872,0,.414),nx:dx/dist,nz:dz/dist,spent:false}
  o.threat=.44;r.attempts++;r.cd=r.i?2.52:0
  return true
 }
 resolve(r,dt){
  const a=r.attack
  if(!a||r.finish)return
  a.t+=dt
  if(a.t>=duration){r.attack=null;return}
  if(a.spent||a.t<duration*.304)return
  if(a.t>duration*.524){
   a.spent=true
   if(!r.i)this.events.push(['空振り',.45])
   return
  }
  const contact=strikePose(r)
  // Forehead sphere against the other runner's upright neck capsule. Both
  // players have moved since the button press. Never retarget a dodge.
  const o=(a.target<0?this.list.filter(o=>o!==r):[this.list[a.target]]).find(o=>vulnerable(o)&&Math.hypot(contact.hx-o.x,contact.hz-o.d-.075,contact.hy-clamp(contact.hy,1.03,1.55))<=.246)
  if(!o)return
  a.spent=true;r.strikes++;r.butts++
  this.impact(r,o,a.dir,true,contact.hx,contact.hy,contact.hz)
 }
 impact(r,o,dir,strong,x,y,d){
  o.think=0;o.attack=null;o.shove=0;o.hit=o.hitDuration=strong?.92:.52;o.hitDir=dir;o.guard=strong?3.1:2.25
  o.jump=-1;o.xPush=dir*(strong?2.05:2.88);o.boost=o.sweet=0
  o.v*=strong?.27:.68
  if(strong)r.boost=.52
  this.impacts.push({x,y,d,t:0,strong,player:!r.i||!o.i})
  if(!r.i)this.events.push([strong?'頭突き命中！':'体当たり成功',.67])
  if(!o.i)this.events.push([strong?'頭突きで失速！':'押された！',.74])
 }
 push(r){
  if(!canStrike(r))return false
  let o=this.near(r,true)
  if(!o&&r.i)return false
  r.lean=o?sign(o.x-r.x)||1:this.side(r);r.shove=.58;r.cd=r.i?1.75:0;r.bump=o?o.i:-1;r.shoves++
  return true
 }
 bump(r){
  if(r.bump==null||r.shove>.426)return
  if(r.shove<.246){if(r.bump<0&&!r.i)this.events.push(['空振り',.45]);r.bump=null;return}
  const o=(r.bump<0?this.list.filter(o=>o!==r):[this.list[r.bump]]).find(o=>vulnerable(o)&&abs(o.x-r.x)<=.918&&abs(o.d-r.d)<=.54&&sign(o.x-r.x)===r.lean)
  if(!o)return
  r.bump=null
  r.strikes++
  this.impact(r,o,r.lean,false,(o.x+r.x)*.5,1.11,o.d)
 }
 bot(r,dt){steer(this,r,dt)}
 tick(dt){
  this.time+=dt
  for(let i=this.impacts.length-1;i>=0;i--)if((this.impacts[i].t+=dt)>.35)this.impacts.splice(i,1)
  // Sample all six positions before any runner advances. Following closely
  // can save effort, but cannot exceed the temporary speed after a successful attack.
  for(let r of this.list){
   r.draft=0
   if(r.finish||r.hit||r.fail)continue
   for(let other of this.list){
    const gap=other.d-r.d
    if(other===r||other.finish||gap<.48||gap>10)continue
    const inLine=clamp((2.45-abs(other.x-r.x))/1.46,0,1)
    r.draft=max(r.draft,.32*inLine*min(1,(10-gap)/3))
   }
  }
  let finish=[]
  for(let r of this.list){
   if(r.finish)continue
   for(let key of timers)r[key]=max(0,r[key]-dt)
   if(r.jump>=0){r.jump+=dt;if(r.jump>1.04)r.jump=-1}
   if(r.i)this.bot(r,dt);else if(this.pilot)this.pilot(this)
   if(r.want){if(r.patience<=0)r.want='';else if(canStrike(r))this.strike(r,r.want)}
   r.dashMix=clamp(r.dashMix+(r.boost>0||r.sweet>0?1:-1)*dt*7,0,1)
   let target=r.top+(r.sweet>0?r.zest:r.boost>0?.55:r.draft)
   if(r.wet>0)target*=.81
   if(r.fail>0)target*=.41
   if(r.hit>0)target*=r.hit>.53?.287:.72
   stepSpeed(r,target,dt)
   r.d+=r.v*dt;let priorX=r.x
   let dx=clamp(xAt(r.l)-r.x,-3.95*dt,3.95*dt)
   if(r.attack&&r.attack.t<.46)dx*=.08
   if(r.jump>.21&&r.jump<.72)dx*=.48
   r.x=clamp(r.x+dx*(r.hit>.29?.1:1)+dt*r.xPush,-3.26,3.26)
   let vx=(r.x-priorX)/dt
   r.facing+=(clamp(Math.atan2(vx,max(3,r.v)),-.49,.49)-r.facing)*(1-Math.exp(-dt*16))
   r.phase=(r.phase+dt*Math.hypot(vx,r.v)/4.16)%1
   r.xPush*=Math.exp(-dt*4)
   this.front=min(LENGTH,max(this.front,r.d))
   const o=this.course[r.obs]
   if(o)cross(this,r,o)
   if(r.d>=LENGTH){r.finish=this.time-(r.d-LENGTH)/max(r.v,.01);r.d=LENGTH;finish.push(r)}
  }
  forage(this,dt)
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
   let a=this.list[i],b=this.list[j]
   if(a.finish||b.finish||abs(a.d-b.d)>.67||abs(a.x-b.x)>.56)continue
   let dir=a.x<b.x?-1:1,amt=(.56-abs(a.x-b.x))*.5
   a.x=clamp(a.x+dir*amt,-3.4,3.4);b.x=clamp(b.x-dir*amt,-3.4,3.4)
   if(a.l===b.l){let lag=a.d<b.d?a:b;if(lag.i&&lag.jump<0)lag.think=0}
  }
  const first=Math.floor(this.time*100+.5)%6
  for(let j=0;j<6;j++){let r=this.list[(j+first)%6];if(r.finish)continue;if(r.attack)this.resolve(r,dt);if(r.shove)this.bump(r)}
  this.finishers.push(...finish.sort((a,b)=>a.finish-b.finish))
  if(this.me.finish)this.done=true
 }
 advance(dt){
  this.debt+=dt
  while(this.debt>=1/100&&!this.done){this.tick(.01);this.debt-=.01}
 }
}
