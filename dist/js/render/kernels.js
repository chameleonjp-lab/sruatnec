// Only imported by the fallback renderer when hardware rendering is unavailable.
// Each worker owns one reusable scratch area. No cross-origin isolation needed.
export async function compilePixels(){
 try{
  const res=await fetch(new URL('./pixels.wasm',import.meta.url).href)
  if(res.ok)return await WebAssembly.compile(await res.arrayBuffer())
 }catch{}
 return null
}
function arena(module){
 const api=new WebAssembly.Instance(module).exports
 let end=api.__heap_base.value
 function reserve(n){
  const p=end
  end=(end+n+15)&~15
  if(end>32*1024*1024)throw Error('Pixel scratch budget')
  const need=end-api.memory.buffer.byteLength
  if(need>0)api.memory.grow(Math.ceil(need/65536))
  return p
 }
 function bytes(){return new Uint8Array(api.memory.buffer)}
 function copy(view){
  const p=reserve(view.byteLength)
  bytes().set(new Uint8Array(view.buffer,view.byteOffset,view.byteLength),p)
  return p
 }
 return {api,reserve,copy}
}
export function skinKernel(module,g){
 if(!module||!(g.idx instanceof Uint16Array)||!(g.j instanceof Uint8Array)||!(g.part instanceof Float32Array))return null
 const {api,reserve,copy}=arena(module)
 const nv=g.weights.length,nr=g.rows.length,ni=g.idx.length
 const positions=copy(g.coordinates),normals=copy(g.normals),indices=copy(g.idx),uv=copy(g.uv),parts=copy(g.part)
 // The full weight/joint input has many repeated runs. Keep only the
 // distinct records referenced by the palette, without limiting influences.
 const weights=new Float32Array(nr*4),joints=new Uint8Array(nr*4),rows=new Uint32Array(nr)
 for(let i=0;i<nr;i++)for(let j=0;j<4;j++){
  weights[4*i+j]=g.w[g.rows[i]+j];joints[4*i+j]=g.j[g.rows[i]+j];rows[i]=4*i
 }
 const w=copy(weights),j=copy(joints),r=copy(rows),keys=copy(g.weights)
 const matrices=reserve(48*nr),vertices=reserve(32*nv),bp=reserve(256*64),mp=reserve(16*8)
 const maxPixels=302000,slot=reserve(maxPixels*4)
 let limit=16384
 const out=reserve((4*limit+1)*8)
 let bone=new Float32Array(api.memory.buffer,bp,256*16)
 let proj=new Float64Array(api.memory.buffer,mp,16)
 let values=new Float64Array(api.memory.buffer,out,4*limit+1)
 return function paint(list,W,H,m,tw,th,buffer){
  if(W*H>maxPixels)throw Error('Non-race dimensions')
  proj.set(m)
  let n=0
  for(let i=0;i<list.length;i++){
   bone.set(list[i])
   api.skin(vertices,positions,bp,w,j,r,keys,matrices,nr,nv,mp,W*.5,H*.5)
   n=api.triangles(vertices,indices,ni,normals,uv,parts,matrices,keys,W,H,tw,th,i,slot,out,n,limit)
   // Sparse outputs are usually under 16K fragments. Grow only on demand.
   // Replay the entire draw with the same poses after discarding partial depth.
   if(n<0){
    if(limit>=maxPixels)throw Error('Fragment count')
    const next=Math.min(maxPixels,2*limit)
    reserve((next-limit)*4*8);limit=next
    new Uint32Array(api.memory.buffer,slot,maxPixels).fill(0)
    bone=new Float32Array(api.memory.buffer,bp,256*16)
    proj=new Float64Array(api.memory.buffer,mp,16)
    values=new Float64Array(api.memory.buffer,out,4*limit+1)
    return paint(list,W,H,m,tw,th,buffer)
   }
  }
  api.resetSlots(slot,out,n)
  const needed=4*n+1
  if(!buffer||buffer.length<needed)buffer=new Float64Array(Math.max(4097,Math.ceil(needed*1.3)))
  buffer.set(values.subarray(0,needed))
  return {buffer,n}
 }
}
export function sceneryKernel(module){
 const {api,reserve,copy}=arena(module)
 const capacity=302000,plane=reserve(capacity*4),image=reserve(capacity*4),mp=reserve(16*8)
 const batches=new WeakMap()
 // Allocate once per reused mesh. Resources remain local to the race and
 // references to the calling scene, textures and canvas never leave the page.
 function begin(renderer){
  const mem=api.memory.buffer
  new Float32Array(mem,plane,renderer.w*renderer.h).fill(0)
  new Uint8Array(mem,image,renderer.w*renderer.h*4).fill(0)
  new Float64Array(mem,mp,16).set(renderer.proj.elements)
 }
 function draw(o,data,renderer){
  let b=batches.get(o)
  if(!b){
   if(!(data.idx instanceof Uint16Array))throw Error('Scenery indices')
   b={p:reserve(data.xyz.byteLength),c:reserve(data.col.byteLength),idx:copy(data.idx),scratch:reserve(data.v*12),version:-1}
   batches.set(o,b)
  }
  const mem=api.memory.buffer
  if(b.version!==data.version){
   new Float32Array(mem,b.p,data.xyz.length).set(data.xyz.subarray(0,data.v*4*o.count))
   new Float32Array(mem,b.c,data.col.length).set(data.col.subarray(0,o.count*4))
   b.version=data.version
  }
  api.scenery(b.p,b.c,b.idx,data.idx.length,data.v,o.count,mp,renderer.w,renderer.h,renderer.cam.z,renderer.back?1:0,plane,image,b.scratch)
 }
 function finish(renderer){
  const mem=api.memory.buffer
  renderer.z.set(new Float32Array(mem,plane,renderer.w*renderer.h))
  renderer.imd.data.set(new Uint8Array(mem,image,renderer.w*renderer.h*4))
 }
 return {begin,draw,finish}
}
