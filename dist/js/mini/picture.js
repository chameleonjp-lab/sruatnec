import {puppet,upper,INK,CLAY,WINE,LINEN} from '../story/puppet.js'
import {figures} from '../story/figures.js'
import {GOLD,meander,tongues,rays,king,wizard,TORSO,cloak,spread,burst} from '../story/pictures.js'
import {coats} from '../ui.js'
import {ZONE} from './run.js'
// The small game as a band that runs round the vase. By day black figures on
// clay, by night the other way round, as the later painters did it. Whatever
// can be touched is painted in the full colour, everything behind it is faint.
const {PI,sin,cos,min,max,abs,floor,ceil}=Math
const clamp=v=>max(0,min(1,v)),mix=(a,b,k)=>a+(b-a)*k,up=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const DAY={ink:INK,back:CLAY,far:'#bd673a',mid:'#a4552f',dim:'#8d4627',lin:LINEN,wine:WINE,water:'#7d3d24'}
const NIGHT={ink:CLAY,back:INK,far:'#35201a',mid:'#4c2b20',dim:'#653a28',lin:LINEN,wine:WINE,water:'#5b2f20'}
export const places=[['競技場',DAY],['オリーブの丘',DAY],['神殿の道',DAY],['夜の海',NIGHT],['ピラミッド',NIGHT]]
export const placeAt=d=>places[floor(max(0,d)/ZONE)%places.length]
const poly=(g,p,fill)=>{g.fillStyle=fill;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,-y):g.moveTo(x,-y));g.closePath();g.fill()}
const slab=(g,x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,-y-h,w,h)}
const dot=(g,x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,-y,r,0,7);g.fill()}
const rope=(g,color,w,draw)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();draw();g.stroke()}
// Copies at even distances, of which only the visible ones are painted.
const row=(from,step,l,r,wide,f)=>{for(let i=floor((from-l-wide)/step);i<=ceil((from+r+wide)/step);i++)f(i*step-from,i)}
const tint=new Map(),flat=(name,c)=>{const key=name+c;if(!tint.has(key))tint.set(key,{...Object.fromEntries(Object.keys(figures[name]).map(k=>[k,c])),mane:c});return tint.get(key)}
// ---- behind the course ----
function hills(g,P,cam,l,r,f,step,high,color){row(cam*f,step,l,r,step,(x,i)=>{const h=high*(.6+.6*spread(i*3+step));poly(g,[[x-step*.95,0],[x-step*.3,h*.8],[x-.1,h],[x+step*.34,h*.72],[x+step*.95,0]],color)})}
function tree(g,x,h,P,n){
 rope(g,P.mid,.13,()=>{g.moveTo(x,0);g.quadraticCurveTo(x+.18,-h*.35,x-.02,-h*.62);g.moveTo(x+.06,-h*.36);g.quadraticCurveTo(x+.4,-h*.5,x+.46,-h*.68)})
 for(const [a,b,q] of [[-.62,.7,.5],[.1,.92,.58],[.78,.74,.5],[.16,.66,.5]]){g.fillStyle=P.mid;g.beginPath();g.ellipse(x+a*h*.33+.1,-h*b,h*.33*q,h*.2*q+.12,0,0,7);g.fill()
  for(let i=0;i<13;i++){const u=i*.483+n,e=1+.12*spread(i+n);g.save();g.translate(x+a*h*.33+.1+cos(u)*h*.33*q*e,-h*b+sin(u)*(h*.2*q+.12)*e);g.rotate(u*.6+spread(i)*.8);g.beginPath();g.ellipse(0,0,.15,.05,0,0,7);g.fill();g.restore()}}
 g.fillStyle=P.back;for(let i=0;i<9;i++){g.save();g.translate(x+.1+(spread(n+i*3)-.5)*h*.5,-h*(.66+.28*spread(n*3+i)));g.rotate(spread(i+n)*3);g.beginPath();g.ellipse(0,0,.085,.026,0,0,7);g.fill();g.restore()}
}
function shaft(g,x,h,c,line){slab(g,x-.2,0,.4,.1,c);poly(g,[[x-.15,.1],[x+.15,.1],[x+.12,h-.2],[x-.12,h-.2]],c);poly(g,[[x-.12,h-.2],[x+.12,h-.2],[x+.23,h-.08],[x-.23,h-.08]],c);slab(g,x-.25,h-.09,.5,.09,c);rope(g,line,.018,()=>{for(const q of [-.06,0,.06]){g.moveTo(x+q,-.14);g.lineTo(x+q*.8,-h+.24)}})}
function crowd(g,P,cam,l,r,t,joy){
 joy=up(joy,.32,.85)
 g.save();g.beginPath();g.rect(-l-1,-3,l+r+2,3-.95);g.clip()
 row(cam*.6,.62,l,r,.4,(x,i)=>{
  const k=spread(i+8),wave=joy*(spread(i+9)<.8?1:.2),hop=max(0,sin(t*(6+2*spread(i+5))+i*2))*.09*joy,c=k<.5?P.mid:P.dim,w=sin(t*(7+3*spread(i+1))+i)
  puppet(g,'man',{armL:mix(-14,-158-22*k,wave)+w*12*wave,handL:-20,armR:mix(-6,-190+26*k,wave)-w*12*wave,handR:mix(-16,12,wave),head:-6*wave},{x,y:hop+.09*(k-.5),s:.86+.08*spread(i+2),face:-1,only:upper.man,edge:P.back,tone:flat('man',c),dress:k>.35&&k<.75?{chest:q=>cloak(q,TORSO,k<.55?P.dim:P.mid)}:{}})
 })
 g.restore()
 slab(g,-l-1,.88,l+r+2,.12,P.mid);const n=ceil((l+r)/1.6)+2,o=(cam*.6)%1.6;for(let i=0;i<n;i++)slab(g,-l-o+i*1.6-.05,0,.1,.9,P.mid)
 g.save();g.globalAlpha=.55;rope(g,P.mid,.05,()=>{g.moveTo(-l-1,-.45);g.lineTo(r+1,-.45)});g.restore()
}
function sun(g,x,y,rr,c,t,calm){g.save();g.translate(x,-y);g.rotate(calm?0:t*.05);g.fillStyle=c;for(let i=0;i<16;i++){g.rotate(PI/8);g.beginPath();g.moveTo(rr*1.18,-rr*.13);g.lineTo(rr*1.75,0);g.lineTo(rr*1.18,rr*.13);g.fill()}g.beginPath();g.arc(0,0,rr,0,7);g.fill();g.restore()}
function waves(g,from,y,l,r,c,s=1,w=.035){rope(g,c,w,()=>row(from,.62*s,l,r,.6,x=>{g.moveTo(x-.31*s,-y);g.quadraticCurveTo(x-.12*s,-y-.02,x-.04*s,-y-.2*s);g.quadraticCurveTo(x+.12*s,-y-.34*s,x+.2*s,-y-.17*s);g.quadraticCurveTo(x+.16*s,-y-.07*s,x+.08*s,-y-.14*s);g.moveTo(x+.31*s,-y);g.quadraticCurveTo(x+.02*s,-y-.01,x-.02*s,-y-.12*s)}))}
const far=[
 // The stadium, with everybody who wants to laugh.
 (g,P,cam,l,r,high,t,calm,joy)=>{
  sun(g,r*.55,high*.76,.5,P.far,t,calm);hills(g,P,cam,l,r,.14,3.6,1.9,P.far);cranes(g,P,cam,l,r,high,t,calm)
  row(cam*.6,6.2,l,r,1,x=>{rope(g,P.mid,.06,()=>{g.moveTo(x,-1);g.lineTo(x,-3.5)});const w=calm?0:.12*sin(t*3+x);poly(g,[[x,3.5],[x+.62,3.38+w],[x+1.15,3.18-w],[x+.6,3.02+w],[x,2.86]],P.mid)})
  crowd(g,P,cam,l,r,calm?0:t,joy)
 },
 (g,P,cam,l,r,high,t,calm)=>{
  sun(g,r*.5,high*.72,.46,P.far,t,calm);hills(g,P,cam,l,r,.12,4.4,2.5,P.far);cranes(g,P,cam,l,r,high,t,calm);hills(g,P,cam,l,r,.26,2.9,1.25,P.far)
  row(cam*.5,3.5,l,r,1.2,(x,i)=>tree(g,x+spread(i)*1.1,2.6+.9*spread(i+4),P,i))
  // Grazing horses that are still whole.
  row(cam*.5,9.7,l,r,1.4,(x,i)=>puppet(g,'horse',{neck:62+(calm?0:5*sin(t*1.3+i)),face:-18,tail:calm?0:9*sin(t*2+i)},{x:x+2.1,y:.22,s:.66,face:i%2?1:-1,edge:P.back,tone:flat('horse',P.dim)}))
 },
 (g,P,cam,l,r,high,t,calm)=>{
  hills(g,P,cam,l,r,.1,4.8,2.3,P.far)
  row(cam*.22,11,l,r,3,x=>{for(let i=0;i<6;i++)slab(g,x-1.5+i*.56,1.1,.2,1.5,P.far);slab(g,x-1.8,2.6,3.6,.22,P.far);poly(g,[[x-1.95,2.82],[x+1.95,2.82],[x,3.75]],P.far);poly(g,[[x-3,0],[x+3,0],[x+1.9,1.1],[x-1.9,1.1]],P.far)})
  const top=min(high-.75,4.1);row(cam*.55,2.5,l,r,.6,x=>shaft(g,x,top,P.mid,P.back));slab(g,-l-1,top,l+r+2,.12,P.mid);slab(g,-l-1,top+.46,l+r+2,.1,P.mid)
  g.save();g.translate(-((cam*.55)%2.5),0);meander(g,-l-2.5,-top-.42,l+r+5,.27,P.mid);g.restore()
  row(cam*.55,5,l,r,.6,(x,i)=>{const y=2.35,w=calm?0:.03*sin(t*11+i);poly(g,[[x+1.05,y],[x+1.45,y],[x+1.3,y-.25],[x+1.2,y-.25]],P.mid);rope(g,P.mid,.05,()=>{g.moveTo(x+1.25,-y);g.lineTo(x+1.25,0)});poly(g,[[x+1.1,y+.03],[x+1.14,y+.25],[x+1.25+w,y+.52],[x+1.37,y+.24],[x+1.4,y+.03]],'#e8a14f')})
 },
 (g,P,cam,l,r,high,t,calm)=>{
  sky(g,P,cam,l,r,high,t,calm);dot(g,r*.55,high*.74,.52,'#c9ab7c');dot(g,r*.55+.2,high*.74+.08,.44,P.back)
  hills(g,P,cam,l,r,.08,5.2,1.7,P.far)
  row(cam*.3,8.5,l,r,2.4,(x,i)=>{const y=.42+(calm?0:.07*sin(t*1.3+i*2));boat(g,x,y,P)})
  slab(g,-l-1,0,l+r+2,.42,P.far);for(const [f,y,c] of [[.3,.42,P.dim],[.42,.2,P.dim],[.56,-.02,P.dim]])waves(g,cam*f+(calm?0:t*.35),y,l,r,c)
  row(cam*.42,13,l,r,1.4,(x,i)=>{const u=calm?.5:(t*.42+spread(i))%1;if(u<.62){const q=u/.62,y=.1+1.25*sin(q*PI);g.save();g.translate(x+q*1.9,-y);g.rotate(-cos(q*PI)*.95);g.fillStyle=P.dim;g.beginPath();g.moveTo(-.62,.02);g.quadraticCurveTo(-.05,-.42,.55,.02);g.lineTo(.74,.08);g.quadraticCurveTo(.1,.2,-.62,.02);g.lineTo(-.84,-.14);g.lineTo(-.78,.14);g.closePath();g.fill();g.beginPath();g.moveTo(-.1,-.18);g.lineTo(-.2,-.42);g.lineTo(.14,-.18);g.fill();g.restore()}})
 },
 (g,P,cam,l,r,high,t,calm)=>{
  sky(g,P,cam,l,r,high,t,calm);dot(g,r*.5,high*.76,.5,'#c9ab7c')
  row(cam*.16,7.4,l,r,3.4,(x,i)=>{const h=2.1+1.2*spread(i);poly(g,[[x-h*.98,0],[x,h],[x+h*.98,0]],P.far);poly(g,[[x,h],[x+h*.98,0],[x+h*.3,0]],P.mid)})
  hills(g,P,cam,l,r,.34,4.1,.5,P.far)
  row(cam*.52,5.3,l,r,1.2,(x,i)=>{const h=2.1+.6*spread(i+2),s=calm?0:.06*sin(t*1.6+i);x+=spread(i)*1.6;rope(g,P.dim,.12,()=>{g.moveTo(x,0);g.quadraticCurveTo(x+.2,-h*.5,x+.06+s,-h)});g.fillStyle=P.dim;for(let q=0;q<8;q++){g.save();g.translate(x+.06+s,-h);g.rotate(q*PI/4+.2+s);g.beginPath();g.moveTo(0,-.05);g.quadraticCurveTo(.4,-.24,.8,.12);g.quadraticCurveTo(.36,-.04,0,.05);g.fill();g.restore()}})
 }
]
function sky(g,P,cam,l,r,high,t,calm){row(cam*.03,.9,l,r,.3,(x,i)=>{const y=high*(.42+.55*spread(i+20)),a=calm?.6:.45+.4*sin(t*1.7+i*2.1),s=.035+.04*spread(i+3);g.globalAlpha=max(.08,a)*.8;g.fillStyle=LINEN;g.beginPath();for(let k=0;k<8;k++){const q=k*PI/4,w=k%2?s*.35:s*1.4;g.lineTo(x+spread(i)*.8+cos(q)*w,-y+sin(q)*w)}g.fill()});g.globalAlpha=1}
function boat(g,x,y,P){
 g.fillStyle=P.dim;g.beginPath();g.moveTo(x-1.25,-.35-y);g.quadraticCurveTo(x-.8,.08-y,x+.7,.02-y);g.quadraticCurveTo(x+1.2,-.04-y,x+1.38,-.9-y);g.quadraticCurveTo(x+1.06,-.4-y,x+.5,-.36-y);g.closePath();g.fill()
 slab(g,x-.04,y+.3,.08,1.9,P.dim);g.beginPath();g.moveTo(x-.8,-y-2.05);g.lineTo(x+.8,-y-2.05);g.quadraticCurveTo(x+1.02,-y-1.4,x+.68,-y-.85);g.lineTo(x-.68,-y-.85);g.quadraticCurveTo(x-.46,-y-1.4,x-.8,-y-2.05);g.fill()
 rope(g,P.back,.04,()=>{for(const q of [-.4,0,.4]){g.moveTo(x+q,-y-1.98);g.quadraticCurveTo(x+q+.2,-y-1.4,x+q*.86,-y-.92)}})
 rope(g,P.dim,.05,()=>{for(let i=0;i<5;i++){g.moveTo(x-.7+i*.32,-y-.12);g.lineTo(x-.92+i*.32,-y+.2)}})
}
// Cranes on their way south, in a wedge.
function cranes(g,P,cam,l,r,high,t,calm){row(cam*.09-(calm?0:t*.3),9,l,r,3,(x,i)=>{for(let k=0;k<5;k++){const q=x-abs(k-2)*.78,y=high*(.58+.1*spread(i))+(k-2)*.3,f=calm?.5:.25+.75*sin(t*5+k*.9);g.fillStyle=P.mid;g.beginPath();g.moveTo(q+.42,-y-.05);g.quadraticCurveTo(q+.12,-y-.02,q+.02,-y-.035);g.quadraticCurveTo(q-.12,-y-.06,q-.34,-y+.01);g.quadraticCurveTo(q-.1,-y+.07,q+.06,-y+.035);g.closePath();g.fill();g.beginPath();g.moveTo(q+.07,-y-.02);g.quadraticCurveTo(q+.02,-y-.2*f,q-.13,-y-.36*f);g.quadraticCurveTo(q-.13,-y-.14*f,q-.1,-y);g.fill()}})}
// ---- on the course ----
function jar(g,x,h,w,P,n=0){
 g.save();g.translate(x,0);g.scale(w/1.3,h/1.78);g.fillStyle=P.ink;rope(g,P.ink,.1,()=>{for(const q of [-1,1]){g.moveTo(q*.17,-1.62);g.bezierCurveTo(q*.66,-1.72,q*.66,-1.3,q*.42,-1.14)}})
 g.beginPath();g.moveTo(-.26,-1.78);g.lineTo(.26,-1.78);g.lineTo(.18,-1.66);g.bezierCurveTo(.12,-1.4,.24,-1.3,.42,-1.18);g.bezierCurveTo(.74,-.9,.64,-.4,.32,-.16);g.lineTo(.32,0);g.lineTo(-.32,0);g.lineTo(-.32,-.16);g.bezierCurveTo(-.64,-.4,-.74,-.9,-.42,-1.18);g.bezierCurveTo(-.24,-1.3,-.12,-1.4,-.18,-1.66);g.closePath();g.fill()
 g.save();g.clip();g.fillStyle=P.lin;g.fillRect(-.8,-1.02,1.6,.42);g.fillStyle=P.wine;g.fillRect(-.8,-.5,1.6,.07);g.fillRect(-.8,-1.16,1.6,.07);meander(g,-.8,-.98,1.6,.33,n%2?WINE:INK);g.restore();g.restore()
}
const things={
 jar:(g,o,P)=>jar(g,0,o.h+.04,o.w+.12,P,o.id),
 jars:(g,o,P)=>{jar(g,-.29,o.h-.02,.58,P,o.id);jar(g,.29,o.h+.05,.62,P,o.id+1)},
 fence(g,o,P){const h=o.h,w=.3;for(const x of [-w,w]){slab(g,x-.055,0,.11,h+.1,P.ink);dot(g,x,h+.12,.075,P.lin)}rope(g,P.ink,.085,()=>{g.moveTo(-w,-.14);g.lineTo(w,-h+.1);g.moveTo(w,-.14);g.lineTo(-w,-h+.1)});slab(g,-w-.12,h-.09,2*w+.24,.1,P.lin);slab(g,-w-.12,h-.02,2*w+.24,.025,P.ink)},
 log(g,o,P){const h=o.h,w=o.w/2;g.fillStyle=P.ink;g.beginPath();g.roundRect(-w,-h,2*w,h,h/2);g.fill();rope(g,P.back,.022,()=>{for(const q of [.3,.52,.74]){g.moveTo(-w+.15,-h*q);g.lineTo(w-.42,-h*q-(q-.5)*.05)}});dot(g,w-h/2,h/2,h/2-.03,P.lin);rope(g,P.wine,.03,()=>{for(let a=0;a<15;a++){const q=.02+a*.0115;g.lineTo(w-h/2+cos(a*.9)*q,-h/2+sin(a*.9)*q)}});poly(g,[[-.32,h-.03],[-.42,h+.2],[-.22,h+.12],[-.16,h-.03]],P.ink)},
 stump(g,o,P){const h=o.h,w=o.w/2;g.fillStyle=P.ink;g.beginPath();g.moveTo(-w-.05,0);g.lineTo(-w,-h+.24);g.quadraticCurveTo(-w,-h-.03,0,-h-.03);g.quadraticCurveTo(w,-h-.03,w,-h+.24);g.lineTo(w+.05,0);g.fill();rope(g,P.lin,.03,()=>{g.moveTo(-w+.08,-.1);g.lineTo(-w+.1,-h+.28);g.quadraticCurveTo(-w+.1,-h+.08,0,-h+.08);g.quadraticCurveTo(w-.1,-h+.08,w-.1,-h+.28);g.lineTo(w-.08,-.1)});g.save();g.translate(-.02,-.18);puppet(g,'slow',{thighL:-24,thighR:18,shinL:20},{s:.3,edge:P.ink,tone:flat('slow',P.lin)});g.restore()},
 fire(g,o,P,t,calm){const h=o.h-.3;rope(g,P.ink,.06,()=>{g.moveTo(-.24,0);g.lineTo(-.1,-h);g.moveTo(.24,0);g.lineTo(.1,-h);g.moveTo(-.17,-h*.42);g.lineTo(.17,-h*.42)});poly(g,[[-.29,h+.02],[.29,h+.02],[.16,h-.16],[-.16,h-.16]],P.ink)
  const s=calm?0:sin(t*11+o.id)*.05;for(const [k,c] of [[1,P===DAY?WINE:'#e2773c'],[.7,GOLD],[.38,'#fff3cf']]){g.fillStyle=c;g.beginPath();g.moveTo(-.24*k,-h-.02);g.quadraticCurveTo(-.3*k,-h-.24*k,s*k,-h-(.46+(calm?0:.05*sin(t*17+o.id)))*k);g.quadraticCurveTo(.3*k,-h-.22*k,.24*k,-h-.02);g.fill()}},
 pillar(g,o,P){const h=o.h;slab(g,-.31,0,.62,.12,P.ink);poly(g,[[-.24,.12],[.24,.12],[.215,h-.1],[.1,h+.04],[.02,h-.08],[-.1,h+.06],[-.215,h-.04]],P.ink);rope(g,P.back,.024,()=>{for(const q of [-.11,0,.11]){g.moveTo(q,-.17);g.lineTo(q*.9,-h+.17)}});slab(g,-.26,.2,.52,.05,P.lin);slab(g,-.31,.05,.62,.025,P.lin)},
 owl(g,o,P,t,calm){const f=calm?.2:sin(t*13+o.id),y=-o.h/2+(calm?0:.03*sin(t*3));g.save();g.translate(0,y);
  for(const s of [-1,1]){g.fillStyle=P.ink;g.beginPath();g.moveTo(s*.06,-.08);g.quadraticCurveTo(s*.3,-.2-.22*f,s*.56,-.1-.34*f);g.quadraticCurveTo(s*.42,.05-.12*f,s*.1,.14);g.fill();rope(g,P.lin,.02,()=>{g.moveTo(s*.16,-.02-.06*f);g.lineTo(s*.44,-.08-.24*f);g.moveTo(s*.16,.05-.03*f);g.lineTo(s*.36,-.01-.14*f)})}
  g.fillStyle=P.ink;g.beginPath();g.ellipse(0,.02,.17,.24,0,0,7);g.fill();poly(g,[[-.16,.12],[-.15,.3],[-.03,.2]],P.ink);poly(g,[[.16,.12],[.15,.3],[.03,.2]],P.ink)
  g.fillStyle=P.lin;for(let i=0;i<5;i++){g.beginPath();g.ellipse(-.07+(i%3)*.07,.1+floor(i/3)*.07,.016,.026,0,0,7);g.fill()}
  for(const s of [-1,1]){dot(g,s*.075,.06,.072,GOLD);dot(g,s*.075-.012,.06,.034,INK)}poly(g,[[-.03,.02],[.03,.02],[0,-.06]],P.wine);g.restore()}
}
function carrot(g,x,y,t,calm,seed){
 g.save();g.translate(x,-y-(calm?0:.06*sin(t*3.4+seed)));const q=g.createRadialGradient(0,0,.05,0,0,.44);q.addColorStop(0,'#fff0b8cc');q.addColorStop(1,'#fff0b800');g.fillStyle=q;g.fillRect(-.5,-.5,1,1)
 g.rotate(.62);g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#4f6b35';g.lineWidth=.035;g.beginPath();g.moveTo(0,-.16);for(const [a,b] of [[-.17,-.4],[-.05,-.29],[.02,-.47],[.06,-.29],[.19,-.38]])g.lineTo(a,b);g.closePath();g.stroke();g.fill()
 g.lineWidth=.055;g.fillStyle='#ff9a2e';g.beginPath();g.moveTo(-.115,-.17);g.quadraticCurveTo(0,-.25,.115,-.17);g.quadraticCurveTo(.1,.1,0,.34);g.quadraticCurveTo(-.1,.1,-.115,-.17);g.closePath();g.stroke();g.fill()
 rope(g,INK,.02,()=>{g.moveTo(-.1,-.07);g.lineTo(0,-.05);g.moveTo(.085,.04);g.lineTo(0,.06)});g.restore()
}
// ---- the runner ----
const lerp=(a,b,k)=>{const o={};for(const n in a)o[n]=mix(a[n],b[n]??0,k);return o}
function gait(c){c*=2*PI;return {hips:5,neck:7+2*sin(c*2),face:-3,thighL:-9-31*sin(c),shinL:34+31*cos(c),footL:0,thighR:-9+31*sin(c),shinR:34-31*cos(c),footR:0}}
const RISE={hips:1,neck:0,face:-9,thighL:-66,shinL:88,footL:14,thighR:-20,shinR:78,footR:24},DROP={hips:9,neck:16,face:-2,thighL:-44,shinL:26,footL:-10,thighR:-6,shinR:30,footR:4}
function runner(g,s,P){
 g.save()
 const under=s.y<-.02?s.things.find(o=>o.k==='gap'&&abs(o.x-s.at)<o.w/2+.4):null
 if(under){g.beginPath();g.rect(-20,-30,60,30);g.rect(under.x-under.w/2-s.cam,-.01,under.w,3);g.clip()}
 const {coat,cam,y,vy,air,t,fell,squash}=s,[,light,dark]=coats[coat],night=P===NIGHT,pale=[2,4,5].includes(coat)
 const legs=night?Object.fromEntries(['hips','thighL','thighR','shinL','shinR','footL','footR'].map(k=>[k,CLAY])):{}
 const idle=s.stand>0?up(s.stand,.0,.9):0,a=s.calm?0:sin(t*2.3)
 let pose=lerp(lerp(gait(cam/3.1),{hips:0,neck:3*a,face:2*a,thighL:-8,shinL:8,thighR:7,shinR:4},idle),lerp(RISE,DROP,up(-vy,-3.5,4)),air),turn=0,h=y+abs(sin(cam/3.1*2*PI))*.045*(1-air)*(1-idle),x=0
 if(fell){
  const u=fell.t,k=up(u,0,.34);x=fell.pan
  if(fell.wet){h=u<.8?mix(fell.from,-2.3,up(u,0,.4)):mix(-2.3,-1.16,up(u,.8,1.05))+(s.calm?0:.035*sin(t*3));x+=min(0,(under?under.x+under.w/2-.62:s.at)-s.at)*up(u,.1,.5);pose={hips:0,neck:-6+3*a,face:-10,thighL:-20,shinL:20}}
  // Thrown on his back, with the legs in the air.
  else{turn=-86*k*k+4*sin(clamp((u-.36)/.2)*PI);x-=.35*up(u,0,.45);h=max(.17*k,fell.from*(1-u*u*8))+.16*sin(clamp((u-.32)/.22)*PI)
   const kick=clamp(1.7-u)*sin(u*16);pose=lerp(pose,{hips:0,neck:22,face:6,thighL:-46+24*kick,shinL:46+10*kick,footL:0,thighR:-22-24*kick,shinR:34,footR:0},k)}
 }
 g.save();g.translate(x,-h);const q=1-.13*squash;g.scale(1/Math.sqrt(q),q)
 if(s.safe>0&&!fell)g.globalAlpha=.55+.4*sin(t*22)
 g.lineJoin='round'
 puppet(g,'slow',pose,{turn,s:.98,edge:pale&&!night?INK:night?INK:LINEN,shut:fell?!fell.wet||t%2<.12:t%3.1>2.96,look:.4,tone:{...legs,neck:light,face:light,mane:coat===5?'#c9b48a':dark}})
 if(s.wreath&&!fell){g.save();g.translate(.17,-1.62);g.rotate((pose.hips+pose.neck)*PI/180);for(let j=0;j<9;j++){g.save();g.rotate(-1.75+j*.42);g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=.018;g.beginPath();g.ellipse(0,-.2,.075,.03,.5,0,7);g.stroke();g.fill();g.restore()}g.restore()}
 g.restore()
 // Water closes over whatever has fallen in.
 if(under){const x=under.x-under.w/2-s.cam;g.globalAlpha=.62;slab(g,x,-1.4,under.w,1.08,P.water);g.globalAlpha=1;g.save();g.beginPath();g.rect(x,0,under.w,1.4);g.clip();waves(g,s.cam+(s.calm?0:t*.6),-.34,3,20,P.lin,.8,.032);g.restore()}
 if(fell&&!fell.wet&&fell.t>.5)for(let i=0;i<4;i++){const q=(s.calm?0:t*3.4)+i*PI/2;star(g,x-1.62+cos(q)*.34,.62+sin(q)*.1,.055)}
 g.restore()
}
const star=(g,x,y,r)=>{g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.5:r*1.3;g.lineTo(x+cos(a)*q,-y+sin(a)*q)}g.closePath();g.stroke();g.fill()}
// ---- the whole band ----
export function frame(w,h,safe=0){
 const flat=w>h*1.15,b=flat?max(11,h*.032):max(16,h*.022),top=flat?max(50,safe+50):safe+max(112,(h-safe)*.185)
 const ph=flat?h-top-b*4.1:min(h*.46,w*.98,h-top-b*5-150),pw=min(w,1500),y=flat?top+b*1.2:top+b*2.6
 return {w,h,flat,band:b,x:(w-pw)/2,y,pw,ph}
}
// Metres that fit in: a little more when he runs faster.
export const reach=(L,speed)=>{const k=up(speed,4.5,7);return L.flat?min(L.pw/L.ph*4.7,mix(13,15,k)):mix(7.4,8.8,k)}
function side(g,index,s,l,r,high){
 const [,P]=places[index%places.length],{cam,t,calm}=s
 g.fillStyle=P.back;g.fillRect(-l-.1,-high-.1,l+r+.2,high+1.4)
 far[index%places.length](g,P,cam,l,r,high,t,calm,s.joy)
 if(index===0&&cam<16){const x=4.3-cam;g.save();poly(g,[[x-1.5,0],[x+1.5,0],[x+1.4,.8],[x-1.4,.8]],INK);meander(g,x-1.3,-.64,2.6,.15,CLAY);king(g,{x:x+.55,y:.8,s:.8,face:-1,lean:4,arm:[-62,-24],far:[mix(-60,-150,s.joy)+(calm?0:sin(t*8)*8*s.joy),-14],shut:t%3>2.88,gape:.4*s.joy});wizard(g,{x:x-.75,y:.8,s:.74,face:-1,arm:[-38,-44],t});g.restore()}
 // Ground, broken by ditches.
 const holes=s.things.filter(o=>o.k==='gap');let a=-l-.1;g.fillStyle=P.ink
 for(const o of [...holes,{x:cam+r+9,w:0}]){const q=min(r+.1,o.x-o.w/2-cam);if(q>a){slab(g,a,-1.4,q-a,1.4,P.ink);slab(g,a,-.09,q-a,.03,P.back)}a=max(a,o.x+o.w/2-cam)}
 for(const o of holes){const x=o.x-cam,q=o.w/2;if(x+q<-l||x-q>r)continue;g.save();g.beginPath();g.rect(x-q,0,o.w,1.4);g.clip();slab(g,x-q,-1.4,o.w,1.4,P.water);for(const [y,v] of [[-.42,.6],[-.68,-.4],[-.94,.3]])waves(g,cam+(calm?0:t*v),y,l,r,P.lin,.8,.032);g.restore();for(const e of [-1,1])slab(g,x+e*(q+.05)-.07,-.02,.14,.08,P.lin)}
 const m=1.2,o=cam%m;if(!s.tight)for(let i=-1;i*m-o-l<r+m;i++){const x=-l+i*m-o;if(holes.some(k=>abs(k.x-cam-x)<k.w/2+.35))continue;g.fillStyle=P.back;g.beginPath();g.ellipse(x,.34,.13,.03,0,0,7);g.fill()}
 for(const o of s.things){
  const x=o.x-cam;if(o.k==='gap'||x<-l-1||x>r+1)continue
  g.save();g.translate(x,-o.y)
  if(o.gone){g.globalAlpha=clamp(1-o.gone*1.5);g.translate(o.gone*5,-o.gone*(3.6-6*o.gone));g.rotate(o.gone*7)}
  things[o.k](g,o,P,t,calm);g.restore()
 }
 for(const c of s.carrots)if(!c.gone&&c.x-cam>-l-1&&c.x-cam<r+1)carrot(g,c.x-cam,c.y,t,calm,c.x)
 for(const p of s.dust){const k=p.t/p.life;g.globalAlpha=(1-k)*.8;const c=p.c==='dust'?P.dim:p.c;if(p.c==='dust')rope(g,c,.035,()=>g.arc(p.x-cam,-p.y,p.r*(.4+k),p.a,p.a+4.4));else dot(g,p.x-cam,p.y,p.r*(1-k*.6),c)}g.globalAlpha=1
 runner(g,s,P)
}
// The harvest: eight places for carrots, and the wreath they are good for.
function harvest(g,L,s){
 const u=L.flat?min(26,L.y*.44):min(34,L.w*.082),n=8,cx=L.flat?L.w*.5:L.w/2,y=L.flat?L.y-L.band*1.5-u*.72:L.y+L.ph+L.band*4.1+u*.7,x=cx-(n-1)/2*u
 for(let i=0;i<n;i++){
  const on=s.wreath||i<s.pips,z=u*(on?1.5+(s.pop&&i===s.pips-1?.7*s.pop:0):1.5);g.save();g.translate(x+i*u,y);g.scale(z,z);g.rotate(.5)
  if(on){g.fillStyle='#6f8d49';g.beginPath();g.moveTo(0,-.14);for(const [a,b] of [[-.17,-.38],[-.05,-.27],[.02,-.44],[.06,-.27],[.19,-.36]])g.lineTo(a,b);g.fill()}
  g.beginPath();g.moveTo(-.115,-.17);g.quadraticCurveTo(0,-.25,.115,-.17);g.quadraticCurveTo(.1,.1,0,.34);g.quadraticCurveTo(-.1,.1,-.115,-.17);g.closePath()
  if(on){g.fillStyle=s.wreath?GOLD:'#ff9a2e';g.fill()}else{g.strokeStyle='#cd744088';g.lineWidth=.035;g.stroke()}
  g.restore()
 }
 return {x:cx,y:y+u*.72}
}
// s: what the layer shows this moment. See play.js.
export function paint(g,w,h,s,{safe=0,make}={}){
 s.at=s.cam;if(s.fell){s.fell.pan=s.fell.wet?0:(w>h*1.15?0:1.05)*up(s.fell.t,.05,.75);s.cam-=s.fell.pan}
 const L=frame(w,h,safe),b=L.band,wide=reach(L,s.speed),k=L.pw/wide,l=wide*(L.flat?.2:.19),r=wide-l,ground=L.y+L.ph-.72*k,high=(ground-L.y)/k
 g.fillStyle='#140d0c';g.fillRect(0,0,w,h)
 g.save();g.beginPath();g.rect(L.x,L.y,L.pw,L.ph);g.clip()
 const shake=s.calm?0:s.shake*.05
 g.save();g.translate(L.x+l*k+shake*k*sin(s.t*61),ground+shake*k*cos(s.t*47));g.scale(k,k)
 const first=floor(max(0,s.cam-l)/ZONE),last=floor(max(0,s.cam+r)/ZONE)
 for(let i=first;i<=last;i++){
  if(first===last){side(g,i,s,l,r,high);break}
  const edge=last*ZONE-s.cam;g.save();g.beginPath();i===first?g.rect(-l-1,-high-1,edge+l+1,high+3):g.rect(edge,-high-1,r-edge+1,high+3);g.clip();side(g,i,s,l,r,high);g.restore()
 }
 // Two pictures are parted by an upright band.
 if(first!==last){const x=last*ZONE-s.cam;slab(g,x-.13,0,.26,high+.2,'#140d0c');slab(g,x-.17,0,.03,high+.2,CLAY);slab(g,x+.14,0,.03,high+.2,CLAY);g.fillStyle=GOLD;for(let y=.25;y<high;y+=.42){g.save();g.translate(x,-y);g.rotate(PI/4);g.fillRect(-.055,-.055,.11,.11);g.restore()}}
 if(s.flash>0)burst(g,0,s.y+.9,1.6,s.flash)
 g.restore()
 grain(g,L,make)
 g.restore()
 const x=L.x,ww=L.pw
 if(L.flat){meander(g,x,L.y-b*1.05,ww,b*.85,CLAY);meander(g,x,L.y+L.ph+b*.2,ww,b*.85,CLAY);rays(g,x,L.y+L.ph+b*1.3,ww,b)}
 else{tongues(g,0,L.y-b*2.65,w,b*1.2);meander(g,0,L.y-b*1.2,w,b*.95,CLAY);meander(g,0,L.y+L.ph+b*.25,w,b*.95,CLAY);rays(g,0,L.y+L.ph+b*1.45,w,b*1.4)}
 // The gloss of the vase. The right side stays clear: there comes the next one.
 const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#00000088');q.addColorStop(.12,'#00000010');q.addColorStop(.2,'#fff2d614');q.addColorStop(.28,'#fff2d600');q.addColorStop(.93,'#00000000');q.addColorStop(1,'#00000055');g.fillStyle=q;g.fillRect(0,0,w,h)
 const full=harvest(g,L,s)
 return {...L,row:full.y,ground,scale:k,left:l}
}
let speck
function grain(g,L,make){
 if(!speck&&make){speck=make(160,160);const q=speck.getContext('2d');for(let i=0;i<700;i++){q.fillStyle=spread(i)<.5?'#7a3414':'#ffd9a6';q.globalAlpha=.04+.07*spread(i+.5);const r=.4+1.4*spread(i+.2);q.fillRect(spread(i+.7)*160,spread(i+.9)*160,r,r)}}
 if(speck){g.fillStyle=g.createPattern(speck,'repeat');g.fillRect(L.x,L.y,L.pw,L.ph)}
}
