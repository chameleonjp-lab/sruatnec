// Exact CPU path for the race. Only visible fragments are shaded. All indices,
// weights, normal directions and UVs come from the editor mesh.
const {min,max,sqrt,round,ceil,floor,abs}=Math
const cache=new WeakMap()
const instanceCache=new WeakMap()
// Build the blend table once on the UI side and reuse it in all workers.
export function sharedGeometry(g){
 let d=cache.get(g)
 if(!d){d=palette(g);cache.set(g,d)}
 const {matrices,work,projected,...values}=d
 return values
}
function palette(g){
 if(g.coordinates)return {...g,matrices:new Float32Array(g.rows.length*12),work:new Float32Array(g.weights.length*6),projected:new Float64Array(g.weights.length)}

 const a=g.attributes,n=a.position.count,w=a.skinWeight.array,j=a.skinIndex.array
 const keys=new Map(),rows=[],weights=new Uint32Array(n)
 for(let i=0;i<n;i++){
  let k=i*4,key=j[k]
  if(w[k]!==1){key=''
   for(let l=k;l<k+4&&w[l];l++)key+=j[l]+'/'+w[l]+','
  }
  if(!keys.has(key)){keys.set(key,rows.length);rows.push(k)}
  weights[i]=keys.get(key)*12
 }
 const idx=g.index.array
 return {coordinates:a.position.array,normals:a.normal.array,uv:a.uv.array,part:a._region.array,idx,rows:Int32Array.from(rows),weights,w,j,
  matrices:new Float32Array(rows.length*12),work:new Float32Array(n*6),projected:new Float64Array(n)}
}
function deform(d,bone,P,W,H){
 const {coordinates:q,normals:n,uv,rows,weights,w,j,matrices:m,work:o}=d
 for(let i=0;i<rows.length;i++){
  let k=rows[i],u=i*12,t=j[k]*16
  for(let l=0;l<4;l++){
   m[u+l*3]=bone[t+l*4]*w[k];m[u+l*3+1]=bone[t+l*4+1]*w[k];m[u+l*3+2]=bone[t+l*4+2]*w[k]
  }
  for(let b=k+1;b<k+4&&w[b];b++){
   let t=j[b]*16,h=w[b]
   for(let l=0;l<4;l++){
    m[u+l*3]+=bone[t+l*4]*h;m[u+l*3+1]+=bone[t+l*4+1]*h;m[u+l*3+2]+=bone[t+l*4+2]*h
   }
  }
 }
 const m0=P[0],m1=P[1],m3=P[3],m4=P[4],m5=P[5],m7=P[7],m8=P[8],m9=P[9],m11=P[11],m12=P[12],m13=P[13],m15=P[15]
 for(let i=0,k=0,u=0;i<weights.length;i++,k+=3,u+=6){
  let b=weights[i],a=q[k],c=q[k+1],e=q[k+2]
  const x=a*m[b]+c*m[b+3]+e*m[b+6]+m[b+9],y=a*m[b+1]+c*m[b+4]+e*m[b+7]+m[b+10],z=a*m[b+2]+c*m[b+5]+e*m[b+8]+m[b+11]
  const h=1/(m3*x+m7*y+m11*z+m15)
  d.projected[i]=h
  o[u]=(1+h*(m0*x+m4*y+m8*z+m12))*W;o[u+1]=(1-h*(m1*x+m5*y+m9*z+m13))*H;o[u+2]=h
  // A cell is open on both sides. The exact integer edge receives
  // a nonmatching tag, so matching cells have no sample in them.
  const X=o[u],Y=o[u+1],ix=floor(X),iy=floor(Y)
  o[u+3]=X===ix?NaN:ix;o[u+5]=Y===iy?NaN:iy
  o[u+4]=0
 }
}
function lighting(d,i){
 const b=i/6,o=d.work,u=d.weights[b],k=b*3,n=d.normals,m=d.matrices
 let v=o[i+4]
 if(v)return v
 const a=n[k],c=n[k+1],e=n[k+2]
 const A=a*m[u]+c*m[u+3]+e*m[u+6],B=a*m[u+1]+c*m[u+4]+e*m[u+7],C=a*m[u+2]+c*m[u+5]+e*m[u+8]
 o[i+4]=.764+(.38*max(0,-.48*A+.72*B+.52*C)+.22*max(0,.38*A+.53*B-.8*C))/(sqrt(A*A+B*B+C*C)||1)
 return o[i+4]
}
const f32=Math.fround
function raster(d,packet,actor,W,H,TW,TH){
 const {work:p,part:regions,idx,uv}=d,depth=packet.slot
 let out=packet.buffer,n=packet.n
 for(let k=0;k<idx.length;k+=3){
  let a=idx[k]*6,b=idx[k+1]*6,c=idx[k+2]*6
  // Consecutive triangles usually lie wholly between adjacent sample
  // centres. Reject only intervals containing no integer (exact edges stay).
  if(p[a+3]===p[b+3]&&p[a+3]===p[c+3]||p[a+5]===p[b+5]&&p[a+5]===p[c+5])continue
  const ax=p[a],bx=p[b],cx=p[c],l=max(0,ceil(min(ax,bx,cx))),r=min(W-1,floor(max(ax,bx,cx)))
  if(l>r)continue
  const ay=p[a+1],by=p[b+1],cy=p[c+1],t=max(0,ceil(min(ay,by,cy))),bt=min(H-1,floor(max(ay,by,cy)))
  if(t>bt)continue
  const qa=p[a+2],qb=p[b+2],qc=p[c+2]
  if(qa<=0||qb<=0||qc<=0)continue
  let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(abs(det)<1e-7)continue
  let ua=(by-cy)/det,va=(cx-bx)/det,ub=(cy-ay)/det,vb=(ax-cx)/det
  for(let y=t;y<=bt;y++){
   let U=ua*(l-cx)+va*(y-cy),V=ub*(l-cx)+vb*(y-cy),pos=y*W+l
   for(let x=l;x<=r;x++,pos++,U+=ua,V+=ub){
    let K=1-U-V
    if(U<-.0001||V<-.0001||K<-.0001)continue
    let q=U*qa+V*qb+K*qc
    let ptr=depth[pos]
    if(ptr){
     if(q<f32(out[ptr+2]))continue
    }else{
     ptr=depth[pos]=1+n*4
     n++
     if(ptr+3>=out.length){
      let a=new Float64Array(min(4*W*H+1,2*out.length+1));a.set(out);out=packet.buffer=a
     }
     out[ptr]=pos
    }
    const ia=a/3,ib=b/3,ic=c/3
    const ha=d.projected[a/6],hb=d.projected[b/6],hc=d.projected[c/6]
    const x=round((TW-1)*(f32(uv[ia]*ha)*U+f32(uv[ib]*hb)*V+f32(uv[ic]*hc)*K)/q)
    const y=round((TH-1)*(f32(uv[ia+1]*ha)*U+f32(uv[ib+1]*hb)*V+f32(uv[ic+1]*hc)*K)/q)
    out[ptr+1]=((y*TW+x)<<7)|(actor<<4)|regions[idx[k]]
    out[ptr+2]=q
    out[ptr+3]=lighting(d,a)*U+lighting(d,b)*V+lighting(d,c)*K
   }
  }
 }
 packet.n=n
}
// Only return fragments that actually hit the camera. Workers never need
// to allocate, decode or clone the 2048x2048 colour image.
export function fragments(g,states,w,h,proj,tw,th,packet,buffer){
 let d=cache.get(g)
 if(!d){d=palette(g);cache.set(g,d)}
 if(packet.slot?.length!==w*h)packet.slot=new Uint32Array(w*h)
 packet.buffer=buffer||new Float64Array(4*4096+1)
 packet.n=0
 for(let i=0;i<states.length;i++){
  deform(d,states[i],proj,w*.5,h*.5)
  raster(d,packet,i,w,h,tw,th)
 }
 for(let i=1;i<=4*packet.n;i+=4)packet.slot[packet.buffer[i]]=0
 return packet
}
export function dye(style){
 const h=style.hue.value,t=style.shift.value,s=style.sash.value
 return {h,tr:sqrt(t.x),tg:sqrt(t.y),tb:sqrt(t.z),sr:210*sqrt(s.x),sg:210*sqrt(s.y),sb:210*sqrt(s.z)}
}
export function compose(renderer,image,tones,out,n){
 const depth=renderer.z,pix=renderer.imd.data
 for(let p=1;p<=4*n;p+=4){
    const pos=out[p],q=out[p+2]
    if(f32(q)<depth[pos])continue
    depth[pos]=q
    const i=pos*4,m=out[p+1],off=(m>>>7)*4,region=m&15
    const {h,tr,tg,tb,sr,sg,sb}=tones[(m>>4)&7]
    let R=image[off],G=image[off+1],B=image[off+2]
    if(h){
     let L=R*.31+G*.55+B*.14
     if(region===1&&L<199){
      let lift=h>.9?min(1,L/100)*(h>.95?67:30):0
      R=(R*(1-h)+L*h)*tr+lift;G=(G*(1-h)+L*h)*tg+lift;B=(B*(1-h)+L*h)*tb+lift
     }else if(region===2&&h>.9){R=G=B=L*1.3+47}
     else if(region===7&&R>G*1.7){R=sr;G=sg;B=sb}
    }
    let fog=min(.82,max(0,(1/q-19)/62)),diffuse=out[p+3]*(1-fog)
    pix[i]=R*diffuse+fog*197;pix[i+1]=G*diffuse+fog*213;pix[i+2]=B*diffuse+fog*200;pix[i+3]=255

 }
}
export function runner(renderer,mesh,texture){
 mesh.skeleton.update()
 const packet=renderer.packet??={}
 fragments(mesh.geometry,[mesh.skeleton.boneMatrices],renderer.w,renderer.h,renderer.proj.elements,texture.w,texture.h,packet,packet.buffer)
 compose(renderer,texture.a,[dye(mesh.material.userData.tone)],packet.buffer,packet.n)
}
// Static instanced scenery. Bake its world positions and constant directional
// lighting once. Keep the original per-pixel depth, fog and material colour.
function prepare(o,renderer,prior){
 const a=o.geometry.attributes,q=a.position.array,n=a.normal.array,idx=o.geometry.index?.array??Uint16Array.from({length:q.length/3},(_,i)=>i)
 const v=q.length/3,capacity=o.instanceMatrix.count
 const xyz=prior?.xyz??new Float32Array(v*4*capacity),col=prior?.col??new Float32Array(4*capacity),temp=prior?.temp??new Float32Array(v*3)
 for(let obj=0;obj<o.count;obj++){
  o.getMatrixAt(obj,renderer.im);o.getColorAt(obj,renderer.color)
  const l=renderer.im.elements,c=renderer.color.convertLinearToSRGB()
  col[4*obj]=255*c.r;col[4*obj+1]=255*c.g;col[4*obj+2]=255*c.b;col[4*obj+3]=l[14]
  let rx=1/(l[0]*l[0]+l[1]*l[1]+l[2]*l[2]||1),ry=1/(l[4]*l[4]+l[5]*l[5]+l[6]*l[6]||1),rz=1/(l[8]*l[8]+l[9]*l[9]+l[10]*l[10]||1)
  for(let j=0,p=obj*v*4;j<q.length;j+=3,p+=4){
   let x=q[j],y=q[j+1],z=q[j+2]
   xyz[p]=l[0]*x+l[4]*y+l[8]*z+l[12];xyz[p+1]=l[1]*x+l[5]*y+l[9]*z+l[13];xyz[p+2]=l[2]*x+l[6]*y+l[10]*z+l[14]
   let A=n[j]*rx,B=n[j+1]*ry,C=n[j+2]*rz
   let a=A*l[0]+B*l[4]+C*l[8],b=A*l[1]+B*l[5]+C*l[9],d=A*l[2]+B*l[6]+C*l[10]
   xyz[p+3]=.764+(.38*max(0,-.48*a+.72*b+.52*d)+.22*max(0,.38*a+.53*b-.8*d))/(sqrt(a*a+b*b+d*d)||1)
  }
 }
 return {xyz,col,idx,v,temp,version:o.instanceMatrix.version}
}
export function background(renderer,o,engine){
 let data=instanceCache.get(o)
 if(data?.version!==o.instanceMatrix.version){data=prepare(o,renderer,data);instanceCache.set(o,data)}
 if(engine)return engine.draw(o,data,renderer)
 let {xyz,col,idx,v,temp:p}=data
 let W=renderer.w,H=renderer.h,depth=renderer.z,pix=renderer.imd.data,m=renderer.proj.elements,cam=renderer.cam.z
 for(let obj=0;obj<o.count;obj++){
  let u=obj*4,z=col[u+3]
  if(renderer.back?(z<cam-2||z>cam+55):(z>cam+3||z<cam-70))continue
  let base=v*u,mask=31
  for(let i=0,j=base;i<v*3;i+=3,j+=4){
   let x=xyz[j],y=xyz[j+1],z=xyz[j+2],q=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
   let X=(.5+.5*q*(m[0]*x+m[4]*y+m[8]*z+m[12]))*W,Y=(.5-.5*q*(m[1]*x+m[5]*y+m[9]*z+m[13]))*H
   p[i]=X;p[i+1]=Y;p[i+2]=q
   mask&=(X<0?1:X>=W?2:0)|(Y<0?4:Y>=H?8:0)|(q<=0?16:0)
  }
  if(mask)continue
  let R=col[u],G=col[u+1],B=col[u+2]
  for(let k=0;k<idx.length;k+=3){
   let a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
   const ax=p[a],bx=p[b],cx=p[c],l=max(0,ceil(min(ax,bx,cx))),r=min(W-1,floor(max(ax,bx,cx)))
   if(l>r)continue
   const ay=p[a+1],by=p[b+1],cy=p[c+1],t=max(0,ceil(min(ay,by,cy))),bt=min(H-1,floor(max(ay,by,cy)))
   if(t>bt)continue
   const qa=p[a+2],qb=p[b+2],qc=p[c+2]
   if(qa<=0||qb<=0||qc<=0)continue
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
   if(abs(det)<1e-7)continue
   let ua=(by-cy)/det,va=(cx-bx)/det,ub=(cy-ay)/det,vb=(ax-cx)/det
   let A=xyz[base+idx[k]*4+3],D=xyz[base+idx[k+1]*4+3]-A,E=xyz[base+idx[k+2]*4+3]-A
   for(let y=t;y<=bt;y++){
    let U=ua*(l-cx)+va*(y-cy),V=ub*(l-cx)+vb*(y-cy),pos=y*W+l
    for(let x=l;x<=r;x++,pos++,U+=ua,V+=ub){
     let K=1-U-V;if(U<-.0001||V<-.0001||K<-.0001)continue
     let q=U*qa+V*qb+K*qc
     if(depth[pos]>q)continue
     depth[pos]=q
     let fog=q>.052632?0:min(.82,max(0,(1/q-19)/62)),L=(A+V*D+K*E)*(1-fog),off=pos*4
     pix[off]=R*L+fog*197;pix[off+1]=G*L+fog*213;pix[off+2]=B*L+fog*200;pix[off+3]=255
    }
   }
  }
 }
}
