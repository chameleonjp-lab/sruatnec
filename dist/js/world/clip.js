// Compact only stage props that lie wholly outside the camera frustum.
// The original matrix and colour are kept at full precision. Skins, AI and
// collision bands are intentionally independent from this visual list.
const cache=new WeakMap()
function snapshot(mesh,shadow){
 const n=mesh.instanceMatrix.count
 let src=cache.get(mesh)
 if(!src){
  mesh.geometry.computeBoundingBox()
  const {min:a,max:b}=mesh.geometry.boundingBox
  src={matrix:new Float32Array(16*n),color:shadow?null:new Float32Array(3*n),bounds:new Float64Array(6*n),
   indices:new Uint16Array(n),x:Math.max(Math.abs(a.x),Math.abs(b.x)),y:Math.max(Math.abs(a.y),Math.abs(b.y)),z:Math.max(Math.abs(a.z),Math.abs(b.z))}
  cache.set(mesh,src)
 }
 src.total=mesh.count
 const {matrix:m,bounds:q,x,y,z}=src
 m.set(mesh.instanceMatrix.array.subarray(0,16*src.total))
 if(src.color)src.color.set(mesh.instanceColor.array.subarray(0,3*src.total))
 for(let j=0;j<src.total;j++){
  src.indices[j]=j
  for(let k=0;k<3;k++){
   const t=j*16+k
   q[j*6+k]=m[t+12]
   q[j*6+3+k]=Math.abs(m[t])*x+Math.abs(m[t+4])*y+Math.abs(m[t+8])*z+.002
  }
 }
 // A caster can be off screen with its shadow still in view. Bound the
 // projection over all sun positions (x .48–.72, z -.46–-.36), including
 // the full wind excursion and the initial slope before the first sky update.
 if(shadow)for(let j=0;j<src.total;j++){
  const i=j*6,h=Math.max(0,q[i+1]+q[i+4])
  // Elevated shapes never reach ground level. Their lowest corner
  // contributes the minimum offset at the shallowest sun angle.
  const low=Math.max(0,q[i+1]-q[i+4])
  q[i]+=.36*h+.24*low;q[i+1]=.021;q[i+2]-=.23*h+.18*low
  q[i+3]+=.36*h-.24*low+.05*Math.max(0,h-2);q[i+4]=.002;q[i+5]+=.23*h-.18*low
 }
 const origin=q[2]
 src.limit=0
 for(let j=0;j<src.total;j++){
  const i=j*6
  src.limit=Math.max(src.limit,Math.abs(q[i])+Math.abs(q[i+1])+Math.abs(q[i+2]-origin)+q[i+3]+q[i+4]+q[i+5])
 }
 src.version=mesh.instanceMatrix.version
 src.view=null
 return src
}
function unchanged(prev,ps){
 if(!prev)return false
 // The static course block spans < 150 m from its midpoint. For each cached
 // separating plane, bound how far the new plane can move at ANY corner.
 // Otherwise recompute against the current camera, with 1 m extra slack.
 for(let j=0;j<6;j++){
  const b=ps[j],a=prev.planes[j]
  const x=a.normal.x-b.normal.x,y=a.normal.y-b.normal.y,z=a.normal.z-b.normal.z
  if(Math.abs(a.constant-b.constant+z*prev.origin)+Math.sqrt(x*x+y*y+z*z)*prev.limit>=.99)return false
 }
 return true
}
export function filterProps(mesh,frustum,shadow=false,reach=Infinity){
 let src=cache.get(mesh)
 if(!src||src.version!==mesh.instanceMatrix.version)src=snapshot(mesh,shadow)
 if(!src.total||src.reach===reach&&unchanged(src.view,frustum.planes))return
 src.reach=reach
 const {matrix:m,color:c,bounds:q,indices}=src
 const ps=frustum.planes,origin=q[2],a=mesh.instanceMatrix.array,b=mesh.instanceColor?.array
 // Beyond 62 m the leafy shader discards every fragment. The others
 // still write stencil even at zero opacity. Plane 5 is the WebGL near
 // plane for the race camera. Keep 1 m for the cached camera.
 const limit=shadow&&mesh.material.defines.LEAFY===1?62:reach
 let n=0,first=src.total
 next:for(let j=0;j<src.total;j++){
  const off=j*6,x=q[off],y=q[off+1],z=q[off+2],u=q[off+3],v=q[off+4],w=q[off+5]
  for(let k=0;k<6;k++){
   const plane=ps[k],h=plane.normal
   const mid=x*h.x+y*h.y+z*h.z+plane.constant,ext=u*Math.abs(h.x)+v*Math.abs(h.y)+w*Math.abs(h.z)
   if(mid+ext< -1||(shadow&&k===5&&mid-ext>limit+1))continue next
  }
  if(indices[n]!==j){
   first=Math.min(n,first);indices[n]=j
   for(let i=0;i<16;i++)a[16*n+i]=m[16*j+i]
   if(c)for(let i=0;i<3;i++)b[3*n+i]=c[3*j+i]
  }
  n++
 }
 mesh.count=n;mesh.visible=n>0
 if(first<n){
  for(let attr of [mesh.instanceMatrix,mesh.instanceColor]){
   if(!attr)continue
   // A newly filled block may still have an upload pending from flush().
   // Include the prefix in that case, so that a moved camera cannot expose
   // stale instances on a later frame.
   if(!attr.updateRanges.length)attr.addUpdateRange(first*attr.itemSize,(n-first)*attr.itemSize)
   else{attr.clearUpdateRanges();attr.addUpdateRange(0,src.total*attr.itemSize)}
   attr.needsUpdate=true
  }
 }
 src.version=mesh.instanceMatrix.version
 if(!src.saved)src.saved=frustum.clone()
 else src.saved.copy(frustum)
 src.view=src.saved;src.view.origin=origin;src.view.limit=src.limit
}
