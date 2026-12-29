// The award court is a separate Three.js set. Coordinates are metres relative
// to the centre of the mosaic, +Z inland, +X to the viewer's left.
import * as T from '../../vendor/three/three.module.min.js'
const {PI,cos,sin,abs,pow,min,max,sqrt,exp}=Math
const TAU=2*PI, clamp=x=>min(1,max(0,x)),s=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const mix=(a,b,f)=>a+(b-a)*f
const gold=0xe2ac53,gilt=0xffdb89,stone=0xf1dfc3,ivory=0xfff2d7,umber=0x896353,shade=0xb49d88
const jade=0x174142,grey=0x617e78
import {atelier} from './atelier.js'
function texture(canvas){
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=8
 return new T.MeshBasicMaterial({map:texture,side:T.DoubleSide})
}
function cloth(isSun){
 const c=document.createElement('canvas');c.width=384;c.height=896
 const g=c.getContext('2d'),red=isSun?'#8c2232':'#1d3859'
 g.fillStyle=red;g.fillRect(0,0,384,896)
 g.translate(192,0)
 const paint='#efd08a',bright='#ffe5a1'
 function circle(x,y,r,w,col=paint){
  g.beginPath();g.arc(x,y,r,0,TAU);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
  else{g.fillStyle=col;g.fill()}
 }
 function motif(x,y,r,a=0){
  g.save();g.translate(x,y);g.rotate(a);g.beginPath()
  for(let j=0;j<8;j++){let f=j*PI/4,l=j%2?r*.24:r;g.lineTo(sin(f)*l,cos(f)*l)}
  g.fillStyle=bright;g.fill();g.restore()
 }
 for(let d of [-1,1]){
  g.fillStyle=paint
  for(let [x,w] of [[186,4],[155,3],[149,2]])g.fillRect(d*x-2,0,w,896)
  for(let i=0;i<23;i++){
   let x=171*d,y=i*37
   g.save();g.translate(x,y);g.strokeStyle=paint;g.lineWidth=3.5
   g.beginPath();for(let [a,b] of [[10,-4],[-10,-4],[-10,22],[2,22],[2,10],[10,10],[10,33]])g.lineTo(a,b)
   g.stroke();g.restore()
  }
 }
 for(let y of [34,46,695,708,765])g.fillRect(-190,y,380,y===708?11:4)
 for(let y of [87,599,651])motif(0,y,y===599?28:13)
 g.save();g.translate(0,341)
 circle(0,0,108,3);circle(0,0,120,2)
 for(let i=0;i<48;i++){let a=TAU*i/48;circle(114*sin(a),114*cos(a),i%4===0?3:1.2,0)}
 if(isSun){
  for(let i=0;i<24;i++){
   g.rotate(PI/12);g.fillStyle=i%2?bright:paint
   g.beginPath();g.moveTo(-5,42);g.lineTo(0,i%2?94:70);g.lineTo(5,42);g.fill()
  }
  circle(0,0,36,4);circle(0,0,28,0);motif(0,0,22)
 }else{
  circle(0,0,79,0);circle(-26,-19,77,0,red);motif(-20,-9,40)
  for(let [x,y] of [[-38,36],[19,-51],[-53,-55]])motif(x,y,12)
 }
 g.restore()
 for(let d of [-1,1]){
  g.save();g.translate(0,540);g.scale(d,1)
  g.strokeStyle=paint;g.lineWidth=3
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(65,-20,125,-77,130,-153);g.stroke()
  for(let i=0;i<8;i++){
   let f=i/8,x=128*sin(f*1.54),y=-151*(1-cos(f*1.54))-.33*x
   for(let dir of [-1,1]){
    g.save();g.translate(x,y);g.rotate(-f*1.34+.58*dir-.18)
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(17,-10,31,0);g.quadraticCurveTo(14,8,0,0);g.fillStyle=paint;g.fill();g.restore()
   }
  }
  g.restore()
 }
 for(let i=0;i<c.width;i++){
  const a=TAU*i/c.width,p=sin(5*a)+.31*cos(8*a)
  g.fillStyle=p>0?'rgba(255,225,173,'+(.10*p)+')':'rgba(24,8,24,'+(-.41*p)+')'
  g.fillRect(i-192,0,1,896)
 }
 return texture(c)
}
function* mosaic(){
 const c=document.createElement('canvas');c.width=c.height=1536
 const g=c.getContext('2d');g.translate(768,768)
 const line=(r,col,w=3)=>{g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 const key='#d8ac62',ink='#194443',lt='#ffe0a1'
 g.fillStyle='#d7c2a5';g.fillRect(-768,-768,1536,1536)
 for(let i=0;i<48;i++){
  g.rotate(TAU/48)
  g.fillStyle=i%2?'#ebd7b8':'#f6e7c9';g.beginPath();g.moveTo(0,0);g.arc(0,0,755,0,TAU/48);g.fill()
  g.fillStyle=i%2?'#91a79d':'#6e948c'
  g.beginPath();g.moveTo(0,156);g.lineTo(0,i%3?300:500);g.lineTo(23,149);g.fill()
  g.fillStyle=ink;g.beginPath();g.moveTo(0,181);g.lineTo(0,i%3?300:500);g.lineTo(-20,165);g.fill()
 }
 for(const [r,col,w] of [[763,ink,17],[750,key,8],[699,ink,85],[651,key,6],[627,ink,4],[565,key,28],[565,lt,20],[544,ink,5],[512,ink,5],[172,key,42],[141,ink,15],[110,key,8]])line(r,col,w)
 for(let i=0;i<64;i++){
  g.rotate(TAU/64);g.lineWidth=8;g.strokeStyle=lt
  g.beginPath()
  for(let [x,y] of [[-34,724],[17,724],[17,690],[0,690],[0,707],[-17,707],[-17,673],[34,673],[34,724]])g.lineTo(x,y)
  g.stroke()
  g.save();g.translate(0,594);g.rotate(.78);g.fillStyle=ink;g.fillRect(-7,-7,14,14);g.restore()
 }
 let seed=61
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 for(let i=0;i<38000;i++){
  let x=rand()*1536-768,y=rand()*1536-768
  g.fillStyle=rand()>.481?'#ffeedd2a':'#59321e18';g.fillRect(x,y,1+rand()*5,2+rand()*3)
  if(i%8000===7999)yield
 }
 return texture(c)
}
export const riser=.264
// Built in short pieces, so that a race can go on meanwhile.
export function* palaceSteps(scene){
 const {v,tri,quad,grid,box,lathe,add,build}=atelier()
 let seed=2316
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const tint=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),clamp(f))
 const stoneBall=new T.IcosahedronGeometry(1,0),softBall=new T.IcosahedronGeometry(1,1)
 // Curved sky, sun and an island chain beyond the open colonnade.
 const sky=(x,y,z)=>{
  let glow=exp(-13*((x-.076)**2+(y-.206)**2))
  const h=s(-.02,.6,y)
  let c=tint(0xffdda0,0x5faab9,s(-.03,.43,y))
  c.lerp(new T.Color(0x235887),s(.32,.89,y))
  const ray=.088*max(0,cos(18*Math.atan2(y-.206,x-.076)))**2
  return c.lerp(new T.Color(0xfff7d7),(glow*.77+ray*h)*s(.15,.67,z))
 }
 grid(112,58,(u,f)=>{
  let phi=(u-.5)*TAU,th=(f-.28)*2.01,x=sin(phi)*cos(th),y=sin(th),z=cos(phi)*cos(th)
  return [x*68,y*68,z*68,sky(x,y,z)]
 })
 grid(49,4,(u,t)=>{
  const r=[0,3.28,3.51,4.9,8.25][Math.round(t*4)],a=u*TAU
  return [4.4+sin(a)*r,11.8+cos(a)*r,54,tint(0xffffed,0xffe4ac,s(.51,1,t))]
 })
 yield
 for(let i=0;i<96;i++){
  const x=(rnd()-.5)*99,y=5+rnd()*26,z=40+rnd()*5
  if(abs(x-4)<7&&abs(y-11)<6)continue
  const colour=sky(x/54,y/54,z/54).lerp(new T.Color(0xfff3d6),.36)
  grid(8,2,(u,t)=>[x+(u-.5)*(3+i%7),y+(t-.4)*sin(u*PI)*(.1+i%4*.17),z,tint(colour,0xfff5dc,t*.19),1])
 }
 yield
 for(let j=0;j<3;j++){
  const z=39-j*9
  let points=[]
  for(let i=0;i<=135;i++){
   const u=i/135,x=(u-.5)*86
   const y=(.15+.56*sin(.34*x+2*j)+.33*sin(.65*x)+.09*cos(i*8)+.21*rnd())*(j?2.1:3.7)+1.29-j*1.35+2.4*s(1,15,abs(x))
   points.push([x,y,z+cos(i*.5)*1.8+1.1*rnd()])
  }
  grid(135,3,(u,t,i)=>{let [x,y,zz]=points[i];return [x,mix(-5,y,t),zz+t*2,tint(0xcdb990,[0xacaba1,0x849b99,0x517d80][j],.3+t*.81),1+.08*rnd()]})
 }
 grid(28,12,(u,t)=>[(u-.5)*87,-1.3,6+t*43,tint(0x2e898f,0xace3cf,t*1.9)])
 for(let i=0;i<255;i++){
  let x=(rnd()-.46)*31,z=8+rnd()*20
  box(x,-1.28,z,.1+rnd()*.9,.008,.033+rnd()*.28,abs(x)<2?0xffefd2:0xa7d3ca,.79)
 }
 yield
 // Deep paving stones, bevelled stairs and rings around the central inlay.
 for(let j=-8;j<=6;j++)for(let i=-8;i<=8;i++){
  const x=i*1.42+(j%2?.71:0),z=j*.98
  box(x,-.122,z,1.42,.215,.98,0x816f60)
  box(x,-.057,z,1.412,.108,.973,stone,(.81+rnd()*.145)*(j>1?.88:1))
 }
 for(let j=0;j<2;j++){
  const y=(j+1)*riser/2,z=1.78+j*.29
  for(let i=-5;i<=5;i++){
   box(i*1.5,y-.072,z+2.62,1.499,.144,5.24,stone,.97-.05*rnd())
   box(i*1.5,y-.083,z-.009,1.493,.022,.026,umber)
   box(i*1.5,y-.023,z-.009,1.501,.041,.058,ivory)
  }
 }
 for(let j=-17;j<-8;j++)for(let i=-9;i<=9;i++){
  const x=i*1.42+(j%2?.71:0),z=j*.98
  box(x,-.122,z,1.42,.215,.98,0x816f60)
  box(x,-.057,z,1.412,.108,.973,stone,.79+.073*cos(i*7+j*4))
 }
 for(const z of [-4.275,-7.82]){
  box(0,-.007,z,21,.014,.18,jade)
  for(let off of [-.115,.115])box(0,-.007,z+off,21,.014,.028,gold)
  for(let i=-27;i<=27;i++)box(i*.38,.0002,z,.079,.001,.079,gilt,1,PI/4)
 }
 const disk=new T.Mesh(new T.CircleGeometry(2.79,132),yield* mosaic())
 disk.rotation.x=-PI/2;disk.position.set(0,.0004,-1.05);scene.add(disk)
 for(let j=0;j<3;j++){
  box(0,riser+.002,2.22+j*.093,14.5,.003,j===1?.086:.014,j===1?jade:gold)
 }
 function column(x,z,r,h){
  const y=riser
  for(let [lift,w,thick,colour] of [[.045,2.84,.119,shade],[.131,2.65,.068,ivory],[.2,2.5,.083,stone],[h-.22,2.88,.15,stone],[h-.11,3.16,.077,shade],[h-.05,3.28,.078,ivory]])box(x,y+lift,z,r*w,thick,r*w,colour)
  const slices=[[.23,1.32,shade,.69],[.28,1.34,stone,.9],[.32,1.3,ivory],[.36,1.13,shade],[.4,1.225,stone],[.46,1.16,ivory],[.48,1.05,umber],[.54,1.02,gold],[.57,1.02,gilt],[.59,.99,shade],[.62,.98,stone,.87],[h-1.02,.85,stone,1.16],[h-.92,.85,shade],[h-.88,.93,gold],[h-.85,.94,gilt],[h-.79,.86,stone],[h-.71,.92,shade],[h-.67,1.09,gold],[h-.53,1.18,ivory],[h-.38,1.3,stone],[h-.33,1.43,ivory],[h-.25,1.3,shade]]
  lathe(x,z,slices.map(([el,q,c,k])=>[y+el,r*q,c,k]),60,15)
  for(let j=0;j<12;j++){
   const a=TAU*j/12
   add(stoneBall,x+r*1.22*sin(a),y+h-.52,z+r*1.22*cos(a),.065,.17,.062,j%3?gold:gilt,1,0,a,.06)
  }
 }
 yield
 const cloths=[cloth(true)]
 yield
 cloths.push(cloth(false))
 yield
 function standard(x,z,side){
  const height=3.61,base=4.66
  box(x,base,z,1.39,.047,.055,gold)
  for(let d of [-1,1])add(softBall,x+.71*d,base,z,.065,.065,.065,gilt)
  const geom=new T.PlaneGeometry(1,1,36,30)
  const p=geom.attributes.position
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=.5-p.getY(i)
   p.setXYZ(i,X*1.09,-Y*(height-.47*abs(X)*2),.033*sin(10*PI*X+.66*Y)+.14*Y*Y+.017*cos(X*26+5*Y))
  }
  const flag=new T.Mesh(geom,cloths[side]);flag.position.set(x,base,z);scene.add(flag)
 }
 for(let d of [-1,1]){
  for(const x of [1.73,4.57,7.41])column(x*d,4.61,.352,4.52)
  for(let j=0;j<3;j++)column(d*5.16,2.01-2.85*j,.35,4.68)
  yield
  standard(d*3.28,4.37,d>0?0:1)
  for(let j=0;j<13;j++){
   const x=d*(2.17+4.7*rnd()),z=5.2+1.7*rnd(),h=1.75+2.49*rnd()
   const col=tint(0x143e39,0x518065,rnd()*.72)
   box(x,.53,z,.15,.91,.15,0x644732)
   for(let i=0;i<4;i++)add(softBall,x+.02*i,.73+h*(.21+i*.17),z,.43-i*.064,h*(.34-i*.025),.39-i*.056,col,.71+i*.16,0,i*2,.025*i)
  }
  yield
  // Potted olives with sculpted terracotta feet.
  for(let i=0;i<2;i++){
   const x=d*(i?3.79:1.14),z=i?3.21:5.2
   lathe(x,z,[[.264,.23,umber],[.361,.3,gold],[.45,.205,0x91543a],[.68,.37,0xc5794a],[.85,.336,0xb16439],[.94,.29,jade],[.975,.351,gold],[1.01,.32,gilt],[1.012,0,umber]])
   box(x,1.18,z,.07,.44,.07,0x714936)
   for(let j=0;j<25;j++){
    const a=TAU*rnd(),r=rnd()*.39
    add(stoneBall,x+r*sin(a),1.32+rnd()*.44-.43*r,z+r*cos(a),.21,.21,.17,j%3?0x618658:0x305948,1,0,a)
   }
  }
 }
 box(0,4.963,4.61,16.2,.4,.99,ivory)
 box(0,5.14,4.61,16.32,.076,1.16,gold)
 box(0,5.49,4.61,16.22,.62,.95,jade)
 box(0,5.79,4.61,16.42,.055,1.11,gilt)
 box(0,6,4.61,16.5,.34,1.32,stone)
 for(let i=-26;i<=26;i++){
  box(i*.309,5.89,4.07,.15,.14,.19,ivory)
  add(stoneBall,i*.309,5.45,4.113,.084,.117,.023,gold)
 }
 box(0,.428,6.6,16,.32,.32,stone)
 box(0,.594,6.6,16,.052,.45,ivory)
 for(let d of [-1,1]){
  // Receding porticoes on either side.
  box(d*5.16,5.14,-.54,.97,.48,7.84,ivory)
  box(d*5.16,5.42,-.54,1.19,.083,7.84,gilt)
 }
 yield
 // Anchor the urns, columns and trees with one soft shadow map on the dais.
 const stains=document.createElement('canvas');stains.width=1536;stains.height=480
 const shadeCtx=stains.getContext('2d')
 function shadeAt(x,z,w,h,alpha){
  const g=shadeCtx;g.save();g.translate(768+96*x,(7.07-z)*96);g.scale(w*96,h*96)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(61,39,24,.84)');grad.addColorStop(.42,'rgba(70,47,26,.48)');grad.addColorStop(1,'rgba(86,70,52,0)')
  g.fillStyle=grad;g.globalAlpha=alpha;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(let d of [-1,1]){
  for(const x of [1.73,4.57,7.41]){
   shadeAt(x*d,4.6,1.58,1,.87);shadeAt(x*d-.12,3.7,.71,2.38,.32)
  }
  shadeAt(d*3.79,3.21,.81,.51,.96);shadeAt(d*1.14,5.2,.67,.39,.85)
  shadeAt(d*4.7,5.17,3.73,1.9,.66)
 }
 const shadeMaterial=texture(stains)
 shadeMaterial.transparent=true;shadeMaterial.depthWrite=false
 const penumbra=new T.Mesh(new T.PlaneGeometry(16,5),shadeMaterial)
 penumbra.rotation.x=-PI/2;penumbra.position.set(0,riser+.001,4.57)
 scene.add(penumbra)
 yield
 const court=build('Sanctuary · sea, columns and stairs')
 scene.add(court)
 const skyLight=new T.HemisphereLight(0xfff6e6,0xfee1c1,1.62)
 const key=new T.DirectionalLight(0xffebc8,1.98);key.position.set(3.4,5,-4)
 const bounce=new T.DirectionalLight(0xd8f1ff,.86);bounce.position.set(-4,1.7,-2)
 const rim=new T.DirectionalLight(0xffce84,2.24);rim.position.set(-1,4,5)
 scene.add(skyLight,key,bounce,rim)
 return court
}

