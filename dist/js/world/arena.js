import {filterProps} from './clip.js'
import * as T from '../../vendor/three/three.module.min.js'
import {LENGTH,SECTION,sections,course,SPACING,xAt,CUE} from './circuit.js'
import {obstacle,flags} from './obstacles.js'
import {tiers,CLOSE} from './stands.js'
import {dress,gateway,royalBox,hosts,brazier} from './scenery.js'
import {worked,worn,plain,matter,casts,shade,outline} from './surface.js'
const {min,max,floor,ceil,abs,PI}=Math
const color9=flags[9],ivory=0xf4e2bb,gold=0xddaa4e,teal=0x176057,stone=0xc7b897
// Three sets of fixed-size buffers. A moving part never forces a rebuild of
// either the static obstacles or the ground. No allocation scales with length.
export function batch(scene,mat,sizes){
 mat.userData.shadowSpan2??=0
 const pen=new T.Object3D(),c=new T.Color(),meshes={},dark={},air=mat.userData.air,shapes=air?worn():plain
 for(const [k,n] of Object.entries(sizes)){
  const m=new T.InstancedMesh(air?shapes[k].clone():shapes[k],mat,n)
  m.setColorAt(0,c);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.visible=false;m.count=0;m.matrixAutoUpdate=false
  scene.add(m);meshes[k]=m
 }
 // Shadows belong to the boxes: they come and go with this group of props.
 if(air)for(const k of ['box','col','bush','ring'])if(sizes[k]){
  const m=new T.InstancedMesh(outline[k],shade(air,k==='bush'),sizes[k])
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;m.count=0;m.matrixAutoUpdate=false;m.renderOrder=-2
  meshes.box.add(m);dark[k]=m
 }
 const entries=Object.values(meshes)
 let close=1e9
 // Colours depend on the shape, but never on a particular frame or instance.
 const draw=key=>{
  const palette=new Map()
  return (color,x,y,d,w,h,depth,rz=0,rx=0,ry=0)=>{
   // Large round things near the eye get the finer shape.
   const m=key==='bush'&&meshes.crown&&d<close&&max(w,h)>.7&&meshes.crown.count<meshes.crown.instanceMatrix.count?meshes.crown:meshes[key]
   if(m.count>=m.instanceMatrix.count)throw Error('Arena buffer '+key)
   if(Object.is(rx,0)&&Object.is(ry,0)&&Object.is(rz,0)&&w>0&&h>0&&depth>0)pen.matrix.makeScale(w,h,depth).setPosition(x,y,-d)
   else{
    pen.position.set(x,y,-d);pen.rotation.set(rx,ry,rz,'YXZ');pen.scale.set(w,h,depth);pen.updateMatrix()
   }
   let paint=palette.get(color)
   if(!paint){
    const kind=air?matter(key,color):0,tint=new T.Color().setHex(color)
    tint.r+=2*kind
    paint={kind,tint};palette.set(color,paint)
   }
   if(air){
    const kind=paint.kind,s=dark[key]
    if(s&&s.count<s.instanceMatrix.count&&casts(kind)&&y+h*.5>.2&&max(w,h,depth)>.09&&y<12&&abs(x)<11&&(y<3||min(w,h,depth)>.3)){
     s.setMatrixAt(s.count++,pen.matrix)
     mat.userData.shadowSpan2=max(mat.userData.shadowSpan2,w*w+h*h+depth*depth)
    }
   }
   m.setMatrixAt(m.count,pen.matrix);m.setColorAt(m.count++,paint.tint)
  }
 }
 const tools={}
 for(const k of ['box','col','bush','ring','cloth','tuft','flame'])if(meshes[k])tools[k]=draw(k)
 return {...tools,entries,dark,
  reset(until=1e9){close=until;for(const m of entries)m.count=0;for(const k in dark)dark[k].count=0},
  trim(view,staticShadows=false){
   for(const m of entries)if(m.userData.sourceCount)filterProps(m,view)
   // A solid shadow writes stencil even where it has faded out. Keep
   // enough room beyond the fade for any crossing triangle of ANY batch
   // to interpolate a nonzero opacity. Each outline fits a 1.2 unit box.
   // Projecting it along the sun stretches by at most 1.32, and the wind
   // adds at most 0.1 times its height above ground (centres below 12 m).
   const reach=air&&62+2+1.7*Math.sqrt(mat.userData.shadowSpan2)
   if(staticShadows)for(const k in dark){
    const m=dark[k]
    if(m.userData.sourceCount)filterProps(m,view,true,reach)
   }
  },
  flush(){
   for(const m of entries){
    m.userData.sourceCount=m.count;m.visible=m.count>0
    if(!m.count)continue
    for(let a of [m.instanceMatrix,m.instanceColor]){
     a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
    }
   }
   for(const k in dark){const m=dark[k];m.userData.sourceCount=m.count;m.visible=m.count>0;if(!m.count)continue;const a=m.instanceMatrix;a.clearUpdateRanges();a.addUpdateRange(0,m.count*16);a.needsUpdate=true}
  }}
}
const ground=[0xbb8056,0xb6834c,0x9c754e,0xcc9d69,0xbb8e6b,0xb48054,0xb16d4f,0xaa714d,0xc49972,0xb47950]
// What grows along the rails: how many tufts in two metres, how tall, their
// colours, how far out they reach, and a colour of flowers.
const growth=[[6,.42,[0x7f9c4a,0x6b8f45],4.4,0xd8433a],[9,.95,[0xd9b052,0xc79a3f],5.2,0],[6,.5,[0x5f8a42,0x4d7a3c],3.2,0],[3,1.0,[0x7fa05a,0x93ab5c],1.1,0xe9b9d0],[4,.38,[0x8fa05a,0xa3ab62],3.6,0xf0e2f4],[1,.7,[0x8fa56a,0x7f9860],.7,0],[3,.46,[0xb0a052,0xa08a48],2.4,0],[3,.4,[0x92914c,0x7f8245],3,0],[5,.5,[0x4c6484,0x5a7396],3.6,0x9fe3f0]]
function verge(P,d,s,zone){
 const [n,tall,tones,reach,flower]=growth[zone]
 let q=(d*92821+(s>0?77:0)+zone*911)>>>0;const rand=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296);rand()
 for(let i=0;i<n;i++){
  const u=rand(),x=s*(4.24+u*reach),z=d+rand()*2,h=tall*(.7+.6*rand()),y=zone===3||zone===5?-.06:-.02
  P.tuft(tones[i%2],x,y,z,h*(zone===1||zone===3?.75:1.15)+.12,h,1,0,0,(rand()-.5)*1.3)
  if(flower&&i%3===0)P.bush(flower,x+.1,y+h*.86,z,.13,.11,.13)
 }
}
function stretch(P,lo,hi,soft){
 const {box,col,bush}=P
 for(let d=lo;d<hi;d+=2){
  const zone=max(0,min(9,floor(d/SECTION))),color=flags[zone]
  let seed=(83957+d*39461)>>>0
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  box(ground[zone],0,-.083,d,8,.16,2)
  for(let l=0;l<5;l++)box(0xe6bd87,xAt(l)+SPACING/2,.002,d,.028,.005,1.12)
  const water=zone===3||zone===5,field=[0x7d9450,0xa9a04c,0x5c7a40,0,0x9aa36a,0,0x8d5a40,0x8e8450,0x5d6484,0x82934b][zone]
  for(let s of [-1,1]){
   box(water?(zone===5?0x2f86a0:0x47a0a4):field,s*12,-.12,d,16,.22,2)
   box(ivory,s*3.77,.009,d,.06,.008,2.005)
   box(0xa7865e,s*4.05,.48,d,.12,.96,.115)
   for(let y of [.32,.81])box(ivory,s*4.05,y,d,.105,.115,2.05)
   box(gold,s*4.05,.974,d,.156,.075,.16)
   box(0x78573f,s*4.06,.012,d,.28,.01,2.02)
   if(water)for(let i=0;i<4;i++)box(i%2?0x96cfbe:0x52afaa,s*(4.3+rand()*7),-.006,d+rand()*2,rand()*2,.01,.07)
   if(zone===9){
    // Tiers of the home stadium instead of trees. The public sits in stands.js.
    if(d%8===0&&d<CLOSE-4){
     box(stone,s*4.72,.58,d+3,.16,1.16,8);box(ivory,s*4.72,1.18,d+3,.24,.09,8)
     for(const n of [1,5])box(flags[(d/8+n)%10],s*4.63,.62,d+n,.04,.72,2.3)
     tiers.forEach(({x,y},r)=>{box(r%2?0xd2c19b:0xdfcfa9,s*x,y/2,d+3,.86,y,8);box(0xa38c69,s*(x-.42),y-.03,d+3,.05,.07,8)})
     box(stone,s*9.5,3.1,d+3,.4,6.2,8);box(ivory,s*9.4,6.26,d+3,.8,.18,8)
     col(ivory,s*9.2,7.25,d+3,.34,1.9,.34);box(flags[(d/8)%10],s*9.2,7.4,d+3.9,.06,1.5,1.4);box(gold,s*9.15,7.4,d+3.9,.05,.42,.42,0,.785)
     if(!soft)brazier(P,s*9.2,d+4,6.9)
    }
   }else dress(P,d,s,zone,rand,soft,ground[zone])
   if(!soft&&zone<9)verge(P,d,s,zone)
   if(d%10===0&&d!==LENGTH&&zone<9){
    // The cloth itself flies in life.js. Without a GPU it hangs here.
    const x=s*4.55
    col(stone,x,1.64,d,.095,3.28,.095);bush(gold,x,3.3,d,.18,.22,.18)
    if(soft){box(color,x+s*.37,2.59,d,.73,1.31,.042);box(gold,x+s*.37,2.65,d,.29,.29,.058,.785)}
    else P.cloth(color,x+s*.03,2.72,d,1.32,.86,1,0,0,s>0?-.35:PI+.35)
   }
  }
  for(let j=0;j<6;j++)box(rand()>.5?0xbf9069:0xa3744d,(rand()-.5)*7.35,.004,d+rand()*2,.015+rand()*.066,.004,rand()*.23+.03)
  if(d%SECTION===0&&d>0&&d<LENGTH){
   for(let y of [-.12,.12])box(gold,0,.012,d+y,7.5,.012,.055)
   gateway(P,d,zone)
  }
 }
}
function ends(P,lo,hi,reverse){
 const {box,col}=P
 if(lo<0&&hi>0)box(ivory,0,.012,.5,7.42,.014,.092)
 if(hi>CLOSE){
  // The track ends in front of the public.
  box(stone,0,.47,CLOSE-.62,20,.94,.18);box(ivory,0,.96,CLOSE-.62,20,.09,.26)
  tiers.forEach(({y},r)=>{box(r%2?0xd2c19b:0xdfcfa9,0,y/2,CLOSE+r*.85,20,y,.86);box(0xa38c69,0,y-.03,CLOSE+r*.85-.42,20,.07,.05)})
  box(stone,0,3.1,CLOSE+4.3,20,6.2,.4);box(ivory,0,6.26,CLOSE+4.2,20,.18,.8)
  for(let j=-2;j<=2;j++){box(j%2?color9:gold,j*3.6,7.2,CLOSE+4.1,1.7,1.7,.06);box(j%2?gold:color9,j*3.6,7.2,CLOSE+4.05,.5,.5,.05,.785)}
 }
 if(lo<=LENGTH&&hi>LENGTH){
  for(let x=-3.6;x<3.72;x+=.3)for(let j=0;j<3;j++)box((Math.round(x/.3)+j)%2?ivory:0x223632,x,.013,LENGTH+j*.3,.303,.018,.3)
  for(let s of [-1,1]){
   let x=4.25*s
   box(stone,x,.45,LENGTH,.85,.9,.85);col(ivory,x,3.2,LENGTH,.63,5.82,.67)
   box(gold,x,6,LENGTH,.9,.27,.87)
  }
  // Seen from behind the finish, the camera itself stands where the box is.
  if(!reverse)royalBox(P)
  // High enough to see the King below it from the last straight.
  box(teal,0,5.44,LENGTH,8.6,.93,.25);box(gold,0,5.97,LENGTH,9,.15,.35)
  for(let i=0;i<22;i++)for(let j=0;j<2;j++)box((i+j)%2?ivory:0x293c37,(i-10.5)*.362,5.24+j*.362,LENGTH-.13,.362,.362,.042)
 }
}
export function arena(scene,soft){
 scene.fog=new T.Fog(0xc7dacb,18,78)
 const sky=new T.HemisphereLight(0xfff6e3,0xf4d1a8,1.96);scene.add(sky)
 const sun=new T.DirectionalLight(0xffedd0,2.14);sun.position.set(-4,8,3);scene.add(sun)
 const rim=new T.DirectionalLight(0xd7eee8,1.3);rim.position.set(1,3,-5);scene.add(rim)
 const mat=worked(soft)
 const sizes={box:5400,col:760,bush:1500,...(soft?{}:{crown:700,cloth:60,tuft:1500})}
 const field=batch(scene,mat,sizes)
 const fixed=batch(scene,mat,{box:1280,col:460,bush:420,ring:132})
 // Wheels turn by themselves in life.js, except without a GPU.
 fixed.turning=!soft
 const active=batch(scene,mat,{box:300,col:128,bush:110,ring:44})
 // The ground comes after the runners and the obstacles, so what they hide is not worked out.
 if(!soft)for(const m of field.entries)m.renderOrder=2
 active.turning=!soft
 // King and Wizard as they are seen from the track, apart from their box.
 const court=new T.Group(),two=batch(court,mat,{box:28,col:16,bush:12});scene.add(court)
 let lastIndex,wasReverse,lastLo,lastHi,lastMoving,lastRows,activeT
 // Assemble the next 16 m window a few metres per frame. These buffers
 // stay off the scene. Do not replace the live view until the exact same
 // distance as before. Reverse views and jumps through the course still
 // build the requested stretch immediately.
 let spare,work,nextIndex,fromD,until,style
 function transfer(){
  for(let i=0;i<work.length;i++){
   const [src,dst]=work[i],n=dst.count=src.count
   if(n){
    dst.instanceMatrix.array.set(src.instanceMatrix.array.subarray(0,n*16))
    if(dst.instanceColor)dst.instanceColor.array.set(src.instanceColor.array.subarray(0,n*3))
   }
  }
 }
 if(!soft){
  // Use a separate extent so future cast shadows cannot alter this frame.
  style={userData:{air:mat.userData.air}}
  spare=batch(new T.Group(),style,sizes)
  const all=b=>b.entries.concat(Object.values(b.dark)),target=all(field)
  work=all(spare).map((m,i)=>[m,target[i]])
 }
 function prepare(idx){
  if(nextIndex!==idx){
   nextIndex=idx;fromD=(idx-1)*16;until=min(LENGTH+32,(idx+7)*16)
   spare.reset(idx*16+46)
  }
  if(fromD>=until)return
  const to=min(fromD+6,until)
  stretch(spare,fromD,to,false)
  fromD=to
 }
 function showAhead(distance,visible=true,reverse=false,rows=course,front=distance){
  const idx=floor(distance/16)
  if(idx!==lastIndex||reverse!==wasReverse){
   const lo=max(-16,(idx-(reverse?7:1))*16),hi=min(LENGTH+32,(idx+(reverse?2:7))*16)
   field.reset(idx*16+46)
   if(!reverse&&idx===nextIndex){
    if(fromD<hi)stretch(spare,fromD,hi,false)
    transfer()
    mat.userData.shadowSpan2=max(mat.userData.shadowSpan2,style.userData.shadowSpan2)
   }else stretch(field,lo,hi,soft)
   ends(field,lo,hi,reverse)
   field.flush();lastIndex=idx;wasReverse=reverse;nextIndex=undefined
  }else if(!soft&&!reverse&&visible&&idx>=0&&distance<LENGTH&&distance>idx*16)prepare(idx+1)
  const near=!reverse&&!showAhead.received&&(idx+7)*16>LENGTH
  if(near&&!two.filled){two.filled=true;hosts(two);two.flush()}
  if(court.visible!==near)court.visible=near
  let from=max(0,floor(distance/SECTION)*sections[0].rows.length-2),to,moving=-1
  while(from<rows.length&&distance>rows[from].end+.12)from++
  to=from
  if(visible)for(;to<rows.length&&rows[to].d<distance+67;to++){
   const row=rows[to],gap=row.d-front
   if(row.states.length>1&&gap>CUE&&gap<=CUE+10)moving=to
  }
  // Show the starting stop until the leading runner triggers the mechanism.
  const marker=front+CUE+10
  if(lastRows!==rows||from!==lastLo||to!==lastHi||moving!==lastMoving){
   fixed.reset()
   for(let i=from;i<to;i++)if(i!==moving){
    const o=rows[i],start=o.states.length===2&&o.d>marker
    obstacle(fixed,o,start?1-(o.state||0):(o.state||0))
   }
   fixed.flush()
   lastRows=rows;lastLo=from;lastHi=to;lastMoving=moving;activeT=-1
  }
  const t=moving<0?0:(marker-rows[moving].d)/10
  if(activeT!==t){
   active.reset();activeT=t
   if(moving>=0){
    const o=rows[moving],ease=t*t*(3-2*t)
    obstacle(active,o,o.state?ease:1-ease)
   }
   active.flush()
  }
 }
 if(!soft)showAhead.trim=view=>{field.trim(view,true);fixed.trim(view,true);active.trim(view)}
 const air=mat.userData.air
 if(air)showAhead.sky=now=>{
  const late=max(0,min(1,(now.zone-4.5)/4))
  air.haze.value.copy(now.haze);air.slope.value.set(.48+.24*late,-.36+.10*late);air.depth.value=(.30+.05*late)*(1-.75*now.night)
  sun.position.set(-4-2*late,8-1.4*late,3-.9*late)
 }
 showAhead.lights={sky,sun};showAhead.material=mat
 return showAhead
}
