import {fragments} from './fast.js'
import {skinKernel} from './kernels.js'
let geometry,kernel,packet={}
self.onmessage=({data})=>{
 if(data.geometry){
  try{kernel=skinKernel(data.module,data.geometry)}catch{kernel=null}
  if(!kernel)geometry=data.geometry
  const staging=kernel&&data.forward?data.geometry:undefined
  const transfer=staging?[...new Set(Object.values(staging).map(a=>a.buffer))]:[]
  self.postMessage({ready:true,accelerated:!!kernel,staging},transfer)
  return
 }
 const {w,h,proj,list,id,tw,th}=data
 if(!(tw>0&&th>0))throw Error("Missing surface dimensions")
 const {buffer,n}=kernel?kernel(list,w,h,proj,tw,th,data.buffer):fragments(geometry,list,w,h,proj,tw,th,packet,data.buffer)
 self.postMessage({id,n,buffer},[buffer.buffer])
}
