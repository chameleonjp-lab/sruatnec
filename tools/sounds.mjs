// Writes every sound of the race from arithmetic alone. No recording and no
// third-party sample is involved. Run from the project root:
//   node tools/sounds.mjs
// Any file can later be replaced by a recording with the same name.
import {writeFileSync,mkdirSync} from 'node:fs'
const RATE=24000,{PI,sin,exp,min,max,abs,floor,sqrt}=Math
let seed=1
const reseed=n=>{seed=n>>>0}
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const make=s=>new Float32Array(Math.round(s*RATE))
const noise=()=>rnd()*2-1
// Two-pole band pass, normalised at its centre.
function band(src,hz,q){
 const w=2*PI*hz/RATE,a=sin(w)/(2*q),out=new Float32Array(src.length),b=a/(1+a),c=-2*Math.cos(w)/(1+a),d=(1-a)/(1+a)
 let x1=0,x2=0,y1=0,y2=0
 for(let i=0;i<src.length;i++){const y=b*(src[i]-x2)-c*y1-d*y2;x2=x1;x1=src[i];y2=y1;out[i]=y1=y}
 return out
}
const hiss=n=>Float32Array.from({length:n},noise)
const add=(to,from,gain=1,at=0)=>{for(let i=0,k=Math.round(at*RATE);i<from.length&&k<to.length;i++,k++)to[k]+=from[i]*gain;return to}
const shape=(x,f)=>{for(let i=0;i<x.length;i++)x[i]*=f(i/RATE);return x}
const hit=(attack,decay)=>t=>min(1,t/attack)*exp(-max(0,t-attack)/decay)
function thump(sec,from,to,decay){
 const x=make(sec);let p=0
 for(let i=0;i<x.length;i++){const t=i/RATE;p+=2*PI*(to+(from-to)*exp(-t/.022))/RATE;x[i]=sin(p)*min(1,t/.0012)*exp(-t/decay)}
 return x
}
function save(name,x,peak){
 // Finish on silence, then fix the level of the loudest sample.
 const tail=Math.round(.006*RATE);let top=0
 if(!name.startsWith('crowd'))for(let i=0;i<tail;i++)x[x.length-1-i]*=i/tail
 for(const v of x)top=max(top,abs(v))
 const b=Buffer.alloc(44+x.length*2)
 b.write('RIFF',0);b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(RATE,24);b.writeUInt32LE(RATE*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40)
 for(let i=0;i<x.length;i++)b.writeInt16LE(Math.round(x[i]/top*peak*32767),44+i*2)
 writeFileSync('dist/assets/sounds/'+name+'.wav',b)
 console.log(name,(x.length/RATE).toFixed(2)+' s',b.length)
}
mkdirSync('dist/assets/sounds',{recursive:true})
// Bare human soles: a flat slap, the give of the ball of the foot, no hoof.
for(let k=0;k<4;k++){
 reseed(410+k*97)
 const x=make(.13),n=hiss(x.length)
 add(x,shape(band(n,1500+k*170,1.1),hit(.001,.0105)),1)
 add(x,shape(band(n,3300+k*210,1.4),hit(.0008,.005)),.55)
 add(x,shape(band(hiss(x.length),760+k*40,1.6),hit(.002,.016)),.5,.017+k*.002)
 add(x,thump(.11,190+k*9,96,.021),.55)
 save('step'+(k+1),x,.8)
}
{ // Both soles and the body weight.
 reseed(77);const x=make(.34)
 add(x,thump(.33,170,58,.075),1)
 add(x,shape(band(hiss(x.length),1250,1),hit(.001,.018)),.9)
 add(x,shape(band(hiss(x.length),1750,1.2),hit(.001,.014)),.7,.031)
 add(x,shape(band(hiss(x.length),420,.8),hit(.004,.06)),.45)
 save('land',x,.85)
}
{ // Shallow water.
 reseed(913);const x=make(.62)
 add(x,shape(band(hiss(x.length),2100,.6),hit(.006,.11)),1)
 add(x,shape(band(hiss(x.length),780,.9),hit(.004,.07)),.8)
 for(let j=0;j<26;j++){
  const b=make(.05),f=700+rnd()*1900;let p=0
  for(let i=0;i<b.length;i++){const t=i/RATE;p+=2*PI*f*(1+t*9)/RATE;b[i]=sin(p)*hit(.002,.011)(t)}
  add(x,b,.1+.2*rnd(),.03+rnd()*rnd()*.45)
 }
 save('splash',x,.8)
}
{ // Forehead against neck. Bone knock over a deep body blow.
 reseed(52);const x=make(.42)
 add(x,thump(.42,210,62,.105),1)
 add(x,thump(.12,620,390,.022),.62)
 add(x,shape(band(hiss(x.length),900,1.3),hit(.0008,.013)),.8)
 add(x,shape(band(hiss(x.length),260,.8),hit(.003,.05)),.5)
 save('butt',x,.95)
}
{ // Shoulder, softer and without the bone.
 reseed(53);const x=make(.26)
 add(x,thump(.26,140,72,.055),1);add(x,shape(band(hiss(x.length),520,.8),hit(.003,.032)),.8)
 save('shove',x,.8)
}
{ // Fence rails and a fall.
 reseed(68);const x=make(.66)
 for(const [at,f,g] of [[0,540,1],[.058,410,.8],[.135,660,.5],[.21,470,.35]]){
  add(x,thump(.2,f*1.2,f,.034),.5*g,at);add(x,shape(band(hiss(4800),f*2.2,1.6),hit(.0008,.02)),.8*g,at)
 }
 add(x,thump(.4,150,55,.1),.9,.17);add(x,shape(band(hiss(9000),900,.7),hit(.01,.09)),.4,.19)
 save('fall',x,.88)
}
// Harmonic voice. Formants shape every partial directly, so nothing aliases.
const vowels={a:[[760,130,1],[1180,150,.62],[2600,260,.24]],o:[[480,100,1],[860,120,.46],[2500,260,.10]],e:[[540,110,1],[1780,180,.44],[2550,260,.24]]}
const colour=(v,f)=>{let g=.012;for(const [c,w,a] of v)g+=a/(1+((f-c)/w)**2);return g}
function voice(x,at,len,pitch,from,to,gain,rough=.012,scale=1){
 const start=Math.round(at*RATE),n=Math.round(len*RATE),drift=rnd()*6.28,vib=4.6+rnd()*1.7
 const count=min(26,floor(4600/(pitch(.35)*1)))
 const amp=[]
 // The mouth opens slowly. Interpolate a dozen formant frames.
 for(let k=0;k<=12;k++){const row=[];for(let h=1;h<=count;h++){const f=h*pitch(k/12)/scale,u=k/12;row.push((colour(from,f)*(1-u)+colour(to,f)*u)*h**-.42)}amp.push(row)}
 let phase=rnd()*6.28,wobble=0
 for(let i=0;i<n;i++){
  const u=i/n,t=i/RATE
  if(i%48===0)wobble+=(noise()-wobble)*.35
  phase+=2*PI*pitch(u)*(1+.012*sin(vib*6.28*t+drift)+rough*wobble)/RATE
  const e=min(1,t/.07)*min(1,(len-t)/.16)*gain,k=min(11,floor(u*12)),w=u*12-k
  let s=0
  for(let h=0;h<count;h++)s+=sin(phase*(h+1))*(amp[k][h]*(1-w)+amp[k+1][h]*w)
  x[(start+i)%x.length]+=s*e
 }
}
const pitchOf=()=>rnd()<.62?118+rnd()*75:205+rnd()*95
function claps(x,count,gain){
 for(let j=0;j<count;j++){
  const c=shape(band(hiss(700),900+rnd()*1500,1.5),hit(.0006,.005+rnd()*.004)),at=Math.round(rnd()*x.length)
  for(let i=0;i<c.length;i++)x[(at+i)%x.length]+=c[i]*gain*(.35+rnd()*.65)
 }
}
{ // Six second loop. Everything wraps, so there is no seam to hide.
 reseed(20261);const x=make(6)
 for(let j=0;j<74;j++){
  const base=pitchOf()*(1.05+rnd()*.35),v=['a','o','e'],a=vowels[v[floor(rnd()*3)]],b=vowels[v[floor(rnd()*3)]],up=rnd()*.22-.08
  voice(x,rnd()*6,.6+rnd()*1.5,u=>base*(1+up*sin(u*PI)-.06*u),a,b,.16+.3*rnd()*rnd(),.02,base>200?1.14:1)
 }
 claps(x,430,.42)
 // Breath of a large space, also wrapped.
 const n=band(hiss(x.length+RATE),700,.45)
 for(let i=0;i<x.length;i++){const w=min(1,i/RATE);x[i]+=.38*(n[i]*sqrt(w)+(i<RATE?n[x.length+i]*sqrt(1-w):0))}
 save('crowd',x,.8)
}
{ // The whole stand gets up.
 reseed(7321);const x=make(2.9)
 for(let j=0;j<64;j++){
  const base=pitchOf()*(1.25+rnd()*.3)
  voice(x,rnd()*rnd()*.42,1.1+rnd()*1.15,u=>base*(.86+.28*sin(min(1,u*1.7)*PI*.62)-.16*u*u),vowels.o,vowels.a,.22+.3*rnd(),.03,base>240?1.14:1)
 }
 claps(x,260,.65)
 add(x,band(hiss(x.length),900,.5),.4)
 shape(x,t=>min(1,t/.13)*(t<.75?1:exp(-(t-.75)/.62))*min(1,(2.9-t)/.3))
 save('cheer',x,.86)
}
{ // Sympathy: down a third, mouths closing.
 reseed(5150);const x=make(1.75)
 for(let j=0;j<46;j++){
  const base=pitchOf()*(1.02+rnd()*.2)
  voice(x,rnd()*.16,1.05+rnd()*.42,u=>base*(1.05-.27*u*u*(3-2*u)),vowels.a,vowels.o,.22+.25*rnd(),.012,base>210?1.14:1)
 }
 add(x,band(hiss(x.length),600,.5),.22)
 shape(x,t=>min(1,t/.09)*min(1,(1.75-t)/.7))
 save('groan',x,.72)
}
{ // A short whinny, falling in steps with a fast flutter.
 reseed(888);const x=make(.86);let p=0,wob=0
 const rows=[[1050,260,1],[1900,320,.7],[3000,420,.35]]
 for(let i=0;i<x.length;i++){
  const t=i/RATE,u=t/.86;if(i%40===0)wob+=(noise()-wob)*.5
  const f=(880-430*u+120*sin(min(1,u*5)*PI*.5))*(1+.085*sin(2*PI*(12.5-3*u)*t)+.03*wob)
  p+=2*PI*f/RATE;let s=0
  for(let h=1;h*f<7000&&h<9;h++)s+=sin(p*h+.5*sin(p*.5))*colour(rows,h*f)
  x[i]=s*min(1,t/.03)*(.72+.28*sin(2*PI*(12.5-3*u)*t))*(1-u)**.7
 }
 add(x,shape(band(hiss(x.length),2300,.8),t=>min(1,t/.05)*(1-t/.86)),.3)
 save('neigh',x,.7)
}
