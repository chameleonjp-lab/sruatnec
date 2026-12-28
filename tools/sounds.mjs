// Writes the effects and the calls of the horses from arithmetic alone. Human
// voices come from voices.py, the music from music.py. No recording and no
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
function save(name,x,peak,every=1){
 if(every>1)x=x.filter((_,i)=>i%every===0)
 const RATE_=RATE/every
 // Finish on silence, then fix the level of the loudest sample.
 const tail=Math.round(.006*RATE);let top=0
 for(let i=0;i<tail;i++)x[x.length-1-i]*=i/tail
 for(const v of x)top=max(top,abs(v))
 const b=Buffer.alloc(44+x.length*2)
 b.write('RIFF',0);b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(RATE_,24);b.writeUInt32LE(RATE_*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40)
 for(let i=0;i<x.length;i++)b.writeInt16LE(Math.round(x[i]/top*peak*32767),44+i*2)
 writeFileSync('dist/assets/sounds/'+name+'.wav',b)
 console.log(name,(x.length/RATE_).toFixed(2)+' s',b.length)
}
mkdirSync('dist/assets/sounds',{recursive:true})
// Skin on packed earth. Flesh gives way, so nothing starts at once and nothing
// rings: a slow, dull press of the heel, the ball of the foot rolling after it,
// and a little loose earth shifting under both.
function dull(src,hz,poles=3){
 const k=1-exp(-2*PI*hz/RATE),out=Float32Array.from(src)
 for(let n=0;n<poles;n++){let y=0;for(let i=0;i<out.length;i++)out[i]=y+=(out[i]-y)*k}
 return out
}
const press=(rise,fall)=>t=>(t<rise?.5-.5*Math.cos(PI*t/rise):exp(-(t-rise)/fall))
function earth(x,at,len,count,gain){
 for(let j=0;j<count;j++){
  const g=shape(band(hiss(260),620+rnd()*900,.9),press(.0022,.0028))
  add(x,g,gain*(.3+.7*rnd()),at+len*rnd()**1.4)
 }
}
function sole(x,at,tone,weight){
 // Mostly 250 to 900 Hz, which a telephone speaker can still carry.
 const skin=dull(band(hiss(x.length),tone,.75),1300,2),low=band(hiss(x.length),170,.8)
 add(x,shape(skin,press(.008,.021)),1.9*weight,at);add(x,shape(low,press(.012,.03)),.42*weight,at)
}
for(let k=0;k<4;k++){
 reseed(410+k*97)
 const x=make(.24)
 sole(x,0,430+k*35,1);sole(x,.036+k*.004,620+k*30,.55)
 add(x,shape(thump(.2,124+k*5,84,.04),press(.011,.2)),.2)
 earth(x,.012,.13,18+k*2,.13)
 save('step'+(k+1),x,.8)
}
{ // Both soles and the body weight, knees giving.
 reseed(77);const x=make(.42)
 add(x,shape(thump(.4,118,58,.085),press(.011,.4)),.55)
 sole(x,0,520,1);sole(x,.028,640,.8)
 earth(x,.015,.24,40,.15)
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
{ // Forehead against neck. Bone knock over a deep body blow, harness and teeth.
 reseed(52);const x=make(.5)
 for(const [at,f] of [[.021,1480],[.047,1130],[.09,1720]])add(x,shape(band(hiss(1500),f,5),hit(.0008,.012)),.42,at)
 add(x,thump(.42,430,175,.07),.62);add(x,thump(.42,210,70,.09),.4)
 add(x,thump(.12,620,390,.022),.62)
 add(x,shape(band(hiss(x.length),900,1.1),hit(.0008,.02)),2.1)
 add(x,shape(band(hiss(x.length),340,.8),hit(.003,.055)),1.9)
 save('butt',x,.95)
}
{ // Shoulder: a broad, wet slap of hide on hide with the weight behind it.
 reseed(53);const x=make(.36)
 add(x,thump(.34,320,150,.055),.5);add(x,thump(.34,165,70,.07),.35);add(x,shape(band(hiss(x.length),560,.7),hit(.0022,.045)),2.5);add(x,shape(band(hiss(x.length),1500,.9),hit(.0012,.016)),1.2)
 save('shove',x,.8)
}
{ // Something heavy swung through the air.
 reseed(55);const x=make(.34);let y=0,z=0
 for(let i=0;i<x.length;i++){const u=i/x.length,k=1-exp(-2*PI*(350+1500*sin(u*PI)**2)/RATE);y+=(noise()-y)*k;z+=(y-z)*k*.25;x[i]=(y-z)*sin(u*PI)**2}
 save('swing',x,.72)
}
{ // A carrot between big teeth: one snap, then three wet chews.
 reseed(231);const x=make(.62)
 add(x,shape(band(hiss(4000),1700,.8),hit(.0008,.014)),1);add(x,thump(.08,760,420,.016),.5)
 for(const [at,g] of [[.13,.7],[.27,.6],[.41,.45]])for(let j=0;j<16;j++)add(x,shape(band(hiss(420),900+rnd()*1500,1.1),hit(.0008,.0045)),g*(.35+.65*rnd()),at+.075*rnd())
 save('crunch',x,.85)
}
{ // Bare toes against a carrot, and its way through the air.
 reseed(232);const x=make(.5)
 add(x,shape(thump(.2,190,95,.05),press(.004,.2)),1);add(x,shape(dull(band(hiss(3000),700,.8),1600,2),press(.004,.022)),1.5)
 add(x,shape(band(hiss(x.length-2000),1050,1.6),t=>.5-.5*Math.cos(2*PI*min(1,t/.38))),.3,.06)
 save('kick',x,.85)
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
// The horse. Two sources sound at once in a whinny: the folds, low and rough,
// and a whistle of the larynx far above them. Both pass the long head, whose
// resonances lie close together. A flutter opens and closes the whole.
//   low, high: pitch in hertz over the course of the call, 0 to 1
//   lift: how loud the folds, the whistle and the breath are
const muzzle=f=>{let g=.05;for(const [c,w,a] of [[420,150,.75],[820,190,1],[1330,240,.95],[1900,300,.6],[2700,420,.32]])g+=a/(1+((f-c)/w)**2);return g}
const path=(...p)=>u=>{let i=0;while(i<p.length-2&&u>p[i+1][0])i++;const [a,x]=p[i],[b,y]=p[i+1],k=max(0,min(1,(u-a)/(b-a)));return x+(y-x)*k*k*(3-2*k)}
function horse(len,{low,high,folds=.5,whistle=.7,breath=.25,rate=()=>10,depth=()=>.5,bend=.05,env,rough=.05}){
 const x=make(len),air=band(hiss(x.length),1150,.45);let p=rnd()*6,q=rnd()*6,beat=0,wob=0,slow=0
 for(let i=0;i<x.length;i++){
  const t=i/RATE,u=t/len
  if(i%36===0){wob+=(noise()-wob)*.55;slow+=(noise()-slow)*.06}
  beat+=2*PI*rate(u)/RATE
  const open=.5+.5*sin(beat-PI/2),gate=1-depth(u)*(1-open)**1.6,f=low(u)*(1+rough*wob+.4*rough*slow+bend*.5*sin(beat)),h=high(u)*(1+.35*rough*wob+rough*slow+bend*sin(beat))
  p+=2*PI*f/RATE;q+=2*PI*h/RATE
  let s=0
  // Every second pulse of the folds is weaker. That is the rasp.
  for(let n=1;n*f<5200&&n<34;n++)s+=sin(p*n+.7*sin(p*.5))*muzzle(n*f)*n**-.35
  const w=(sin(q)*muzzle(h)+.34*sin(2*q)*muzzle(2*h)+.12*sin(3*q))*(1+.5*sin(p)*folds)
  x[i]=(folds*.36*s+whistle*w+breath*air[i]*(.45+.55*open))*gate*env(u)
 }
 return x
}
const arc=(a,b)=>u=>min(1,u/a)*min(1,(1-u)/b)
{ // Pride: up in a squeal, a long fluttering middle, a chuckle at the end.
 reseed(888);const x=horse(1.55,{low:path([0,190],[.2,310],[.65,240],[1,105]),high:path([0,900],[.16,1650],[.45,1480],[.8,1020],[1,620]),folds:1.25,whistle:.62,breath:.3,
  rate:path([0,6],[.3,10.5],[.7,12],[1,9]),depth:path([0,.05],[.2,.35],[.6,.72],[1,.95]),bend:.075,env:u=>min(1,u/.05)*(1-u)**.62})
 save('neigh',x,.72)
}
{ // Anger, with the head already swinging.
 reseed(891);const x=horse(.52,{low:path([0,300],[.3,360],[1,190]),high:path([0,1250],[.25,2050],[1,1150]),folds:1.3,whistle:.75,breath:.45,rate:()=>17,depth:path([0,.1],[.5,.35],[1,.6]),bend:.05,rough:.1,env:arc(.07,.45)})
 save('squeal',x,.76)
}
{ // A hard breath and a grunt from the chest, for the shoulder.
 reseed(893);const x=horse(.36,{low:path([0,165],[.3,205],[1,112]),high:()=>700,folds:1,whistle:.05,breath:.75,rate:()=>27,depth:()=>.3,rough:.11,env:arc(.09,.6)})
 save('grunt',x,.8)
}
{ // Hit: a cry that breaks off.
 reseed(897);const x=horse(.62,{low:path([0,330],[.25,390],[1,150]),high:path([0,1500],[.15,1820],[1,680]),folds:1.3,whistle:.6,breath:.35,rate:path([0,8],[1,15]),depth:path([0,0],[.4,.25],[1,.85]),bend:.09,rough:.09,env:arc(.04,.6)})
 save('yelp',x,.76)
}
for(let k=0;k<2;k++){ // Take-off: air driven through loose nostrils.
 reseed(900+k*7);const n=.42+.06*k,x=make(n),r=k?31:26
 add(x,band(hiss(x.length),620,.6),1);add(x,band(hiss(x.length),1750,.7),.62);let b=0
 for(let i=0;i<x.length;i++){const u=i/x.length;b+=2*PI*r*(1.15-.4*u)*(1+.08*noise())/RATE;x[i]*=(.32+.68*(.5+.5*sin(b))**2)*min(1,u/.09)*(1-u)**1.15}
 add(x,horse(n,{low:path([0,125],[1,82]),high:()=>500,folds:.6,whistle:0,breath:0,rate:()=>r,depth:()=>.6,env:arc(.1,.6)}),.4)
 save('snort'+(k+1),x,.74)
}
{ // Contented, mouth shut: a row of soft low pulses over a carrot.
 reseed(911);const x=dull(horse(.95,{low:path([0,96],[.4,128],[1,88]),high:()=>480,folds:1,whistle:.05,breath:.28,rate:path([0,13],[1,10]),depth:()=>.94,rough:.05,env:arc(.12,.45)}),1500,2)
 save('nicker',x,.76)
}

{ // Wooden cogs picking up speed.
 reseed(3100);const x=make(1.15)
 for(let j=0,at=.02;at<1.02;j++,at+=.115-.055*min(1,at)){
  const f=330+(j%3)*70
  add(x,thump(.09,f*1.25,f,.014),.7,at);add(x,shape(band(hiss(1100),f*3.1,2.2),hit(.0008,.008)),.6,at)
 }
 add(x,shape(band(hiss(x.length),210,1.2),t=>.7*min(1,t/.1)*min(1,(1.15-t)/.2)),.8)
 save('gear',x,.7)
}
{ // The latch falls. The stop is final.
 reseed(3107);const x=make(.42)
 add(x,thump(.4,190,74,.08),1);add(x,shape(band(hiss(x.length),1350,3),hit(.0008,.02)),.9)
 for(const [f,g] of [[611,.3],[1043,.2],[1571,.1]])for(let i=0;i<x.length;i++)x[i]+=g*sin(2*PI*f*i/RATE)*exp(-i/RATE/.07)*min(1,i/20)
 save('clunk',x,.8)
}
{ // A light that is born, wavers and goes out: glass partials sliding down.
 reseed(3121);const x=make(2.5);const parts=[1,1.5,2.02,2.99,4.1].map((r,i)=>({r,g:1/(1+i*.8),p:0}))
 for(let i=0;i<x.length;i++){
  const t=i/RATE,up=min(1,t/.9),down=max(0,(t-1.15)/1.35),f=523*(1+.02*sin(t*31)*down)*(1-.42*down*down)
  const e=up*up*(down?exp(-down*3.6)*(.55+.45*sin(t*(38-16*down))):1)
  let s=0;for(const q of parts){q.p+=2*PI*f*q.r/RATE;s+=q.g*sin(q.p)}
  x[i]=s*e
 }
 add(x,shape(band(hiss(x.length),3600,.7),t=>t<1.1?0:.5*exp(-(t-1.1)/.4)),.7)
 save('fizzle',x,.7)
}
{ // Alone. One long call that rises, breaks and sinks, and nobody answers.
 reseed(3137);const x=horse(2.7,{low:path([0,170],[.22,300],[.6,215],[1,84]),high:path([0,760],[.2,1390],[.34,1310],[.62,900],[1,430]),folds:1.25,whistle:.6,breath:.32,
  rate:path([0,4],[.35,7],[1,5.2]),depth:path([0,0],[.28,.12],[.6,.55],[1,.9]),bend:.06,rough:.075,env:u=>min(1,u/.08)*(1-u)**.8})
 save('lament',x,.7)
}
{ // Out of breath: in through the nose, out with a tremble.
 reseed(3149);const x=make(3)
 for(const [at,g] of [[.05,1],[1.04,.9],[2.02,.75]]){
  add(x,shape(band(hiss(9600),1250,.8),t=>sin(min(1,t/.38)*PI)**1.3),.42*g,at);let b=0
  add(x,shape(band(hiss(12000),560,.6),t=>{b+=2*PI*19/RATE;return min(1,t/.06)*exp(-max(0,t-.1)/.15)*(.6+.4*sin(b))}),1.1*g,at+.44)
 }
 save('pant',x,.62,2)
}
{ // The man. Three caught breaths and a low moan, mouth nearly shut.
 reseed(3163);const x=make(2.7)
 for(const [at,len,f,g] of [[.02,.3,176,.8],[.42,.26,168,.7],[.78,.3,158,.65],[1.25,1.2,150,1]])voice(x,at,len,u=>f*(1.12-.24*u),vowels.o,vowels.a,g,.035,1)
 for(const at of [.3,.68,1.08])add(x,shape(band(hiss(4200),1500,.8),t=>sin(min(1,t/.17)*PI)),.55,at)
 add(x,shape(band(hiss(9600),900,.6),t=>exp(-t/.15)*min(1,t/.05)),.4,2.25)
 save('sob',x,.66,2)
}
{ // The story: one plucked string of a lyre. The melody comes from its speed.
 reseed(4001);const x=make(1.3),n=Math.round(RATE/294)
 const ring=dull(hiss(n),2600,1);let q=0
 for(let i=0;i<x.length;i++){const a=ring[q],b=ring[(q+1)%n];x[i]=a;ring[q]=.4985*(a+b);q=(q+1)%n}
 let mean=0;for(const v of x)mean+=v/x.length
 shape(x,t=>min(1,t/.002)*min(1,(1.3-t)/.4));for(let i=0;i<x.length;i++)x[i]-=mean*min(1,i/200)*min(1,(x.length-i)/9600)
 save('lyre',x,.7)
}
{ // The story: a hand on a frame drum.
 reseed(4007);const x=make(.5)
 add(x,shape(thump(.48,150,88,.11),press(.004,.5)),1);add(x,shape(dull(hiss(x.length),900,2),press(.003,.03)),1.1)
 save('drum',x,.8)
}
{ // The story: two bodies stirred together, then a burst of light.
 reseed(4013);const x=make(2.6),parts=[1,1.26,1.5,2,2.52,3].map(r=>({r,p:rnd()*6}))
 for(let i=0;i<x.length;i++){
  const t=i/RATE,u=min(1,t/1.7),f=196*2**(1.5*u*u)*(1+.03*sin(2*PI*(3+9*u)*t))
  const e=t<1.7?.25+.75*u*u:exp(-(t-1.7)/.32);let v=0
  for(const o of parts){o.p+=2*PI*f*o.r/RATE;v+=sin(o.p)/(o.r+.4)}
  x[i]=v*e*min(1,t/.2)*(.7+.3*sin(2*PI*(3+9*u)*t))
 }
 add(x,shape(band(hiss(x.length),1500,.6),t=>t<1.7?.5*(t/1.7)**2:1.3*min(1,(t-1.7)/.02)*exp(-(t-1.7)/.22)),1.1)
 save('magic',x,.7)
}
