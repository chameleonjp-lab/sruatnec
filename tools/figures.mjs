// Cuts the four bodies of the game into flat, jointed figures for the painted
// story: seen from the side, one outline per limb, in millimetres around its
// joint. Black for the body, wine for hair, linen for cloth. Run from the root:
//   node tools/figures.mjs
import {writeFileSync} from 'node:fs'
import {T,actor,loadActor} from '../tests/headless.mjs'
for(const t of ['Human','Horse','Centaur'])await loadActor(t)
const K=600,W=1560,H=1420,X=780,Y=1380
const legs=(a,b,c,d,s)=>({['thigh'+s]:[[a+s,'Knee'+s],'hips'],['shin'+s]:[[b+s],'thigh'+s],['foot'+s]:[[c+s,d+s],'shin'+s]})
const paws=(k,s)=>({[k+s]:[[(k==='fore'?'Front':'Rear')+s],'body'],[k+'Low'+s]:[['Joint'+(k==='fore'?'Front':'Rear')+s],k+s],[k+'Hoof'+s]:[[(k==='fore'?'Foot':'Hind')+s],k+'Low'+s]})
const arms=s=>({['arm'+s]:[['Arm'+s],'chest'],['hand'+s]:[['Elbow'+s,'Hand'+s],'arm'+s]})
const top={chest:[['Spine','Chest'],null],head:[['Head','Neck'],'chest']}
const horseHead={neck:[['Neck','Poll','Mane3','Mane2'],null],face:[['Head','Jaw','Mane1','Fringe','EarL','EarR','LidL','LidR'],'neck']}
const quad={body:[['Root'],null],tail:[['Tail','Switch'],'body'],...paws('fore','L'),...paws('fore','R'),...paws('hind','L'),...paws('hind','R')}
const human={hips:[['Root','ClothL','ClothR'],null],...legs('Thigh','Shin','Foot','Toe','L'),...legs('Thigh','Shin','Foot','Toe','R')}
const plans={
 man:['Human',{...human,...top,chest:[['Spine','Chest'],'hips'],...arms('L'),...arms('R')}],
 horse:['Horse',{...quad,...horseHead,neck:[horseHead.neck[0],'body']}],
 centaur:['Centaur',{...quad,...top,chest:[['Spine','Chest'],'body'],...arms('L'),...arms('R')}],
 slow:['Ruatnec',{...human,...horseHead,neck:[horseHead.neck[0],'hips']}]
}
function blur(m,r){
 const t=new Float32Array(W*H),o=new Float32Array(W*H),n=2*r+1
 for(let y=0;y<H;y++){let s=0;for(let x=0;x<W;x++){s+=m[y*W+x]-(x>=n?m[y*W+x-n]:0);if(x>=n)t[y*W+x-r]=s/n}}
 for(let x=0;x<W;x++){let s=0;for(let y=0;y<H;y++){s+=t[y*W+x]-(y>=n?t[(y-n)*W+x]:0);if(y>=n)o[(y-r)*W+x]=s/n}}
 return o
}
// Closed contours of a soft mask at one half.
function trace(f){
 const next=new Map(),cut=(a,b)=>(.5-a)/(b-a)
 for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
  const i=y*W+x,a=f[i],b=f[i+1],c=f[i+W+1],d=f[i+W],k=(a>.5)|(b>.5)<<1|(c>.5)<<2|(d>.5)<<3
  if(!k||k===15)continue
  // Edges by number: 2i horizontal at x,y; 2i+1 vertical at x,y.
  const top=[2*i,x+cut(a,b),y],right=[2*(i+1)+1,x+1,y+cut(b,c)],low=[2*(i+W),x+cut(d,c),y+1],left=[2*i+1,x,y+cut(a,d)]
  const go={1:[[left,top]],2:[[top,right]],3:[[left,right]],4:[[right,low]],5:[[left,top],[right,low]],6:[[top,low]],7:[[left,low]],8:[[low,left]],9:[[low,top]],10:[[top,right],[low,left]],11:[[low,right]],12:[[right,left]],13:[[right,top]],14:[[top,left]]}[k]
  for(const [p,q] of go)next.set(p[0],[p,q[0]])
 }
 const loops=[]
 while(next.size){const first=next.keys().next().value;let e=first;const loop=[];while(next.has(e)){const [p,to]=next.get(e);next.delete(e);loop.push([p[1],p[2]]);e=to}loops.push(loop)}
 return loops
}
function thin(p,tol){
 // Douglas-Peucker from two far points of the ring.
 let far=0,best=0;p.forEach((q,i)=>{const d=(q[0]-p[0][0])**2+(q[1]-p[0][1])**2;if(d>best){best=d;far=i}})
 const run=(a,b)=>{let m=0,k=-1;const [x,y]=p[a],[u,v]=p[b%p.length],l=Math.hypot(u-x,v-y)||1;for(let i=a+1;i<b;i++){const d=Math.abs((u-x)*(p[i][1]-y)-(v-y)*(p[i][0]-x))/l;if(d>m){m=d;k=i}}return m>tol?[...run(a,k),...run(k,b)]:[p[a]]}
 return far?[...run(0,far),...run(far,p.length)]:[]
}
const area=p=>{let s=0;p.forEach(([x,y],i)=>{const q=p[(i+1)%p.length];s+=x*q[1]-q[0]*y});return Math.abs(s/2)}
function path(mask,joint,soft,least,tol){
 let out=''
 for(const loop of trace(blur(blur(mask,soft),soft))){
  if(area(loop)<least)continue
  const r=thin(loop,tol).map(([x,y])=>[Math.round((x-X)/K*1000-joint[0]),Math.round((y-Y)/K*1000-joint[1])])
  if(r.length<3)continue
  let [x,y]=r[0];out+='M'+x+' '+y+'l'
  const steps=[];for(let i=1;i<r.length;i++){steps.push(r[i][0]-x,r[i][1]-y);[x,y]=r[i]}
  out+=steps.map((v,i)=>i&&v>=0?' '+v:v).join('')+'z'
 }
 return out
}
// The centaur keeps the hinges of its legs beside the bone. A flat figure
// needs them inside the limb: take those of the horse, whose legs these are.
const out={},hinge={}
for(const [name,[type,plan]] of Object.entries(plans)){
 const a=actor(0,false,type),m=a.mesh,bones=m.skeleton.bones,e=new T.Euler()
 for(const b of bones)b.quaternion.identity()
 // Arms straight down beside the body, so that they turn in the picture plane.
 for(const s of ['L','R'])if(a.b['Arm'+s]){a.b['Arm'+s].quaternion.setFromEuler(e.set(0,0,s==='L'?-.47:.47));a.b['Elbow'+s].quaternion.setFromEuler(e.set(0,0,s==='L'?.05:-.05))}
 a.group.position.set(0,0,0);a.group.updateMatrixWorld(true);m.skeleton.update()
 const {position,uv,_region,skinIndex,skinWeight}=m.geometry.attributes,n=position.count,at=new Float32Array(n*3),v=new T.Vector3()
 for(let i=0;i<n;i++){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);at.set([v.z*K+X,Y-v.y*K,v.x],i*3)}
 const img=m.material.map.image,{createCanvas}=await import('../tests/headless.mjs'),c=createCanvas(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0)
 const px=g.getImageData(0,0,img.width,img.height).data,ix=m.geometry.index.array,parts={}
 for(const [part,[names,parent]] of Object.entries(plan)){
  const mine=new Set(names.map(k=>bones.indexOf(a.b[k])).filter(i=>i>=0)),share=new Float32Array(n)
  for(let i=0;i<n;i++)for(let k=0;k<4;k++)if(mine.has(skinIndex.getComponent(i,k)))share[i]+=skinWeight.getComponent(i,k)
  const near=new Float32Array(W*H).fill(-9),ink=new Float32Array(W*H),wine=new Float32Array(W*H),linen=new Float32Array(W*H)
  for(let t=0;t<ix.length;t+=3){
   const A=ix[t],B=ix[t+1],C=ix[t+2];if(Math.max(share[A],share[B],share[C])<.1)continue
   // Belts and hems belong to the hips alone.
   const r=_region.getX(A);if(/^thigh/.test(part)&&(r===6||r===7))continue
   const ax=at[A*3],ay=at[A*3+1],bx=at[B*3],by=at[B*3+1],cx=at[C*3],cy=at[C*3+1],ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(ar)<1e-7)continue
   for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(H-1,Math.max(ay,by,cy));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=Math.min(W-1,Math.max(ax,bx,cx));x++){
    const p=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/ar,q=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/ar;if(p<-.02||q<-.02||p+q>1.02)continue
    const i=y*W+x,d=at[A*3+2]*(1-p-q)+at[B*3+2]*p+at[C*3+2]*q;if(d<=near[i])continue
    near[i]=d;ink[i]=1;wine[i]=r===2&&type!=='Human'&&!(type==='Centaur'&&/head|chest/.test(part))?1:0
    const U=uv.getX(A)*(1-p-q)+uv.getX(B)*p+uv.getX(C)*q,V=uv.getY(A)*(1-p-q)+uv.getY(B)*p+uv.getY(C)*q
    const o=(Math.min(img.height-1,Math.floor(V*img.height))*img.width+Math.min(img.width-1,Math.floor(U*img.width)))*4
    linen[i]=(r===6||r===7)&&px[o]*.31+px[o+1]*.55+px[o+2]*.14>92?1:0
   }
  }
  const b=a.b[names[0]].getWorldPosition(v),joint=type==='Centaur'&&/^(fore|hind)/.test(part)?hinge[part]:[Math.round(b.z*1000),Math.round(-b.y*1000)];if(type==='Horse')hinge[part]=joint
  const q=parts[part]={at:joint};if(parent)q.on=parent
  for(const [k,mask,soft,least,tol] of [['ink',ink,2,60,.42],['wine',wine,2,90,.5],['linen',linen,2,150,.5]]){const d=path(mask,joint,soft,least,tol);if(d)q[k]=d}
 }
 out[name]=parts
}
let text='// Written by tools/figures.mjs from the models of the game. Do not edit.\nexport const figures={\n'
text+=Object.entries(out).map(([n,parts])=>' '+n+':{\n'+Object.entries(parts).map(([k,p])=>'  '+k+':'+JSON.stringify(p).replace(/"(\w+)":/g,'$1:')).join(',\n')+'\n }').join(',\n')+'\n}\n'
writeFileSync('dist/js/story/figures.js',text)
console.log((text.length/1024).toFixed(0)+' KB',Object.fromEntries(Object.entries(out).map(([k,p])=>[k,Object.keys(p).length])))
