import {pictures,line,score,beds,VOICE,paint,vase,layout} from './pictures.js'
import {silent} from '../audio/sound.js'
import {t as words} from '../words.js'
import {desk} from '../render/ease.js'
// The opening story on its own layer. It reads nothing from the race and leaves
// nothing behind. A tap turns the vase, the skip key is there at all times.
const KEY='ruatnec.tale',TURN=.6,FLIGHT=1.15
// These two follow on in the same place: light, then a glance to the side.
const joined=new Set([6,7,9])
const cues=score.map(list=>[...list].sort((a,b)=>a[0]-b[0]))
export function createTale({host=document.querySelector('#track'),sound=silent,closed=()=>{}}={}){
 let root,canvas,g,said,dots,go,skip,active=false,raf=0,before=0,scene=-1,t=0,slide=1,from=-1,flight=-1,clock=0,shown='',ratio=2,slow=0,seen=false,gone=0,played=0,waited=0
 try{seen=localStorage.getItem(KEY)==='1'}catch{}
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function remember(){seen=true;try{localStorage.setItem(KEY,'1')}catch{}}
 function build(){
  root=document.createElement('section');root.id='tale';root.hidden=true;root.tabIndex=-1
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('data-label','story');root.setAttribute('aria-label',words('story'))
  root.innerHTML='<canvas aria-hidden="true"></canvas><header class="taleName"><h1 data-t="name">'+words('name')+'</h1><p data-t="sub">'+words('sub')+'</p></header><p id="taleLine" aria-live="polite"><b></b><span></span></p><div id="taleKeys"><div id="taleDots" aria-hidden="true">'+'<i></i>'.repeat(pictures.length)+'<span data-t="next">'+words('next')+'</span></div><button id="taleGo" class="primary" data-key="Enter"><span data-t="begin">'+words('begin')+'</span></button><button id="taleSkip" class="sub" data-key="Esc"><span data-t="skip">'+words('skip')+'</span></button></div>'
  host.append(root)
  const get=s=>root.querySelector(s);canvas=get('canvas');g=canvas.getContext('2d',{alpha:false});said=get('#taleLine');dots=[...root.querySelectorAll('#taleDots i')];go=get('#taleGo');skip=get('#taleSkip')
  go.onclick=e=>{e.stopPropagation();begin()};skip.onclick=e=>{e.stopPropagation();close()}
  root.onclick=()=>{if(scene>=0)next()}
 }
 function keys(e){
  if(!active)return
  if(e.key==='Escape'){e.preventDefault();close()}
  else if(!e.repeat&&(e.key==='ArrowRight'||(e.key==='Enter'||e.key===' ')&&document.activeElement?.tagName!=='BUTTON')){e.preventDefault();scene>=0?next():begin()}
  else if(e.key==='Tab'&&scene>=0){e.preventDefault();skip.focus()}
 }
 function size(){
  const w=root.clientWidth||2,h=root.clientHeight||2,r=Math.min(devicePixelRatio||1,ratio,Math.sqrt((desk?5000000:2200000)/(w*h))),W=Math.round(w*r),H=Math.round(h*r)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  g.setTransform(W/w,0,0,H/h,0,0);return [w,h]
 }
 function say(i){
  const [,who,text]=line(i,t),key=i+who+text
  if(key===shown)return
  shown=key;said.firstElementChild.textContent=who&&words(who);said.lastElementChild.textContent=who?words('quote',words(text)):words(text)
 }
 function show(i){
  sound.hush();from=joined.has(i)?-1:scene;slide=from<0?1:0;scene=i;t=0
  dots.forEach((d,k)=>d.classList.toggle('on',k<=i));say(i)
  played=0;waited=0;sound.music('song',beds[i],beds[i]?1.5:.25)
 }
 function next(){if(scene+1<pictures.length)show(scene+1);else close()}
 function begin(){
  if(!active||flight>=0||scene>=0)return
  remember();flight=0;root.classList.add('playing');said.firstElementChild.textContent=said.lastElementChild.textContent='';shown=''
  // The strings are decoded while the picture comes closer.
  sound.prepare('tale')
  root.focus({preventScroll:true})
  if(calm){flight=-1;show(0)}
 }
 function frame(now){
  raf=requestAnimationFrame(frame)
  const spent=(now-before)/1000,dt=Math.min(.1,Math.max(0,spent));before=now;clock+=dt
  // A slow device gets fewer pixels, not fewer pictures.
  slow=spent>.034&&spent<.5?slow+1:Math.max(0,slow-.25);if(slow>24&&ratio>1){ratio=ratio>1.5?1.4:1;slow=0}
  const [w,h]=size(),safe=parseFloat(getComputedStyle(root).paddingTop)||0
  if(scene<0){
   if(flight>=0){flight+=dt/FLIGHT;if(flight>=1){flight=-1;show(0)}}
   if(scene<0){const z=Math.max(0,flight);vase(g,w,h,clock,z*z,calm,make);if(z>.45){g.globalAlpha=(z-.45)/.55;g.fillStyle='#140d0c';g.fillRect(0,0,w,h);g.globalAlpha=1}return}
  }
  if(slide<1)slide=Math.min(1,slide+dt/TURN)
  // Picture and narrator keep step: wait a moment for a voice still on its way.
  if(t+dt>=VOICE&&!sound.ready('tale'+(scene+1))&&waited<4&&t<VOICE+.2)waited+=dt
  else t+=slide<1?dt*.4:dt
  while(played<cues[scene].length&&t>=cues[scene][played][0]){const [,k,gain,speed]=cues[scene][played++];sound.play({k,gain,speed})}
  if(t>=pictures[scene].len){if(scene+1<pictures.length)show(scene+1);else{close();return}}
  say(scene)
  root.style.setProperty('--said',Math.round(layout(w,h,safe).said)+'px')
  paint(g,w,h,scene,t,{from,slide,safe,calm,make})
 }
 function open(cover=false){
  if(!root)build()
  if(active)return
  clearTimeout(gone);active=true;scene=from=-1;flight=-1;t=0;slide=1;clock=0;shown='';before=performance.now()
  root.hidden=false;root.classList.remove('gone','playing');said.firstElementChild.textContent=said.lastElementChild.textContent=''
  for(const el of host.children)if(el!==root&&el.id!=='sound'&&el.id!=='language')el.inert=true
  addEventListener('keydown',keys);sound.prepare('tale');sound.music('song',.5)
  root.focus({preventScroll:true})
  if(!cover){root.classList.add('playing');remember();show(0)}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
 }
 function close(){
  if(!active)return
  active=false;remember();sound.hush();cancelAnimationFrame(raf);removeEventListener('keydown',keys)
  for(const el of host.children)el.inert=false
  root.classList.add('gone')
  gone=setTimeout(()=>{root.hidden=true;canvas.width=canvas.height=1},calm?0:520)
  closed()
 }
 function dispose(){active=false;clearTimeout(gone);cancelAnimationFrame(raf);removeEventListener('keydown',keys);root?.remove();root=null}
 return {open,close,dispose,get active(){return active},get seen(){return seen},get scene(){return scene},get time(){return t}}
}
