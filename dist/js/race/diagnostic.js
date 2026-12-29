import {SECTION,LENGTH} from '../world/circuit.js'
import {steer} from './strategy.js'
// Same controls, fixed timestep and hit checks as a human player.
export function pilot(g){steer(g,g.me,.01)}
// The horse of the public always wins a race that runs by itself. Each of these
// starts leads to that end, whatever the speed of the screen; see show-check.
export const shows=[162,7,31,8,63,117,173,78]
export function trial(turn=0){
 let seed=shows[turn%shows.length]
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
 // Nothing of this is on the screen. The checks on a real phone read it.
 report(){
  if(!this.frames||this.ms<=0)return null
  let p=0,n=0
  while(n+this.bins[p]<this.frames*.95)n+=this.bins[p++]
  const r=this.renderer
  return {kind:r.soft?'soft'+(r.failed?' alone':r.pool?.every(w=>w.accelerated)?' wasm':''):'webgl2',average:+(1000*this.frames/this.ms).toFixed(1),shown:+(1000*Math.min(this.frames,this.presentations+1)/this.ms).toFixed(1),gaps:this.gaps,longest:Math.round(this.worst),p95:p,lost:this.loss,sectors:this.sectors.map(Number)}
 }
}
