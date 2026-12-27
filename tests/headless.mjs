// Run the actual GLB, rig and CPU rasterizer with no DOM or simulated browser.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export const {loadImage,createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
export const root=resolve(process.env.PROJECT||'.','dist')
const get=n=>import(pathToFileURL(root+'/'+n).href)
export const T=await get('vendor/three/three.module.min.js'),{actor,loadActor,inspection}=await get('js/actors/actor.js'),{SoftwareRenderer}=await get('js/render/software.js'),{actions}=await get('js/actors/motion.js'),{arena}=await get('js/world/arena.js')
globalThis.self=globalThis
globalThis.ProgressEvent=class{constructor(type,options){Object.assign(this,{type},options)}}
globalThis.createImageBitmap=async b=>loadImage(Buffer.from(await b.arrayBuffer()))
globalThis.document={createElement:()=>createCanvas(1,1)}
const native=globalThis.fetch
globalThis.fetch=async uri=>{
 let url=typeof uri==='string'?uri:uri.url
 if(url.startsWith('blob:'))return native(uri)
 const data=readFileSync(new URL(url))
 return new Response(data,{headers:{'content-length':String(data.length)}})
}
const Req=globalThis.Request
globalThis.Request=class extends Req{constructor(path,...a){super(new URL(path,'file:///test/'),...a)}}
await loadActor()
export function pipeline(w,h,race=false){
 let c=createCanvas(w,h);c.closest=()=>race
 let renderer=new SoftwareRenderer(c);renderer.setSize(w,h)
 return {c,renderer,scene:new T.Scene(),cam:new T.PerspectiveCamera(28,w/h,.02,106)}
}
