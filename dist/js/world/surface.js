import * as T from '../../vendor/three/three.module.min.js'
import {desk} from '../render/ease.js'
// Hand-worked surfaces for the course on WebGL: stone, wood, leaves, rock, water
// and cloth, moved by one wind. One small tiling image is computed here, so no
// file is added. The CPU renderer ignores all of this.
const {floor,min,max,sqrt,sin,cos,PI}=Math
// red: broad patches, green: fine tooth, blue: leaves and pebbles, alpha: cracks.
// The lit copy has the tooth seen from the upper left in its red channel instead,
// so one look is enough where two would be needed.
const made=new Map()
const TILE=desk?256:128
export function grain(size=TILE,lit=false){
 const key=size+(lit?'l':'');if(made.has(key))return made.get(key)
 const lattice=n=>{const a=[];let s=n*7919+11;for(let i=0;i<n*n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a.push(s/4294967296)}return a}
 const smooth=n=>{const a=lattice(n);return (x,y)=>{
  const i=floor(x),j=floor(y),u=x-i,v=y-j,f=u*u*(3-2*u),g=v*v*(3-2*v),at=(p,q)=>a[(p%n+n)%n+((q%n+n)%n)*n]
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}}
 // Distance to the nearest and the second point of a jittered grid.
 const n=11,px=lattice(n),py=px.map((v,i)=>px[(i*7+3)%(n*n)]),out=[0,0,0]
 const cells=(x,y)=>{let a=9,b=9,id=0;const i=floor(x),j=floor(y)
  for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const k=((i+p)%n+n)%n+(((j+q)%n+n)%n)*n,dx=i+p+px[k]-x,dy=j+q+py[k]-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=k}else if(d<b)b=d}
  out[0]=sqrt(a);out[1]=sqrt(b);out[2]=px[(id*5+1)%(n*n)];return out}
 const layers=[4,8,16,32,64].map(k=>[k,smooth(k)]),data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const [a,b,c,d,e]=layers.map(([k,f])=>f(x/size*k,y/size*k)),k=4*(y*size+x),q=cells(x/size*n,y/size*n)
  data[k]=255*(.5*a+.3*b+.2*c);data[k+1]=255*(.3*b+.3*c+.25*d+.15*e)
  data[k+2]=255*max(0,min(1,(1.05-q[0]*1.25)*(.55+.45*q[2])));data[k+3]=255*min(1,(q[1]-q[0])*3.2)
 }
 if(lit){const h=data.slice();for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=4*(y*size+x),q=4*(((y+size-1)%size)*size+(x+1)%size)+1;data[k]=max(0,min(255,128+(h[k+1]-h[q])*3))}}
 const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=desk?8:1;t.needsUpdate=true
 made.set(key,t);return t
}
// ---- what a thing is made of ----
export const PAINT=0,EARTH=1,STONE=2,WOOD=3,LEAF=4,WATER=5,FIELD=6,CLOTH=7,ROCK=8,GLOW=9,METAL=10,VAPOUR=11,STRAW=12
const book=new Map(),write=(kind,list)=>{for(const c of list)book.set(c,kind)}
write(EARTH,[0xbb8056,0xb6834c,0x9c754e,0xcc9d69,0xbb8e6b,0xb48054,0xb16d4f,0xaa714d,0xc49972,0xb47950])
write(FIELD,[0x7d9450,0xa9a04c,0x5c7a40,0x9aa36a,0x8d5a40,0x8e8450,0x5d6484,0x82934b])
write(STONE,[0xf4e2bb,0xc7b897,0xeadfc8,0xd9c7a2,0xd2c19b,0xdfcfa9,0xcab99e,0x967e63,0xffebbd,0xfff6dc,0x887866,0xd9c79f])
write(WOOD,[0x7d5236,0x8c5132,0x533829,0x4b3428,0x5f432f,0x55402f,0x6a4c36,0x4c382a,0xa7865e,0x8a6242,0x9b704b,0x5b3f2d,0x6b4630,0x8d5a36,0x6b3f2a,0x8d5a34,0x6d4a3a,0x8a5c43,0x644639,0x5c4031,0x8a5e3b,0x9f7048,0x6f4a3a,0x9b6a42,0xb07a4c,0x985234,0xab6435,0x5e3b28,0xc89a5c,0xa9473a,0x7c332b,0xb8743f,0xb97445,0xc19965,0xd29a58,0x6d3d30,0xb0644a])
write(WATER,[0x2f86a0,0x47a0a4,0x57b3b8,0x2387a3,0x70bcb1,0x6cc5cc,0x9fdde0,0xe6fbf6])
write(ROCK,[0x8c4b3b,0xa95d42,0xc27a50,0xb4674a,0xd19a69,0x7a4236,0xcf9364,0xb0664a,0x96533e,0x7d9c84,0x94a88c])
write(GLOW,[0x5ff0b4,0xffb52e,0xf07a2c,0xffd873,0x5bd6e6,0xc9fff6,0xffcf73,0xffe49a,0xffefb0,0xffe58c,0x9ff3e4,0xfff3a8])
write(METAL,[0xddaa4e,0xf8be4c,0x9a6236])
write(VAPOUR,[0xe2d2c4,0xdff5ee,0xf3fffb,0xd9fbf8,0xcdf3f0,0xe9fffa,0xd8f3ec])
write(STRAW,[0xd9a640,0xe8bd58,0xf3d27a,0xf4c765,0xd69b39,0xe2a642,0xf4ca68])
const night=new Set([0x34436a,0x45588a,0x4b5c74])
export function matter(shape,hex){
 if(shape==='cloth')return CLOTH
 if(shape==='tuft')return LEAF
 if(shape==='flame')return GLOW
 const r=hex>>16&255,g=hex>>8&255,b=hex&255,known=book.get(hex)
 if(shape==='bush'){
  if(known===STONE)return ROCK
  if(known!==undefined)return known
  return night.has(hex)||g>=r&&g>b*1.1&&g<190?LEAF:PAINT
 }
 return known??PAINT
}
// ---- shapes ----
const mark=(g,form)=>{g.setAttribute('form',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(form),1));return g}
// Keep triangle order and every attribute bit (including signed zero).
// The projected shadows use position only. The lit meshes also keep their
// separate normals and UVs along seams. All sources here are Float32.
function indexed(g,shadow=false){
 const attrs=Object.entries(g.attributes).filter(([key])=>!shadow||key==='position')
 const views=attrs.map(([,a])=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length))
 const seen=new Map(),take=[],remap=[]
 for(let i=0;i<g.attributes.position.count;i++){
  let key=''
  for(let j=0;j<attrs.length;j++){
   const size=attrs[j][1].itemSize
   for(let k=0;k<size;k++)key+=views[j][i*size+k]+','
  }
  if(!seen.has(key)){seen.set(key,take.length);take.push(i)}
  remap.push(seen.get(key))
 }
 const out=new T.BufferGeometry()
 for(const [name,a] of attrs){
  const size=a.itemSize,data=new Float32Array(take.length*size)
  for(let i=0;i<take.length;i++)for(let k=0;k<size;k++)data[i*size+k]=a.array[take[i]*size+k]
  out.setAttribute(name,new T.BufferAttribute(data,size))
 }
 out.setIndex(g.index?Array.from(g.index.array,i=>remap[i]):remap)
 for(const {start,count,materialIndex} of g.groups)out.addGroup(start,count,materialIndex)
 return out
}
function round(detail,rough){
 const g=new T.IcosahedronGeometry(.6,detail),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z)
  const k=.6*(1+rough*(sin(v.x*7.1+v.y*3.7)+sin(v.y*6.3-v.z*5.2)+sin(v.z*7.7+v.x*2.9))/3);p.setXYZ(i,v.x*k,v.y*k,v.z*k)
 }
 return indexed(g)
}
// A sheet held at its left edge, seen from both sides.
function sheet(nx=7,ny=2){
 const pos=[],nor=[],uv=[],index=[]
 for(const f of [1,-1]){const base=pos.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){pos.push(i/nx,j/ny-.5,0);nor.push(0,0,f);uv.push(i/nx,j/ny)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=base+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;f>0?index.push(a,b,d,a,d,c):index.push(a,d,b,a,c,d)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);return g
}
// Seven blades that lean apart. Their fronts look at the runners.
function blades(){
 const pos=[],nor=[],uv=[]
 for(let i=0;i<7;i++){const a=(i-3)/3,x=a*.24,z=.16*sin(i*2.4),h=1-.42*a*a-.1*(i%2),w=.055
  pos.push(x-w,0,z,x+w,0,z,x+a*.34,h,z+.1*cos(i*3));for(const y of [0,0,1]){nor.push(a*.35,.8,.45);uv.push(.5,y)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
}
// A tongue of fire, one metre high.
function tongue(){
 const g=new T.LatheGeometry([[0,0],[.3,.07],[.43,.24],[.36,.46],[.2,.7],[.08,.88],[0,1]].map(p=>new T.Vector2(...p)),9);return g
}
export const plain={box:new T.BoxGeometry(),col:new T.CylinderGeometry(.50,.50,1,12),bush:new T.IcosahedronGeometry(.60,0),ring:new T.TorusGeometry(.43,.068,6,18)}
let fine
export const worn=()=>fine??={box:mark(new T.BoxGeometry(),0),col:mark(indexed(new T.CylinderGeometry(.5,.5,1,14)),1),bush:mark(desk?round(1,.07):round(0,0),2),crown:mark(desk?round(3,.16):round(1,.13),2),ring:mark(new T.TorusGeometry(.43,.068,6,18),3),cloth:mark(sheet(),4),tuft:mark(blades(),5),flame:mark(tongue(),6)}
// ---- wind, clouds and the direction of the shadows ----
export function weather(){
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?.3:1
 return {clock:{value:0},wind:{value:calm},slope:{value:new T.Vector2(.5,-.375)},haze:{value:new T.Color(0xc7dacb)},depth:{value:.30}}
}
export function worked(soft){
 const m=new T.MeshLambertMaterial()
 if(soft)return m
 const air=m.userData.air=weather();air.grainMap={value:grain()};air.litMap={value:grain(TILE,true)}
 if(desk)m.defines={FINE:''}
 m.customProgramCacheKey=()=>'course-worked-4'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air)
  s.vertexShader=`attribute float form;uniform float clock,wind;uniform sampler2D grainMap;varying float vVeil;
varying vec3 vSpot;varying vec4 vFace;flat varying vec2 vMatter;varying float vPart;
`+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 float sailing=0.;
 if(form==4.){sailing=clock*5.6+instanceMatrix[3].x*.7-instanceMatrix[3].z*.41;float steep=cos(sailing-position.x*6.2)*position.x*.62*wind;objectNormal=normalize(vec3(steep*objectNormal.z,0.,objectNormal.z));}`)
  .replace('#include <color_vertex>',`#include <color_vertex>
 // The material travels in the red channel, above the colour itself.
 vMatter=vec2(floor(vColor.r*.5+.001),form);vColor.r-=2.*vMatter.x;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),flank=abs(normal);
 if(form==1.&&flank.y<.5)vFace=vec4(uv.x*3.1416*size.x,position.y*size.y,9.,size.y*.5);
 else if(flank.x>.7)vFace=vec4(position.zy*size.zy,size.zy*.5);
 else if(flank.y>.7)vFace=vec4(position.xz*size.xz,size.xz*.5);
 else vFace=vec4(position.xy*size.xy,size.xy*.5);
 vPart=form==5.?uv.y:uv.x;
 if(form==6.){float y=position.y,f=clock*wind*8.5+instanceMatrix[3].z*2.1+instanceMatrix[3].x;transformed.x+=(sin(f-y*5.)*.17+sin(f*1.7-y*8.)*.09)*y*y;transformed.z+=sin(f*1.3-y*4.)*.12*y*y;transformed.y*=.86+.16*sin(f*.83)+.08*sin(f*2.1);vPart=y;}
 if(form==4.){vFace=vec4(uv.x-.5,uv.y-.5,size.xy);transformed.z+=(sin(sailing-position.x*6.2)*.13*position.x+sin(sailing*.43)*.1*position.x*position.x)*wind*size.x/size.z;transformed.y-=.1*position.x*position.x;}`)
  .replace('#include <project_vertex>',`
 vec4 spot=instanceMatrix*vec4(transformed,1.);
 if(vMatter.x==4.){
  // Gusts cross the whole place; every crown trembles a little by itself.
  float gust=.55+.45*sin(clock*.62+spot.z*.055+spot.x*.09),far=form==5.?transformed.y*size.y*.55:min(1.,spot.y*.13)*.34;
  spot.x+=wind*far*gust*(.55+.5*sin(clock*1.9+spot.z*.31+spot.x*.4));
  spot.z+=wind*far*.45*sin(clock*2.3+spot.x*.7+spot.z*.2);
  if(form!=5.)spot.y+=wind*.035*size.y*.3*sin(clock*3.1+spot.x*1.7+spot.z*1.3);
 }
 vSpot=(modelMatrix*spot).xyz;
 // Shadows of clouds wander over everything. They are wider than any one block.
 vVeil=smoothstep(.40,.62,textureLod(grainMap,vSpot.xz*.0115+vec2(.0085,.0052)*clock*wind,0.).r);
 vec4 mvPosition=viewMatrix*vec4(vSpot,1.);gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader=`uniform sampler2D grainMap,litMap;uniform float clock,wind;uniform vec3 haze;varying float vVeil;
varying vec3 vSpot;varying vec4 vFace;flat varying vec2 vMatter;varying float vPart;
#define pick(uv) texture2D(grainMap,uv)
#define feel(uv) texture2D(litMap,uv)
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 int kind=int(vMatter.x+.5);float form=vMatter.y;
 {
  float up=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz),side=step(up,.5),tone=1.;
  vec3 c=diffuseColor.rgb;
#ifdef FINE
  // A second, much smaller grain for what is near. A phone has no room for it.
  float near=1.-smoothstep(7.,30.,vViewPosition.z);
#endif
  if(kind==1){
   bool track=abs(vSpot.x)<4.02;
   vec2 at=vSpot.xz*(track?vec2(.52,.17):vec2(.43));
   vec4 a=pick(vSpot.xz*.071),b=feel(at),p=b;
   // Lit from the upper left: the tooth of the ground has a bright and a dark side.
   tone=1.+(a.r-.5)*.42+(b.g-.5)*.18+clamp((b.r-.5)*.72,-.22,.22);
   tone*=1.-.09*smoothstep(.60,.85,p.b)*smoothstep(.48,.6,a.g)+.07*smoothstep(.80,.92,p.b);
   if(track){
    // Six worn lanes, and loose sand that gathers at the rails.
    float lane=abs(fract(vSpot.x/1.24+.0)-.5)*2.,edge=smoothstep(2.7,3.95,abs(vSpot.x));
    tone*=1.-.075*(1.-smoothstep(.1,.75,abs(lane-.5)*2.))*(.6+.8*a.g);tone*=1.-.20*edge*(.5+a.r);
    c=mix(c,c*vec3(1.10,1.05,.94),edge*.5);
   }
  }else if(kind==6){
   vec4 a=pick(vSpot.xz*.06),b=pick(vSpot.xz*.31);
   float roll=sin(vSpot.z*.42+vSpot.x*.65-clock*1.25*wind+a.r*7.);
   tone=1.+(a.r-.5)*.62+(b.b-.45)*.34+(b.g-.5)*.22+.07*smoothstep(.35,1.,roll);
   c=mix(c,c*vec3(1.12,1.05,.80),smoothstep(.45,.68,a.g));
  }else if(kind==2){
   vec2 at=vFace.xy*.42+vSpot.z*.07;vec4 a=pick(at*.45),b=feel(at);
   float rough=form==1.?.4:1.;tone=1.+(a.r-.5)*.26*rough+clamp((b.r-.5)*.5*rough,-.15,.15)-.12*rough*(1.-smoothstep(.0,.10,b.a))*smoothstep(.45,.6,a.g);
   c=mix(c,c*vec3(.90,.86,.76),smoothstep(.5,.72,a.g)*.8*rough);
   float wide=fwidth(vFace.x)+fwidth(vFace.y);
   if(form==1.&&vFace.w>.95){
    // Twenty flutes round a tall shaft.
    float n=vPart*20.,w=fwidth(n),f=abs(fract(n)-.5)*2.;tone*=mix(1.,mix(.70,1.10,smoothstep(.0,.75,f)),1.-smoothstep(.25,.9,w));
   }else if(form==0.&&min(vFace.z,vFace.w)>.33){
    // Large faces are built of blocks.
    float row=floor(vFace.y/.56),q=vFace.x/1.18+.5*mod(row,2.);vec2 g=vec2(abs(fract(q)-.5)*1.18,abs(fract(vFace.y/.56)-.5)*.56);
    float seam=min(.59-g.x,.28-g.y),see=1.-smoothstep(.02,.09,wide);
    tone*=1.-.34*see*(1.-smoothstep(.006,.022+wide,seam))+.09*(pick(vec2(floor(q)*.37,row*.61)).g-.5)*see;
   }
  }else if(kind==3||kind==12){
   bool along=vFace.z>=vFace.w&&form!=1.;vec2 at=along?vFace.xy:vFace.yx;float broad=along?vFace.w:vFace.z;
   if(kind==3){
    float a=pick(vec2(at.x*.10,at.y*1.25)+vSpot.zx*.013).g,b=pick(vec2(at.x*.05,at.y*.42)).r;
    tone=1.+(a-.5)*.72+(b-.5)*.34;
    if(broad>.34){float w=fwidth(at.y),s=abs(fract(at.y/.235)-.5)*.235;tone*=1.-.42*(1.-smoothstep(.02,.10,w))*(1.-smoothstep(.004,.016+w,.1175-s));}
   }else tone=1.+(pick(vec2(at.x*.31,at.y*2.1)+vSpot.zx*.02).g-.5)*1.05+(pick(vSpot.xz*.2).r-.5)*.3;
  }else if(kind==4){
   if(form==5.){tone=mix(.55,1.28,vPart);c=mix(c,c*vec3(1.22,1.14,.72),vPart*.6);}
   else{
#ifdef FINE
    // Mirrored on the left, where the slant would otherwise smear along the crown.
    vec2 at=vec2((vSpot.x<0.?-vSpot.x:vSpot.x)+vSpot.z*.62,vSpot.y*.92+vSpot.z*.31);
#else
    vec2 at=vec2(vSpot.x+vSpot.z*.62,vSpot.y*.92+vSpot.z*.31);
#endif
    vec4 a=pick(at*.17),b=pick(at*.46),e=pick(at*.21+.4);
    float leafy=mix(b.b,a.b,.42);
    tone=mix(.50,1.36,smoothstep(.08,.82,leafy))*mix(.70,1.16,smoothstep(-.75,.75,up))*(1.+(e.r-.5)*.5);
    // Young leaves let the sun through.
    c=mix(c,c*vec3(1.30,1.18,.66),smoothstep(.45,.95,leafy)*smoothstep(-.3,.8,up)*.75);
   }
  }else if(kind==5){
   if(up>.5){
    vec2 q=vSpot.xz;vec4 a=pick(q*.115+vec2(.021,.013)*clock),b=pick(q*.19-vec2(.012,.024)*clock);
    float h=a.g+b.g-1.,far=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
    c=mix(c*(.70+.55*a.r),haze,clamp(.06+.62*far*far*far*far,0.,.7));
    float net=pick(q*.27+.02*sin(clock*.7)).a;tone=1.+h*.75;
    // Light gathers in thin nets; only the crests of the waves turn white.
    c+=vec3(.95,.98,.88)*smoothstep(.12,.30,h)*(1.-smoothstep(.0,.30,net))*.42;c+=.10*(1.-smoothstep(.0,.13,net))*vec3(.7,1.,.95);
   }else{float f=pick(vec2(vSpot.x*.5+vSpot.z*.63,vSpot.y*.16+clock*.62)).g;tone=.86+.62*f;c=mix(c,vec3(.93,1.,.98),smoothstep(.52,.72,f)*.75);}
  }else if(kind==8){
   vec2 at=vec2(vSpot.x*.55+vSpot.z*.83,vSpot.y);vec4 a=pick(vec2(at.x*.018,at.y*.27)),b=feel(at*.33);
   // Layers of old ground, cracked and lit along their edges.
   tone=1.+(a.r-.5)*.85+clamp((b.r-.5)*.85,-.3,.3)-.30*(1.-smoothstep(.0,.12,b.a))*smoothstep(.42,.6,a.g);
   tone*=mix(.74,1.15,smoothstep(-.6,.7,up));c=mix(c,c*vec3(1.16,1.02,.84),smoothstep(.5,.75,a.g));
  }else if(kind==7){
   // A border, a lozenge, and folds that catch the light.
   vec2 q=vFace.xy*vFace.zw;vec2 h=vFace.zw*.5;float rim=min(h.x-abs(q.x),h.y-abs(q.y)),d=abs(q.x)+abs(q.y);
   float gilt=max(step(rim,.055)*step(.028,rim),step(d,.23)*step(.17,d)+step(d,.10));
   c=mix(c,vec3(.72,.40,.08),clamp(gilt,0.,1.));tone=1.+(pick(q*2.3).g-.5)*.22;
  }else if(kind==10){
   vec3 n=normalize(vNormal),e=normalize(vViewPosition),l=normalize((viewMatrix*vec4(-.42,.84,.34,0.)).xyz);
   float s=pow(max(dot(n,normalize(e+l)),0.),18.);tone=.90+.25*pick(vFace.xy*.8+vSpot.z*.1).g;c+=vec3(1.,.86,.52)*s*.75;
  }else if(kind==0)tone=1.+(pick(vFace.xy*.36+vSpot.z*.05).g-.5)*.20;
#ifdef FINE
  if(near>0.){
   if(kind==4&&form!=5.){
    // Single leaves, each with a lit upper side and a dark gap below it.
    vec2 at=vec2((vSpot.x<0.?-vSpot.x:vSpot.x)+vSpot.z*.62,vSpot.y*.92+vSpot.z*.31);vec4 f=pick(at*.92+.17),h=pick(at*.92+vec2(.182,.158));
    tone*=1.+near*((f.b-.36)*1.25+clamp((f.b-h.b)*1.1,-.3,.3));
   }else if(kind==1||kind==6){
    vec4 f=feel(vSpot.xz*(kind==1?vec2(1.9,1.45):vec2(2.3)));tone*=1.+near*(clamp((f.r-.5)*.62,-.2,.2)+(f.g-.5)*.16);
   }else if(kind==2||kind==8){vec4 f=feel(vFace.xy*1.7+vSpot.z*.11);tone*=1.+near*(clamp((f.r-.5)*.5,-.16,.16)+(f.g-.5)*.14);}
   else if(kind==3){bool along=vFace.z>=vFace.w&&form!=1.;vec2 at=along?vFace.xy:vFace.yx;tone*=1.+near*(pick(vec2(at.x*.31,at.y*3.9)+vSpot.zx*.013).g-.5)*.42;}
   else if(kind==7)tone*=1.+near*(.10*sin(vFace.x*vFace.z*150.)*sin(vFace.y*vFace.w*150.))*(1.-smoothstep(.2,.9,fwidth(vFace.y*vFace.w)*150.));
  }
#endif
  if(form==6.)c=mix(c*1.15+vec3(.25,.16,.02)*(1.-vPart),c*vec3(1.,.42,.22),smoothstep(.35,1.,vPart));
  if(form==0.&&kind!=1&&kind!=6&&kind!=5){
   // The edges of worked things are worn bright.
   vec2 r=vFace.zw-abs(vFace.xy);float e=min(r.x,r.y),w=fwidth(e)+.0001,s=min(vFace.z,vFace.w);
   tone+=(kind==2||kind==3?.26:.15)*(1.-smoothstep(0.,.018+w,e))*smoothstep(.04,.09,s)*min(1.,.022/w);
  }
  tone*=mix(1.,mix(.62,1.,smoothstep(0.,1.1,vSpot.y)),side*(kind==9||kind==5?0.:1.));
  if(kind!=9)tone*=1.-.17*vVeil*(kind==0||kind==7?.5:1.);
  diffuseColor.rgb=c*tone*mix(vec3(.84,.90,1.08),vec3(1.05,1.01,.94),smoothstep(-.5,.8,up));
 }`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 // Broken stone has facets; leaves and cast metal are round.
 if(kind==8)normal=normalize(mix(normal,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),.72));`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(kind==9)totalEmissiveRadiance+=diffuseColor.rgb*(.95+.2*sin(clock*13.+vSpot.y*9.+vSpot.z));
 else if(kind==4)totalEmissiveRadiance+=diffuseColor.rgb*.10;`)
 }
 return m
}
// ---- shadows on the ground ----
// Everything that stands beside or on the track is pressed flat along the light
// and drawn once per pixel, so crossing shadows do not add up. Round things are
// mostly crowns of trees: light falls through them in spots.
const flatten=new Map()
export function shade(air,leafy=false){
 const key=leafy?air.clock:air;if(flatten.has(key))return flatten.get(key)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6,
  stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,
  defines:leafy?{LEAFY:1}:{},uniforms:{slope:air.slope,depth:air.depth,clock:air.clock,wind:air.wind,grainMap:air.grainMap},
  vertexShader:`uniform vec2 slope;uniform float clock,wind;varying float vDim;varying vec3 vAt;
void main(){vec4 p=instanceMatrix*vec4(position,1.);float h=max(p.y,0.);
 p.x+=h*slope.x+wind*.05*max(0.,h-2.)*sin(clock*1.9+p.z*.31);p.z+=h*slope.y;vAt=vec3(p.x,h,p.z);p.y=.021;
 vec4 v=viewMatrix*p;vDim=1.-smoothstep(26.,62.,-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform float depth,clock,wind;uniform sampler2D grainMap;varying float vDim;varying vec3 vAt;
void main(){float a=depth*vDim;
#ifdef LEAFY
 // The higher the crown, the larger and softer the spots.
 float high=smoothstep(1.2,4.,vAt.y);vec2 q=vAt.xz*.105+vec2(.006,.004)*sin(clock*1.1)*wind;
 float s=texture2D(grainMap,q).g*.62+texture2D(grainMap,q*1.9+.3).r*.38;
 a*=mix(1.,smoothstep(.40,.60,s),high);if(a<.012)discard;
#endif
 gl_FragColor=vec4(.055,.035,.10,a);}`})
 flatten.set(key,m);return m
}
export const outline={box:indexed(new T.BoxGeometry(),true),col:indexed(new T.CylinderGeometry(.5,.5,1,8,1,true),true),bush:indexed(new T.IcosahedronGeometry(.6,0),true),ring:new T.TorusGeometry(.43,.068,3,14)}
export const casts=kind=>kind!==GLOW&&kind!==VAPOUR&&kind!==WATER&&kind!==EARTH&&kind!==FIELD
