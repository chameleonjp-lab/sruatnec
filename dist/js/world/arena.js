import {filterProps} from './clip.js'
import * as T from '../../vendor/three/three.module.min.js'
import {LENGTH,SECTION,course,SPACING,xAt,CUE} from './circuit.js'
import {obstacle,flags} from './obstacles.js'
import {tiers,CLOSE} from './stands.js'
const {min,max,floor,ceil,PI}=Math
const color9=flags[9],ivory=0xf4e2bb,gold=0xddaa4e,teal=0x176057,stone=0xc7b897
// Three sets of fixed-size buffers. A moving part never forces a rebuild of
// either the static obstacles or the ground. No allocation scales with length.
function batch(scene,shapes,mat,sizes){
 const pen=new T.Object3D(),c=new T.Color(),meshes={}
 for(const [k,n] of Object.entries(sizes)){
  const m=new T.InstancedMesh(shapes[k],mat,n)
  m.setColorAt(0,c);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.visible=false;m.count=0;m.matrixAutoUpdate=false
  scene.add(m);meshes[k]=m
 }
 const entries=Object.values(meshes)
 const draw=key=>(color,x,y,d,w,h,depth,rz=0,rx=0,ry=0)=>{
  const m=meshes[key]
  if(m.count>=m.instanceMatrix.count)throw Error('Arena buffer '+key)
  pen.position.set(x,y,-d);pen.rotation.set(rx,ry,rz,'YXZ');pen.scale.set(w,h,depth);pen.updateMatrix()
  m.setMatrixAt(m.count,pen.matrix);m.setColorAt(m.count++,c.setHex(color))
 }
 return {box:draw('box'),col:draw('col'),bush:draw('bush'),ring:draw('ring'),
  reset(){for(let m of entries)m.count=0},
  trim(view){for(const m of entries)if(m.userData.sourceCount)filterProps(m,view)},
  flush(){
   for(let m of entries){
    m.userData.sourceCount=m.count;m.visible=m.count>0
    if(!m.count)continue
    for(let a of [m.instanceMatrix,m.instanceColor]){
     a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
    }
   }
  }}
}
const ground=[0xbb8056,0xb6834c,0x9c754e,0xcc9d69,0xbb8e6b,0xb48054,0xb16d4f,0xaa714d,0xc49972,0xb47950]
function trail({box,col,bush},lo,hi,soft){
 for(let d=lo;d<hi;d+=2){
  const zone=max(0,min(9,floor(d/SECTION))),color=flags[zone]
  let seed=(83957+d*39461)>>>0
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  box(ground[zone],0,-.083,d,8,.16,2)
  for(let l=0;l<5;l++)box(0xe6bd87,xAt(l)+SPACING/2,.002,d,.028,.005,1.12)
  const water=zone===3||zone===5,cliff=zone===6
  for(let s of [-1,1]){
   box(water?0x47969a:cliff?0x996346:0x82934b,s*12,-.12,d,16,.22,2)
   box(ivory,s*3.77,.009,d,.06,.008,2.005)
   box(0xa7865e,s*4.05,.48,d,.12,.96,.115)
   for(let y of [.32,.81])box(ivory,s*4.05,y,d,.105,.115,2.05)
   box(gold,s*4.05,.974,d,.156,.075,.16)
   box(0x78573f,s*4.06,.012,d,.28,.01,2.02)
   if(water){
    for(let i=0;i<4;i++)box(i%2?0x96cfbe:0x52afaa,s*(4.3+rand()*7),-.006,d+rand()*2,rand()*2,.01,.07)
    if(zone===5&&d%12===0){
     col(0x925c3f,7*s,3,d,.17,6,.17)
     box(ivory,7*s,3.84,d,3,2.95,.075,.13)
     box(color,7*s,3.75,d-.09,1.03,1.03,.10,.785)
     box(0x72422c,7*s,.42,d,3.4,.79,1.2)
    }
   }else if(cliff&&d%4===0){
    bush(rand()>.48?0xb67551:0x8b5140,s*9,1.1,d,5+rand()*2,5+rand()*6,5.4)
    bush(0xcf9364,s*6,.41,d,2.5,1.3,4.1)
   }else if(zone===9){
    // Tiers of the home stadium instead of trees. The public sits in stands.js.
    if(d%8===0&&d<CLOSE-4){
     box(stone,s*4.72,.58,d+3,.16,1.16,8);box(ivory,s*4.72,1.18,d+3,.24,.09,8)
     for(const n of [1,5])box(flags[(d/8+n)%10],s*4.63,.62,d+n,.04,.72,2.3)
     tiers.forEach(({x,y},r)=>{box(r%2?0xd2c19b:0xdfcfa9,s*x,y/2,d+3,.86,y,8);box(0xa38c69,s*(x-.42),y-.03,d+3,.05,.07,8)})
     box(stone,s*9.5,3.1,d+3,.4,6.2,8);box(ivory,s*9.4,6.26,d+3,.8,.18,8)
     col(ivory,s*9.2,7.25,d+3,.34,1.9,.34);box(flags[(d/8)%10],s*9.2,7.4,d+3.9,.06,1.5,1.4);box(gold,s*9.15,7.4,d+3.9,.05,.42,.42,0,.785)
    }
   }else if(d%4===0){
    const h=3+rand()*4,x=s*(6.1+rand()*3),round=zone===2
    col(0x664934,x,.8,d,.33,1.62,.33)
    bush(round?0x668344:rand()>.5?0x31583d:0x214d3b,x,h*.54+1,d,round?3.75:1.63,round?h*.68:h,round?3.6:1.64)
    bush(0x51673b,5.4*s,.46,d,1.47,1.5,2.7)
    if(!soft){
     bush(0x697840,5.3*s,.25,d+1.7,1.8,1.3,2.3)
     bush(0x385a3a,x+s*4,2,d+2,4,6,3.5)
    }
   }
   if(d%10===0&&d!==LENGTH&&zone<9){
    let x=s*4.55
    col(stone,x,1.64,d,.095,3.28,.095)
    box(color,x+s*.37,2.59,d,.73,1.31,.042)
    box(gold,x+s*.37,2,d,.735,.052,.05)
    box(gold,x+s*.37,2.65,d,.29,.29,.058,.785)
    bush(gold,x,3.3,d,.18,.22,.18)
   }
   const classical=zone===0||zone===3||zone===4||zone===8
   if((d+4)%14===0&&classical){
    let x=5.72*s
    box(stone,x,.4,d,1.3,.8,1.3)
    col(ivory,x,2.86,d,.88,4.32,.88)
    for(let y of [.92,4.95,5.27])box(y>5?ivory:stone,x,y,d,1.25,.24,1.25)
    box(gold,x,4.68,d,.94,.13,.94)
    if(zone===3||zone===4)box(stone,x,5.71,d,1.14,.7,14)
   }
   if(zone===1&&d%6===0)for(let i=0;i<3;i++)box(i===2?0xf4c765:0xd69b39,s*(5.9+i%2),.42+(i===2?.78:0),d,.96,.8,1.6)
   if(zone===7&&d%8===0){
    box(0x644639,s*5.6,1.44,d,.42,2.88,.37)
    for(let i=0;i<6;i++)box(i%2?gold:color,s*5.6,2.76,d-.2,2.46,.16,.12,i*PI/6)
    col(0x633f2c,s*5.6,2.76,d-.36,.67,.33,.67,0,PI/2)
   }
  }
  for(let j=0;j<(soft?6:21);j++)box(rand()>.5?0xbf9069:0xa3744d,(rand()-.5)*7.35,.004,d+rand()*2,.015+rand()*.066,.004,rand()*.23+.03)
  if(d%SECTION===0&&d>0&&d<LENGTH){
   for(let y of [-.12,.12])box(gold,0,.012,d+y,7.5,.012,.055)
   for(let s of [-1,1])box(color,4.16*s,1.05,d,.29,2.1,.29)
  }
 }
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
   box(stone,x,.45,LENGTH,.85,.9,.85);col(ivory,x,2.7,LENGTH,.63,4.82,.67)
   box(gold,x,5,LENGTH,.9,.27,.87)
  }
  box(teal,0,4.44,LENGTH,8.6,.93,.25);box(gold,0,4.97,LENGTH,9,.15,.35)
  for(let i=0;i<22;i++)for(let j=0;j<2;j++)box((i+j)%2?ivory:0x293c37,(i-10.5)*.362,4.24+j*.362,LENGTH-.13,.362,.362,.042)
 }
}
export function arena(scene,soft){
 scene.fog=new T.Fog(0xc7dacb,18,78)
 scene.add(new T.HemisphereLight(0xfff6e3,0xf4d1a8,1.96))
 const sun=new T.DirectionalLight(0xffedd0,2.14);sun.position.set(-4,8,3);scene.add(sun)
 const rim=new T.DirectionalLight(0xd7eee8,1.3);rim.position.set(1,3,-5);scene.add(rim)
 const shapes={box:new T.BoxGeometry(),col:new T.CylinderGeometry(.50,.50,1,12),bush:new T.IcosahedronGeometry(.60,0),ring:new T.TorusGeometry(.43,.068,6,18)}
 const mat=new T.MeshLambertMaterial()
 const field=batch(scene,shapes,mat,{box:4608,col:256,bush:384})
 const fixed=batch(scene,shapes,mat,{box:1152,col:460,bush:420,ring:132})
 const active=batch(scene,shapes,mat,{box:260,col:128,bush:110,ring:44})
 let lastIndex,wasReverse,lastLo,lastHi,lastMoving,lastRows,activeT
 function showAhead(distance,visible=true,reverse=false,rows=course,front=distance){
  const idx=floor(distance/16)
  if(idx!==lastIndex||reverse!==wasReverse){
   const lo=max(-16,(idx-(reverse?7:1))*16),hi=min(LENGTH+32,(idx+(reverse?2:7))*16)
   field.reset();trail(field,lo,hi,soft);field.flush();lastIndex=idx;wasReverse=reverse
  }
  let from=max(0,floor(distance/SECTION)*10-2),to,moving=-1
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
 if(!soft)showAhead.trim=view=>{field.trim(view);fixed.trim(view);active.trim(view)}
 return showAhead
}
