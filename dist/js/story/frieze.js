import {puppet,INK,CLAY,WINE,LINEN} from './puppet.js'
import {GOLD,meander} from './pictures.js'
import {coats} from '../ui.js'
// The choice of a coat, painted as a band of the vase: six runners side by
// side, the chosen one on a step with a wreath, already on the move.
const {PI,sin,cos,max,abs,min}=Math
const ready=coats.map(()=>0)
export function frieze(canvas,chosen,t,dt=1/60,calm=false){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 const r=min(2,globalThis.devicePixelRatio||1),W=Math.round(w*r),H=Math.round(h*r);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const g=canvas.getContext('2d'),step=w/coats.length,k=min((h-20)/2.16,step/.8)
 g.setTransform(r,0,0,r,0,0);g.fillStyle=CLAY;g.fillRect(0,0,w,h)
 const q=g.createRadialGradient(step*(chosen+.5),h*.5,0,step*(chosen+.5),h*.5,h*.9);q.addColorStop(0,'#ffd58aa8');q.addColorStop(1,'#ffd58a00');g.fillStyle=q;g.fillRect(0,0,w,h)
 g.fillStyle=INK;g.fillRect(0,h-11,w,11);meander(g,0,h-9,w,7,CLAY)
 coats.forEach(([,light,dark],i)=>{
  const on=ready[i]=calm?+(i===chosen):ready[i]+((i===chosen)-ready[i])*min(1,dt*9),x=step*(i+.5),c=t*1.35*2*PI,run=calm?0:on,a=calm?0:sin(t*1.9+i*1.3)
  g.save();g.translate(x,h-11);g.scale(k,k);g.lineJoin='round'
  if(on>.02){g.fillStyle=INK;g.fillRect(-.33,-.13*on,.66,.13*on);g.fillStyle=GOLD;g.fillRect(-.29,-.1*on,.58,.022)}
  const pale=i===2||i===5||i===4
  puppet(g,'slow',{hips:5*run,neck:2.2*a+7*run+2*sin(c*2)*run,face:-3*run+2*a,thighL:-8*(1-run)+run*(-9-31*sin(c)),shinL:8*(1-run)+run*(34+31*cos(c)),thighR:7*(1-run)+run*(-9+31*sin(c)),shinR:4*(1-run)+run*(34-31*cos(c))},
   {x:.05*run-.03,y:.13*on+abs(sin(c))*.035*run,s:.86+.12*on,edge:pale?INK:LINEN,shut:(t+i*.63)%3.1>2.96,tone:{neck:light,face:light,mane:i===5?'#c9b48a':dark}})
  if(on>.05){g.globalAlpha=on;g.fillStyle=GOLD;for(let j=0;j<9;j++){g.save();g.translate(.02,-(2.0+.02*a));g.rotate(-1.5+j*.37);g.beginPath();g.ellipse(0,-.17,.05,.02,.5,0,7);g.fill();g.restore()}g.globalAlpha=1}
  g.restore()
 })
}
