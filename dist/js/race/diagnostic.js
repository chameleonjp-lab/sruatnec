import {SECTION,LENGTH} from '../world/circuit.js'
import {steer} from './strategy.js'
// Same controls, fixed timestep and hit checks as a human player.
export function pilot(g){steer(g,g.me,.01)}
export function trial(){
 let seed=143
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export class Meter{
 constructor(renderer){this.renderer=renderer;this.reset()}
 reset(){
  this.refreshes=0;this.presentations=0;this.lastRead=0;this.frames=0;this.ms=0;this.last=0;this.gaps=0;this.worst=0;this.loss=0
  this.bins=new Uint32Array(5001);this.lap=0;this.sectors=[];this.mark=0;this.base=0
 }
 start(){this.last=performance.now()}
 stop(){this.last=0}
 refresh(){
  if(!this.last)return
  this.refreshes++
  if(this.lastRead<this.frames){this.presentations++;this.lastRead=this.frames}
 }
 sample(t=performance.now()){
  if(this.last){
   const ms=t-this.last
   this.frames++;this.ms+=ms;this.worst=Math.max(this.worst,ms)
   this.bins[Math.min(5000,Math.round(ms))]++
   if(ms>50)this.gaps++
  }
  this.last=t
 }
 segment(d){
  if(d>=(this.sectors.length+1)*SECTION&&this.sectors.length<LENGTH/SECTION){
   let v=this.ms-this.mark
   this.sectors.push(v>0?((this.frames-this.base)*1000/v).toFixed(1):'–')
   this.mark=this.ms;this.base=this.frames
  }
 }
 text(){
  if(!this.frames||this.ms<=0)return ''
  let p=0,n=0
  while(n+this.bins[p]<this.frames*.95)n+=this.bins[p++]
  const r=this.renderer,kind=r.soft?'補助描画'+(r.failed?'・単独':r.pool?.every(w=>w.accelerated)?'・並列Wasm':r.pool?'・並列':''):'WebGL 2'
  const display=(1000*Math.min(this.frames,this.presentations+1)/this.ms).toFixed(1)
  const extra=r.soft?'<br>ブラウザの更新に合った描画 '+display+' 回 / 秒':''
  return '<small class="fps">'+kind+'　描画平均 '+(1000*this.frames/this.ms).toFixed(1)+' コマ / 秒'+extra+'<br>50ミリ秒超 '+this.gaps+' 回　最長 '+Math.round(this.worst)+' ミリ秒<br>95％が '+p+' ミリ秒以内　描画の切断 '+this.loss+' 回'+(this.sectors.length?'<br>'+SECTION+' m ごと　'+this.sectors.join(' ／ '):'')+'</small>'
 }
}
