import * as T from '../../vendor/three/three.module.min.js'
const {PI,cos,sin,max}=Math,TAU=2*PI
// A small indexed builder bakes soft directional light and occlusion on
// decorative stonework, avoiding hundreds of materials and shadow casters.
export function atelier(){
 const pos=[],col=[],ix=[],c=new T.Color(),n=new T.Vector3()
 function v(x,y,z,color,k=1){
  if(color.isColor)c.copy(color);else c.setHex(color)
  pos.push(x,y,z);col.push(c.r*k,c.g*k,c.b*k)
  return pos.length/3-1
 }
 const tri=(a,b,c)=>ix.push(a,b,c)
 const quad=(a,b,c,d)=>ix.push(a,b,d,b,c,d)
 function grid(w,h,f){
  const start=pos.length/3
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   v(...f(i/w,j/h,i,j))
   if(i&&j){let m=start+(w+1)*j+i;quad(m-w-2,m-w-1,m,m-1)}
  }
 }
 function box(x,y,z,w,h,d,color,k=1,rot=0){
  const C=cos(rot),S=sin(rot)
  function panel(a,b,c,e,m){
   const pt=([u,vv,t])=>v(x+C*w*u+S*d*t,y+h*vv,z-S*w*u+C*d*t,color,k*m)
   quad(pt(a),pt(b),pt(c),pt(e))
  }
  const l=-.5,r=.5
  const a=[l,l,l],b=[r,l,l],e=[r,r,l],f=[l,r,l],g=[l,l,r],i=[r,l,r],o=[r,r,r],p=[l,r,r]
  panel(a,b,e,f,.74);panel(i,g,p,o,.63);panel(g,a,f,p,.47);panel(b,i,o,e,.97);panel(f,e,o,p,1.06);panel(g,i,b,a,.35)
 }
 function lathe(x,z,profile,segs=28,ridges=0){
  grid(segs,profile.length-1,(u,f,i,j)=>{
   const a=TAU*u,[y,r,color,k=1]=profile[j],flute=ridges?(.965+.035*cos(a*ridges)):1
   const l=a-(ridges?.39*sin(a*ridges):0)
   return [x+sin(a)*r*flute,y,z+cos(a)*r*flute,color,k*(.53+.48*max(0,sin(l)*.88-cos(l)*.47)+.115*max(0,-sin(l)))]
  })
 }
 function add(geom,x,y,z,w,h,d,color,k=1,rx=0,ry=0,rz=0){
  const start=pos.length/3,q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  const p=geom.attributes.position,a=geom.attributes.normal
  for(let i=0;i<p.count;i++){
   n.set(a.getX(i)/w,a.getY(i)/h,a.getZ(i)/d).normalize().applyQuaternion(q)
   const light=.43+.19*max(0,n.y)+.6*max(0,.57*n.x+.66*n.y-.497*n.z)
   n.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyQuaternion(q)
   v(x+n.x,y+n.y,z+n.z,color,light*k)
  }
  if(geom.index)for(let i of geom.index.array)ix.push(i+start)
  else for(let i=0;i<p.count;i++)ix.push(i+start)
 }
 function build(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(ix)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  m.name=name;m.frustumCulled=false
  return m
 }
 return {v,tri,quad,grid,box,lathe,add,build}
}

