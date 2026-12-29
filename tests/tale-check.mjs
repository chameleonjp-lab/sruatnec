// The opening story: every picture at every size, the words that go with it,
// and the controls against a scripted page.
import {t as words} from '../dist/js/words.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.Path2D=Path2D
const {watch}=await import('../dist/js/story/puppet.js')
const {pictures,line,score,beds,VOICE,paint,vase,layout}=await import('../dist/js/story/pictures.js')
const random=Math.random;let draws=0;Math.random=()=>{draws++;return random()}
assert.equal(pictures.length,11);assert.equal(score.length,11);assert.equal(beds.length,11)
// Length of the narrator's sentence, from the frames of the MP3 file.
const seconds=f=>{const b=readFileSync(f);let i=0,t=0;if(b.toString('latin1',0,3)==='ID3')i=10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]);while(i+4<b.length&&b[i]===255&&(b[i+1]&224)===224){const v1=(b[i+1]>>3&3)===3,rate=[[44100,48000,32000],[22050,24000,16000]][v1?0:1][b[i+2]>>2&3],kb=(v1?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[b[i+2]>>4],n=v1?1152:576;t+=n/rate;i+=Math.floor(n/8*kb*1000/rate)+(b[i+2]>>1&1)}return t}
const total=pictures.reduce((s,p)=>s+p.len,0);assert(total>85&&total<130,'length '+total)
for(const [i,p] of pictures.entries()){
 assert(p.said.every(([t,,text],k)=>t<p.len-1.4&&words(text).length<=24&&(!k||t-p.said[k-1][0]>1.35)),'time to read '+i)
 assert(score[i].every(([t,,gain,speed])=>t>=0&&t<p.len&&gain>0&&gain<=1&&speed>.3&&speed<3.5))
 assert(score[i].length<=14,'voices')
 const told=score[i].find(c=>c[1]==='tale'+(i+1)),long=seconds('dist/assets/sounds/tale'+(i+1)+'.mp3');assert(told&&told[0]===VOICE&&told[3]===1);assert(long>5&&VOICE+long<p.len+.6,'the narrator is cut off '+(i+1)+' '+long)
}
assert.equal(line(6,.1)[1],'');assert.equal(line(6,7)[1],'king')
for(const [w,h,safe] of [[320,568,0],[390,844,47],[430,932,59],[844,390,0],[568,320,0],[768,1024,0],[1280,720,0],[1920,1080,0]]){
 const L=layout(w,h,safe);assert(L.x>=0&&L.x+L.pw<=w+.01&&L.y>=safe&&L.said<h-(L.flat?52:112),[w,h,L.said].join());assert(L.pw>150&&L.ph>150)
 const c=createCanvas(w,h),g=c.getContext('2d'),seen=[]
 for(let i=0;i<11;i++)for(const t of [0,pictures[i].len*.5,pictures[i].len]){
  g.setTransform(1,0,0,1,0,0);const depth=g.globalAlpha;paint(g,w,h,i,t,{safe,make:createCanvas,calm:t===0&&w===320})
  assert.equal(g.globalAlpha,depth);const m=g.getTransform();assert.deepEqual([m.a,m.b,m.c,m.d,m.e,m.f],[1,0,0,1,0,0],'unbalanced state in picture '+(i+1))
  const d=g.getImageData(0,0,w,h).data;let sum=0,dark=0,n=0;for(let y=Math.ceil(L.y);y<L.y+L.ph;y+=3)for(let x=Math.ceil(L.x);x<L.x+L.pw;x+=3){const o=(y*w+x)*4;sum=(sum*31+d[o]*7+d[o+1])%1e9;dark+=d[o]<70?1:0;n++}
  seen.push(sum);if(!(i===5&&t>6||i===6&&t===0))assert(dark/n>.05&&dark/n<.75,'ink '+(i+1)+' '+t+' '+dark/n)
 }
 assert.equal(new Set(seen).size,33,'pictures must differ')
 vase(g,w,h,1,.5,false,createCanvas);paint(g,w,h,1,.1,{from:0,slide:.4,make:createCanvas});paint(g,w,h,1,.1,{from:0,slide:.4,calm:true,make:createCanvas})
}
// Everybody moves, all the time, and shows a face. A phone between the bars of
// its browser, a small one, one on its side and a desk; with and without the
// wish for less motion.
const ends={man:['head','handL','handR','footL','footR'],centaur:['head','handL','handR','foreLowL','foreL'],horse:['face','tail','foreLowL'],slow:['face','footL','footR']}
const reach=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],u=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-u*x,p[1]-a[1]-u*y)}
for(const [w,h,calm] of [[393,645,false],[393,645,true],[320,568,false],[844,390,false]]){
 const c=createCanvas(w,h),g=c.getContext('2d'),L=layout(w,h,0);let seen
 watch.each=(g,name,at,o)=>{const m=g.getTransform(),u=Math.hypot(m.a,m.b)*o.s,to=(k,x,y)=>{const q=at[k],X=o.x+(q.x+x*Math.cos(q.a)-y*Math.sin(q.a))*o.s*o.face/1000,Y=-o.y+(q.y+x*Math.sin(q.a)+y*Math.cos(q.a))*o.s/1000;return [m.a*X+m.c*Y+m.e,m.b*X+m.d*Y+m.f]}
  const f={name,u,ends:ends[name].map(k=>to(k,0,/head|face/.test(k)?-150:/hand/.test(k)?200:0))};if(at.head){f.face=to('head',75,-95);f.hid=reach(f.face,to('armL',0,0),to('handL',0,0))<.115*u||reach(f.face,to('handL',0,0),to('handL',0,215))<.1*u}seen.push(f)}
 const inside=p=>p[0]>L.x+4&&p[0]<L.x+L.pw-4&&p[1]>L.y&&p[1]<L.y+L.ph
 for(let i=0;i<11;i++){const film=[],still={},hidden={}
  for(let t=0;t<pictures[i].len;t+=.125){seen=[];paint(g,w,h,i,t,{make:createCanvas,calm});film.push(seen);const k=film.length-1
   seen.forEach((f,n)=>{const id=n+f.name;hidden[id]=f.hid?(hidden[id]||0)+1:0;assert(hidden[id]<=4,'an arm stays before the face in picture '+(i+1)+' at '+t)
    if(k<8||!f.ends.some(inside))return
    let far=0;for(let b=1;b<=8;b++){const old=film[k-b];if(old.length!==seen.length||old[n].name!==f.name){far=9;break}f.ends.forEach((p,j)=>{far=Math.max(far,Math.hypot(p[0]-old[n].ends[j][0],p[1]-old[n].ends[j][1])/f.u)})}
    still[id]=far<.05?(still[id]||0)+1:0;assert(still[id]<=8,'nothing moves on '+id+' in picture '+(i+1)+' at '+t+(calm?' for those who asked for less motion':''))})}
 }
}
watch.each=null
assert.equal(draws,0)
// ---- controls ----
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}}
let tick=null,now=0,keydown=null,frames=0
globalThis.requestAnimationFrame=f=>{tick=f;return ++frames};globalThis.cancelAnimationFrame=()=>{tick=null}
globalThis.addEventListener=(n,f)=>{keydown=f};globalThis.removeEventListener=()=>{keydown=null}
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});globalThis.devicePixelRatio=1;globalThis.getComputedStyle=()=>({paddingTop:'0px'})
const el=()=>{const names=new Set();return {names,style:{setProperty(){}},classList:{add:(...a)=>a.forEach(x=>names.add(x)),remove:(...a)=>a.forEach(x=>names.delete(x)),toggle:(a,b)=>b?names.add(a):names.delete(a)},setAttribute(){},focus(){document.activeElement=this},remove(){this.gone=true}}}
const canvas=createCanvas(1,1),bits={'#taleGo':Object.assign(el(),{tagName:'BUTTON'}),'#taleSkip':Object.assign(el(),{tagName:'BUTTON'}),'#taleLine':{firstElementChild:el(),lastElementChild:el()},canvas},dots=Array.from({length:11},el)
let root;globalThis.document={activeElement:null,createElement:n=>n==='canvas'?createCanvas(1,1):root=Object.assign(el(),{clientWidth:390,clientHeight:844,querySelector:s=>bits[s],querySelectorAll:()=>dots})}
const panel=el(),speaker=Object.assign(el(),{id:'sound'}),host={children:[panel,speaker],append(x){this.children.push(x)}}
const {createTale}=await import('../dist/js/story/tale.js')
const heard=[];let closed=0;const sound={prepare(k){heard.push('prepare '+k)},play(c){heard.push(c.k)},hush(){heard.push('hush')},music(k,v){heard.push('music '+k+' '+v)},forget(k){heard.push('forget '+k)},ready:k=>!late.has(k)},late=new Set()
const run=s=>{for(let i=0;i<s*20;i++){if(!tick)return;now+=50;const f=tick;tick=null;f(now)}},stop={stopPropagation(){}},key=k=>keydown({key:k,preventDefault(){}})
const tale=createTale({host,sound,closed:()=>closed++})
assert(!tale.active&&!tale.seen)
tale.open(true);assert(tale.active&&!root.hidden&&panel.inert&&!speaker.inert);run(3);assert.equal(tale.scene,-1,'the cover waits for a tap');assert(!heard.includes('tale1'))
root.onclick();assert.equal(tale.scene,-1)
bits['#taleGo'].onclick(stop);bits['#taleGo'].onclick(stop);assert.equal(store['ruatnec.tale'],'1');run(1.3);assert.equal(tale.scene,0)
assert.equal(bits['#taleLine'].lastElementChild.textContent,'見せ物が大好きな王様がいました。')
run(total+8);for(let i=1;i<12;i++)assert.equal(heard.filter(k=>k==='tale'+i).length,1,'told once '+i);assert(!tale.active&&!panel.inert&&!panel.inert);assert.equal(closed,1);assert.equal(tick,null);assert.equal(keydown,null);assert(root.names.has('gone'))
await new Promise(r=>setTimeout(r,560));assert(root.hidden&&canvas.width===1)
// From the starting screen: no cover, taps and keys turn, Escape leaves.
for(let n=0;n<3;n++){tale.open();assert.equal(tale.scene,0);run(.2);root.onclick();assert.equal(tale.scene,1);key('ArrowRight');key(' ');assert.equal(tale.scene,3);run(1);n===1?bits['#taleSkip'].onclick(stop):key('Escape');assert(!tale.active)}
tale.open();for(let i=0;i<11;i++)root.onclick();assert(!tale.active);root.onclick();assert.equal(closed,5)
// A voice that is late holds the picture for a moment, not for good.
late.add('tale1');heard.length=0;tale.open();run(3);assert(!heard.includes('tale1'));assert.equal(tale.scene,0);late.clear();run(.2);assert(heard.includes('tale1'));tale.close()
late.add('tale1');heard.length=0;tale.open();run(12);assert(heard.includes('tale1'));key('Escape')
assert(createTale({host,sound}).seen);tale.open();tale.dispose();assert(root.gone&&tick===null)
console.log('PASS tale',{seconds:+total.toFixed(1)})
process.exit(0)
