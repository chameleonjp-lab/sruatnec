import {compilePixels,sceneryKernel} from './kernels.js'
import {runner,background,compose,dye,sharedGeometry} from './fast.js'
// CPU triangle rasterizer for browsers with GPU acceleration turned off.
// It uses the same indexed geometry, joint transforms, camera and texture coordinates.
import * as T from '../../vendor/three/three.module.min.js'
const {min,max,sqrt,round,abs}=Math
const maps=new WeakMap(),geos=new WeakMap()
function pixels(tex,mesh){
 let d=maps.get(tex);if(d)return d
 const c=document.createElement('canvas'),im=tex.image,w=im.width,h=im.height
 let used=h
 // UVs of the generated maps occupy just the upper rows. Copy those
 // rows exactly, without rescaling the coordinates or filtering the image.
 if(mesh&&!tex.flipY){
  const uv=mesh.geometry.attributes.uv.array
  let v=0
  for(let i=1;i<uv.length;i+=2)v=max(v,uv[i])
  used=min(h,Math.ceil(v*h)+2)
 }
 c.width=w;c.height=used
 let g=c.getContext('2d',{willReadFrequently:true});if(tex.flipY){g.translate(0,h);g.scale(1,-1)}
 g.drawImage(im,0,0);d={a:g.getImageData(0,0,w,used).data,w,h}
 maps.set(tex,d);c.width=c.height=1
 // This path is only used for a 2D canvas. The CPU map owns the samples.
 if(mesh&&typeof im.close==='function')im.close()
 return d
}
function geom(g){
 let d=geos.get(g);if(d)return d
 let a=g.attributes,n=a.position.count,idx=g.index?.array??Uint32Array.from({length:n},(_,i)=>i)
 let ids=Uint32Array.from({length:n},(_,i)=>i)
 if(!a.normal)g.computeVertexNormals()
 d={p:a.position.array,n:a.normal.array,uv:a.uv?.array,b:a.skinIndex?.array,w:a.skinWeight?.array,r:a._region?.array,idx,ids,tmp:new Float32Array(n*7)}
 geos.set(g,d);return d
}
const rgb=new T.Color()
function col(c){rgb.copy(c).convertLinearToSRGB();return [255*rgb.r,255*rgb.g,255*rgb.b]}
export class SoftwareRenderer{
 constructor(canvas){
  this.module=null;this.serial=0
  this.ready=compilePixels().then(m=>{
   if(!m||this.disposed)return
   this.module=m
   try{this.scenery=sceneryKernel(m)}catch{}
  })
  this.soft=true;this.canvas=canvas;this.g=canvas.getContext('2d',{willReadFrequently:true});this.shadowMap={};this.ratio=1;this.proj=new T.Matrix4();this.im=new T.Matrix4();this.world=new T.Matrix4();this.color=new T.Color()
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){this.width=w;this.height=h;this.resize(!!this.canvas.closest('#track'))}
 resize(field){
  if(!field&&this.pool)this.stopPool()
  let scale=min(this.ratio,sqrt((field?300000:820000)/(this.width*this.height)),field?1.2:1.6)
  let w=max(1,round(this.width*scale)),h=max(1,round(this.height*scale))
  if(w===this.w&&h===this.h)return
  this.cancel()
  this.w=this.canvas.width=w;this.h=this.canvas.height=h
  this.imd=this.g.createImageData(this.w,this.h);this.z=new Float32Array(this.w*this.h)
 }
 setClearColor(){}
 prepareMap(m){pixels(m.material.map,m)}
 warm(m){if(!this.pool&&!this.disposed)this.startPool(m)}

