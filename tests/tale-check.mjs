// The opening story: every picture at every size, the words that go with it,
// and the controls against a scripted page.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.Path2D=Path2D
const {pictures,line,score,paint,vase,layout}=await import('../dist/js/story/pictures.js')
const random=Math.random;let draws=0;Math.random=()=>{draws++;return random()}
assert.equal(pictures.length,5);assert.equal(score.length,5)
const total=pictures.reduce((s,p)=>s+p.len,0);assert(total>14&&total<26,'length '+total)
for(const [i,p] of pictures.entries()){
 assert(p.said.every(([t,,text],k)=>t<p.len-1.4&&text.length<=15&&(!k||t-p.said[k-1][0]>1.4)),'time to read '+i)
 assert(score[i].every(([t,,gain,speed])=>t>=0&&t<p.len&&gain>0&&gain<=1&&speed>.3&&speed<3.5))
 assert(score[i].length<=14,'voices')
}
assert.equal(line(3,.1)[1],'');assert.equal(line(3,2)[1],'国民')
for(const [w,h,safe] of [[320,568,0],[390,844,47],[430,932,59],[844,390,0],[568,320,0],[768,1024,0],[1280,720,0],[1920,1080,0]]){
 const L=layout(w,h,safe);assert(L.x>=0&&L.x+L.pw<=w+.01&&L.y>=safe&&L.said<h-(L.flat?52:112),[w,h,L.said].join());assert(L.pw>150&&L.ph>150)
 const c=createCanvas(w,h),g=c.getContext('2d'),seen=[]
 for(let i=0;i<5;i++)for(const t of [0,pictures[i].len*.5,pictures[i].len]){
  g.setTransform(1,0,0,1,0,0);const depth=g.globalAlpha;paint(g,w,h,i,t,{safe,make:createCanvas,calm:t===0&&w===320})
  assert.equal(g.globalAlpha,depth);const m=g.getTransform();assert.deepEqual([m.a,m.b,m.c,m.d,m.e,m.f],[1,0,0,1,0,0],'unbalanced state in picture '+(i+1))
  const d=g.getImageData(0,0,w,h).data;let sum=0,dark=0,n=0;for(let y=Math.ceil(L.y);y<L.y+L.ph;y+=3)for(let x=Math.ceil(L.x);x<L.x+L.pw;x+=3){const o=(y*w+x)*4;sum=(sum*31+d[o]*7+d[o+1])%1e9;dark+=d[o]<70?1:0;n++}
  seen.push(sum);if(!(i===1&&t>4||i===2&&t===0))assert(dark/n>.08&&dark/n<.75,'ink '+(i+1)+' '+t+' '+dark/n)
 }
 assert.equal(new Set(seen).size,15,'pictures must differ')
 vase(g,w,h,1,.5,false,createCanvas);paint(g,w,h,1,.1,{from:0,slide:.4,make:createCanvas});paint(g,w,h,1,.1,{from:0,slide:.4,calm:true,make:createCanvas})
}
assert.equal(draws,0)
// ---- controls ----
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}}
let tick=null,now=0,keydown=null,frames=0
globalThis.requestAnimationFrame=f=>{tick=f;return ++frames};globalThis.cancelAnimationFrame=()=>{tick=null}
globalThis.addEventListener=(n,f)=>{keydown=f};globalThis.removeEventListener=()=>{keydown=null}
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});globalThis.devicePixelRatio=1;globalThis.getComputedStyle=()=>({paddingTop:'0px'})
const el=()=>{const names=new Set();return {names,style:{setProperty(){}},classList:{add:(...a)=>a.forEach(x=>names.add(x)),remove:(...a)=>a.forEach(x=>names.delete(x)),toggle:(a,b)=>b?names.add(a):names.delete(a)},setAttribute(){},focus(){document.activeElement=this},remove(){this.gone=true}}}
const canvas=createCanvas(1,1),bits={'#taleGo':Object.assign(el(),{tagName:'BUTTON'}),'#taleSkip':Object.assign(el(),{tagName:'BUTTON'}),'#taleLine':{firstElementChild:el(),lastElementChild:el()},canvas},dots=Array.from({length:5},el)
let root;globalThis.document={activeElement:null,createElement:n=>n==='canvas'?createCanvas(1,1):root=Object.assign(el(),{clientWidth:390,clientHeight:844,querySelector:s=>bits[s],querySelectorAll:()=>dots})}
const panel=el(),speaker=Object.assign(el(),{id:'sound'}),host={children:[panel,speaker],append(x){this.children.push(x)}}
const {createTale}=await import('../dist/js/story/tale.js')
const heard=[];let closed=0;const sound={prepare(k){heard.push('prepare '+k)},play(c){assert(c.wait>=0);heard.push(c.k)},hush(){heard.push('hush')}}
const run=s=>{for(let i=0;i<s*20;i++){if(!tick)return;now+=50;const f=tick;tick=null;f(now)}},stop={stopPropagation(){}},key=k=>keydown({key:k,preventDefault(){}})
const tale=createTale({host,sound,closed:()=>closed++})
assert(!tale.active&&!tale.seen)
tale.open(true);assert(tale.active&&!root.hidden&&panel.inert&&!speaker.inert);run(3);assert.equal(tale.scene,-1,'the cover waits for a tap');assert(!heard.includes('lyre'))
root.onclick();assert.equal(tale.scene,-1)
bits['#taleGo'].onclick(stop);bits['#taleGo'].onclick(stop);assert.equal(store['ruatnec.tale'],'1');run(1.3);assert.equal(tale.scene,0)
assert.equal(bits['#taleLine'].lastElementChild.textContent,'「ケンタウロスを見てみたい！」')
run(total+4);assert(!tale.active&&!panel.inert&&!panel.inert);assert.equal(closed,1);assert.equal(tick,null);assert.equal(keydown,null);assert(root.names.has('gone'))
await new Promise(r=>setTimeout(r,560));assert(root.hidden&&canvas.width===1)
// From the starting screen: no cover, taps and keys turn, Escape leaves.
for(let n=0;n<3;n++){tale.open();assert.equal(tale.scene,0);run(.2);root.onclick();assert.equal(tale.scene,1);key('ArrowRight');key(' ');assert.equal(tale.scene,3);run(1);n===1?bits['#taleSkip'].onclick(stop):key('Escape');assert(!tale.active)}
tale.open();for(let i=0;i<5;i++)root.onclick();assert(!tale.active);root.onclick();assert.equal(closed,5)
assert(createTale({host,sound}).seen);tale.open();tale.dispose();assert(root.gone&&tick===null)
console.log('PASS tale',{seconds:+total.toFixed(1)})
process.exit(0)
