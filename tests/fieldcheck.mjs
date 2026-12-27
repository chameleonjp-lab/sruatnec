import assert from 'node:assert/strict'
import {T,actor} from './headless.mjs'
import {strikePose} from '../dist/js/race/meet.js'
import {duration} from '../dist/js/race/forehead.js'
const a=actor(0,true),heel=new T.Vector3(),m=a.mesh,b=a.b,geo=m.geometry,{position:p,_region:r}=geo.attributes
let feet=[]
for(let i=0;i<p.count;i++)if(r.getX(i)===3&&p.getY(i)<.078)feet.push(i)
let worstY=0,diff=0,idx
for(let id of ['headbutt','jump','trip','hit','finish','shove','accel','idle']){
 let low=1,maxGap=0,maxDps=0,at=''
 for(let sign of [1,-1]){
  for(let shift of [0,.17,.4,.66]){
   let last=null
   for(let i=0;i<=70;i++){
    let t=i/70,phase=(shift+t*1.7)%1,d={x:0,z:0,turn:0},s=sign>0
    if(id==='headbutt')d=strikePose({x:0,d:0,attack:{t:t*duration,dir:sign,nx:sign,nz:0,turn:Math.PI*.5-1.36,step:.40}})
    a.group.position.set(d.x,0,-d.z);a.group.rotation.y=Math.PI+d.turn
    a.drive(id,t,phase,s,d.turn,d.x,d.z)
    a.group.updateMatrixWorld(true);m.skeleton.update()
    if(id==='headbutt'&&t>.31&&t<.52){
     const h=b.Head.localToWorld(new T.Vector3(0,.086,.139));diff=Math.max(diff,Math.hypot(h.x-d.hx,h.z+d.hz))
    }
    const M=m.skeleton.boneMatrices,v=m.geometry.attributes,w=v.skinWeight.array,j=v.skinIndex.array,P=p.array
    let floor=3
    for(let k of feet){
     let x=P[3*k],y=P[3*k+1],z=P[3*k+2],h=0
     for(let n=4*k;n<k*4+4&&w[n];n++){
      let q=j[n]*16
      h+=w[n]*(M[q+1]*x+M[q+5]*y+M[q+9]*z+M[q+13])
     }
     floor=Math.min(floor,h)
    }
    const cur=m.skeleton.bones.map(b=>b.quaternion.clone())
    if(last)for(let j=0;j<cur.length;j++){
     const speed=cur[j].angleTo(last[j])*57.296
     if(speed>maxDps){at=m.skeleton.bones[j].name+' '+t.toFixed(2);maxDps=speed}
    }
    last=cur
    if(!Number.isFinite(floor))throw Error(id)
    low=Math.min(low,floor)
    if((phase<.173||phase>=.50&&phase<.673)&&!['jump','idle'].includes(id))maxGap=Math.max(maxGap,floor)
   }
  }
 }
 console.log(id,'mm',Math.round(low*1000),Math.round(maxGap*1000),'max angular step',maxDps.toFixed(1),at)
 worstY=Math.min(worstY,low)
 assert(low>-.002&&maxDps<60,id+' ground or discontinuity failure')
}
console.log('worst horizontal head drift',diff)

assert(diff<.002)
