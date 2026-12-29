import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
// A computer gets finer pictures, a phone keeps exactly what it had.
let fine=true
globalThis.matchMedia=q=>({matches:/hover:hover/.test(q)&&fine})
const {desk,deskEase,makeEase,sharpness}=await import('../dist/js/render/ease.js')
assert.equal(desk,true)
const old=(w,h,d)=>Math.min(d,1.45,Math.sqrt(1800000/(w*h)))
for(const [w,h,d] of [[390,844,3],[844,390,3],[1280,720,1],[1920,1080,1],[2560,1440,2],[3840,2160,1]]){
 assert.equal(sharpness(w,h,d,false),old(w,h,d),'phone '+w)
 const r=sharpness(w,h,d,true);assert(r>=old(w,h,d)&&r<=2&&w*h*r*r<=4200001,'computer '+[w,h,d,r])
}
// A computer that is late ends with fewer pixels, one that keeps up does not.
const run=gap=>{const e=makeEase(deskEase);let t=0;for(let i=0;i<3000;i++)e.tick(t+=gap(e.scale),true);return e.scale}
assert.equal(run(()=>16.7),1);assert.equal(run(s=>8+40*s*s),deskEase.steps.at(-1));assert.equal(run(()=>33),1,'fewer pixels do not help here')
// The course: one switch in the shader, and nothing of it for a phone.
const {worked,worn}=await import('../dist/js/world/surface.js')
const text=m=>{const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};m.onBeforeCompile(s);return s.fragmentShader}
const m=worked(false),code=text(m);assert('FINE' in m.defines)
assert.equal((code.match(/#ifdef FINE/g)||[]).length,(code.match(/#endif/g)||[]).length)
const count=s=>s.index.count/3;assert(count(worn().crown)>count(worn().bush));assert(count(worn().crown)<=1280)
const phone=readFileSync(new URL('../dist/js/world/surface.js',import.meta.url),'utf8');assert(/if\(desk\)m\.defines=/.test(phone))
// The arrows walk along the band, Enter starts, other keys keep their Enter.
const coats=Array.from({length:6},(_,i)=>({dataset:{coat:String(i)},tagName:'BUTTON',on:i===0,getAttribute(){return String(this.on)},click(){coats.forEach(c=>c.on=c===this)},focus(){document.activeElement=this}}))
let started=0;const begin={disabled:false,tagName:'BUTTON',click(){started++}},body={tagName:'BODY'}
globalThis.document={activeElement:body,querySelectorAll:()=>coats,querySelector:s=>s==='#begin'?begin:null}
globalThis.localStorage={getItem:()=>null,setItem(){}}
const {menuKey}=await import('../dist/js/menu.js'),at=()=>coats.findIndex(c=>c.on)
assert(menuKey({code:'ArrowRight'}));assert.equal(at(),1);menuKey({code:'ArrowLeft'});menuKey({code:'ArrowLeft'});assert.equal(at(),5);menuKey({code:'ArrowRight'});assert.equal(at(),0)
assert(menuKey({code:'Enter'}));assert.equal(started,1);assert(!menuKey({code:'Enter',repeat:true}));document.activeElement={tagName:'BUTTON',dataset:{}};assert(!menuKey({code:'Enter'}))
document.activeElement=coats[2];assert(menuKey({code:'Enter'}));assert.equal(started,2);begin.disabled=true;assert(!menuKey({code:'Enter'}));assert(!menuKey({code:'KeyX'}))
console.log('PASS computer: pixels, shader and keys')