 cancel(){
  this.serial=(this.serial||0)+1
  this.pending=0
  clearTimeout(this.watch)
 }
 stopPool(){
  this.cancel()
  for(const x of this.pool||[]){
   x.worker.onmessage=x.worker.onerror=null
   x.worker.terminate();x.spare=x.tones=null
  }
  this.pool=null;this.source=null
 }
 dispose(){
  this.disposed=true;this.stopPool()
  this.packet=this.idle=this.onPresent=this.scratch=this.module=this.scenery=this.z=this.imd=null
  this.canvas.width=this.canvas.height=1
 }
 startPool(mesh){
  if(this.disposed||this.failed||typeof Worker==='undefined'||!navigator.hardwareConcurrency||navigator.hardwareConcurrency<3)return
  const slots=min(3,navigator.hardwareConcurrency-1)
  this.pool=[]
  const geometry=sharedGeometry(mesh.geometry)
  const texture=pixels(mesh.material.map,mesh)
  this.source=mesh.geometry
  const current=this.pool
  const fail=()=>{if(this.pool!==current)return;this.failed=true;this.stopPool();this.idle?.()}
  // Prepare one worker at a time. Once its skin has been copied to Wasm
  // memory, transfer the staging arrays on to the next worker. Never transfer
  // the editor's own geometry, or the buffers still used by a JS fallback.
  const spawn=(staging,transfer=[])=>{
   if(this.pool!==current||current.length>=slots)return
   try{
    const worker=new Worker(new URL('./runner-worker.js',import.meta.url),{type:'module'})
    const state={worker,ready:false,spare:null}
    this.pool.push(state)
    worker.onerror=fail
    worker.onmessage=({data})=>{
     if(current!==this.pool)return
     if(data.ready){
      state.ready=true;state.accelerated=data.accelerated
      if(current.length<slots)spawn(data.staging||geometry,data.staging?[...new Set(Object.values(data.staging).map(a=>a.buffer))]:[])
      return
     }
     if(data.id!==this.serial)return
     state.spare=data.buffer
     compose(this,texture.a,state.tones,data.buffer,data.n)
     if(--this.pending===0){clearTimeout(this.watch);this.present()}
    }
    try{worker.postMessage({geometry:staging,module:this.module,forward:current.length<slots},transfer)}
    catch{worker.postMessage({geometry},[])}
   }catch{fail()}
  }
  spawn(geometry)
 }
 launch(actors){
  if(!this.race||actors.length<2||actors[0].geometry!==actors[1].geometry)return false
  if(!this.pool)this.startPool(actors[0])
  if(!this.pool||!this.pool.every(s=>s.ready)||actors.some(o=>o.geometry!==this.source))return false
  const count=this.pending=min(this.pool.length,actors.length),id=++this.serial
  this.watch=setTimeout(()=>{this.failed=true;this.stopPool();this.idle?.()},3500)
  for(let i=0;i<count;i++){
   const state=this.pool[i],list=[];state.tones=[]
   for(let k=i;k<actors.length;k+=count){
    const m=actors[k];m.skeleton.update()
    list.push(m.skeleton.boneMatrices);state.tones.push(dye(m.material.userData.tone))
   }
   const buffer=state.spare,tex=pixels(actors[0].material.map,actors[0])
   state.worker.postMessage({w:this.w,h:this.h,proj:this.proj.elements,list,id,buffer,tw:tex.w,th:tex.h},buffer?[buffer.buffer]:[])
   state.spare=null
  }
  return true
 }
 present(){
  this.g.putImageData(this.imd,0,0)
  this.onPresent?.();this.idle?.()
 }
 render(scene,camera){
  if(this.pending||this.disposed)return
  camera.updateMatrixWorld();scene.updateMatrixWorld(true);this.proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  this.race=!!scene.fog;this.cam=camera.position;this.back=camera.matrixWorld.elements[10]<0
  let actors=[],over=[],shade=[],stage=[]
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.material.wireframe)return
   if(o.isSkinnedMesh){actors.push(o);return}
   if(o.material.depthTest===false){over.push(o);return}
   if(o.material.transparent&&o.material.map){shade.push(o);return}
   stage.push(o)
  })
  const parallel=this.launch(actors)
  let first=0
  if(this.scenery&&this.race&&this.w*this.h<=302000&&stage[0]?.isInstancedMesh){
   try{
    this.scenery.begin(this)
    while(stage[first]?.isInstancedMesh)background(this,stage[first++],this.scenery)
    this.scenery.finish(this)
   }catch{this.scenery=null;first=0}
  }
  if(!first){this.imd.data.fill(0);this.z.fill(0)}
  for(;first<stage.length;first++)this.draw(stage[first])
  for(let o of shade)this.draw(o)
  if(!parallel){
   for(let o of actors)this.draw(o)
   for(let o of over)this.draw(o)
   this.present()
  }
 }
 draw(o){
  if(o.isSkinnedMesh&&(this.race||!o.material.userData.tone.kind.value))return runner(this,o,pixels(o.material.map,o))
  if(this.race&&o.isInstancedMesh)return background(this,o)
  let mt=o.material,lit=!mt.isMeshBasicMaterial,tex=mt.map?pixels(mt.map,o.isSkinnedMesh?o:null):null
  let c=col(mt.color),style=mt.userData.tone,tint=style?.shift.value,sash=style?.sash.value,hue=style?.hue.value||0,kind=style?.kind.value||0
  let {p,n,uv,b,w,r,idx,ids,tmp}=geom(o.geometry)
  let sk=o.isSkinnedMesh
  if(sk)o.skeleton.update()
  let bone=sk?o.skeleton.boneMatrices:null
  let m=this.proj.elements,W=this.w,H=this.h,pix=this.imd.data,depth=this.z
  let count=o.isInstancedMesh?o.count:1
  let transparent=mt.transparent&&tex&&!sk,flat=mt.depthTest===false
  for(let obj=0;obj<count;obj++){
   let l=o.matrixWorld.elements
   if(o.isInstancedMesh){o.getMatrixAt(obj,this.im);l=this.world.multiplyMatrices(o.matrixWorld,this.im).elements;if(o.instanceColor){o.getColorAt(obj,this.color);c=col(this.color)}}
   if(this.race&&!sk&&o.isInstancedMesh&&(this.back?(l[14]<this.cam.z-2||l[14]>this.cam.z+55):(l[14]>this.cam.z+3||l[14]<this.cam.z-70)))continue
   let rx=1/(l[0]*l[0]+l[1]*l[1]+l[2]*l[2]||1),ry=1/(l[4]*l[4]+l[5]*l[5]+l[6]*l[6]||1),rz=1/(l[8]*l[8]+l[9]*l[9]+l[10]*l[10]||1)
   for(let ii=0;ii<ids.length;ii++){
    let i=ids[ii],j=i*3,t=i*7,X=p[j],Y=p[j+1],Z=p[j+2],A=n[j],B=n[j+1],C=n[j+2],x=0,y=0,z=0,a=0,bb=0,cc=0
    if(sk){
     for(let k=i*4;k<i*4+4;k++){
      let f=w[k];if(!f)break
      let u=b[k]*16
      x+=f*(bone[u]*X+bone[u+4]*Y+bone[u+8]*Z+bone[u+12]);y+=f*(bone[u+1]*X+bone[u+5]*Y+bone[u+9]*Z+bone[u+13]);z+=f*(bone[u+2]*X+bone[u+6]*Y+bone[u+10]*Z+bone[u+14])
      a+=f*(bone[u]*A+bone[u+4]*B+bone[u+8]*C);bb+=f*(bone[u+1]*A+bone[u+5]*B+bone[u+9]*C);cc+=f*(bone[u+2]*A+bone[u+6]*B+bone[u+10]*C)
     }
    }else{
     x=l[0]*X+l[4]*Y+l[8]*Z+l[12];y=l[1]*X+l[5]*Y+l[9]*Z+l[13];z=l[2]*X+l[6]*Y+l[10]*Z+l[14]
     a=l[0]*A*rx+l[4]*B*ry+l[8]*C*rz;bb=l[1]*A*rx+l[5]*B*ry+l[9]*C*rz;cc=l[2]*A*rx+l[6]*B*ry+l[10]*C*rz
    }
    let q=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
    tmp[t]=(.5+.5*q*(m[0]*x+m[4]*y+m[8]*z+m[12]))*W
    tmp[t+1]=(.5-.5*q*(m[1]*x+m[5]*y+m[9]*z+m[13]))*H
    tmp[t+2]=q
    let length=sqrt(a*a+bb*bb+cc*cc)||1
    tmp[t+3]=lit?.764+.38*max(0,(-.48*a+.72*bb+.52*cc)/length)+.22*max(0,(.38*a+.53*bb-.8*cc)/length):1
    if(tex){tmp[t+4]=uv[2*i]*(tex.w-1)*q;tmp[t+5]=uv[2*i+1]*(tex.h-1)*q}
    tmp[t+6]=sk?r[i]:0
   }
   for(let k=0;k<idx.length;k+=3){
    let a=idx[k]*7,b0=idx[k+1]*7,d=idx[k+2]*7
    let ax=tmp[a],ay=tmp[a+1],bx=tmp[b0],by=tmp[b0+1],dx=tmp[d],dy=tmp[d+1],qa=tmp[a+2],qb=tmp[b0+2],qd=tmp[d+2]
    if(min(qa,qb,qd)<=0)continue
    let x0=max(0,Math.ceil(min(ax,bx,dx))),x1=min(W-1,Math.floor(max(ax,bx,dx)))
    if(x0>x1)continue
    let y0=max(0,Math.ceil(min(ay,by,dy))),y1=min(H-1,Math.floor(max(ay,by,dy)))
    if(y0>y1)continue
    let det=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);if(abs(det)<1e-7)continue
    let ua=(by-dy)/det,va=(dx-bx)/det,ub=(dy-ay)/det,vb=(ax-dx)/det
    let section=tmp[a+6],ed=kind===1?.29*max(abs(ua),abs(ub),abs(va),abs(vb)):0
    for(let yy=y0;yy<=y1;yy++){
     let U=ua*(x0-dx)+va*(yy-dy),V=ub*(x0-dx)+vb*(yy-dy),I=yy*W+x0
     for(let xx=x0;xx<=x1;xx++,U+=ua,V+=ub,I++){
      let K=1-U-V;if(U<-.0001||V<-.0001||K<-.0001)continue
      let q=U*qa+V*qb+K*qd
      if(!flat&&depth[I]>q)continue
      let L=tmp[a+3]*U+tmp[b0+3]*V+tmp[d+3]*K
      let R=c[0],G=c[1],B=c[2],off=I*4
      if(tex){
       let u=round((tmp[a+4]*U+tmp[b0+4]*V+tmp[d+4]*K)/q),v=round((tmp[a+5]*U+tmp[b0+5]*V+tmp[d+5]*K)/q)
       let h=4*(u+v*tex.w)
       if(transparent){
        let alpha=tex.a[h+3]*mt.opacity/255,inv=1-alpha
        pix[off]*=inv;pix[off+1]*=inv;pix[off+2]*=inv;pix[off+3]=pix[off+3]*inv+255*alpha;continue
       }
       R=tex.a[h];G=tex.a[h+1];B=tex.a[h+2]
       if(kind===1){let edge=min(U,V,K)<ed;R=edge?49:196;G=edge?87:221;B=edge?88:216}
       else if(kind===2){R=53;G=73;B=76}
       else if(sk&&hue){
        let lum=R*.31+G*.55+B*.14
        if(section===1&&lum<199){
         let lift=hue>.9?min(1,lum/100)*(hue>.95?67:30):0
         R=(R*(1-hue)+lum*hue)*sqrt(tint.x)+lift;G=(G*(1-hue)+lum*hue)*sqrt(tint.y)+lift;B=(B*(1-hue)+lum*hue)*sqrt(tint.z)+lift
        }else if(section===2&&hue>.9){R=G=B=lum*1.3+47}
        else if(section===7&&R>G*1.7){R=210*sqrt(sash.x);G=210*sqrt(sash.y);B=210*sqrt(sash.z)}
       }
      }
      let fog=this.race?min(.82,max(0,(1/q-19)/62)):0
      pix[off]=R*L*(1-fog)+fog*197;pix[off+1]=G*L*(1-fog)+fog*213;pix[off+2]=B*L*(1-fog)+fog*200;pix[off+3]=255
      if(!flat)depth[I]=q
     }
    }
   }
  }
 }
}
