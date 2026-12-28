import {makeRun,STEP} from './run.js'
import {paint,placeAt} from './picture.js'
import {silent} from '../audio/sound.js'
import {coats,icon} from '../ui.js'
// The small game on its own layer, like the story: it reads nothing from the
// race and leaves nothing behind but the best distance.
const KEY='ruatnec.mini',CARD=1.15
const words=d=>d<60?'もう終わりか！':d<200?'まだまだだな。':d<500?'なかなかやるな！':'見事だ！'
export function createMini({host=document.querySelector('#track'),sound=silent,closed=()=>{},random=Math.random}={}){
 let root,canvas,g,play,far,record,note,card,halt,active=false,state='off',raf=0,before=0,rest=0,ratio=2,slow=0,gone=0
 let run,coat=0,t=0,step=0,squash=0,air=0,stand=1,joy=0,shake=0,flash=0,pop=0,fell=null,dust=[],said=0,mark=0,place='',best=0,finger=null,shown='',late=[]
 try{const v=Number(localStorage.getItem(KEY));if(v>0&&v<1e7)best=Math.floor(v)}catch{}
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const metres=()=>Math.floor(run.d)
 function build(){
  root=document.createElement('section');root.id='mini';root.hidden=true;root.tabIndex=-1
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','ミニゲーム　跳べ！スロウタンケ')
  root.innerHTML='<canvas aria-hidden="true"></canvas><div id="miniPlay"></div><div id="miniTop"><b id="miniFar"></b><small id="miniBest"></small></div><button id="miniHalt"></button><div id="miniNote" role="status"></div><div id="miniCard"></div>'
  host.append(root)
  const get=s=>root.querySelector(s);canvas=get('canvas');g=canvas.getContext('2d',{alpha:false});play=get('#miniPlay');far=get('#miniFar');record=get('#miniBest');note=get('#miniNote');card=get('#miniCard');halt=get('#miniHalt')
  // The jump belongs to the moment the finger comes down, not to the click.
  play.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;finger=e.pointerId;down()})
  for(const type of ['pointerup','pointercancel'])root.addEventListener(type,e=>{if(e.pointerId===finger){finger=null;run?.release()}})
  root.addEventListener('contextmenu',e=>e.preventDefault())
  halt.onclick=()=>state==='run'?pause():close()
 }
 function down(){if(state==='ready')start();else if(state==='run')run.press()}
 function keys(e){
  if(!active)return
  const jump=e.key===' '||e.key==='ArrowUp'||e.key==='Enter',button=document.activeElement?.tagName==='BUTTON'
  if(e.key==='Escape'){e.preventDefault();if(state==='run')pause();else if(state==='pause')resume();else close()}
  else if(jump&&(e.repeat||!button||state==='run')){e.preventDefault();if(!e.repeat)down()}
 }
 function lift(e){if(e.key===' '||e.key==='ArrowUp'||e.key==='Enter')run?.release()}
 function say(text,seconds=1.6){note.textContent=text;said=seconds;note.classList.toggle('on',!!text)}
 function show(name){
  state=name;root.className=name;delete root.dataset.at;finger=null
  halt.innerHTML=icon(name==='run'?'pause':'close');halt.setAttribute('aria-label',name==='run'?'一時停止':'出走画面へ');halt.title=halt.getAttribute('aria-label')
 }
 function buttons(action,other){
  const a=card.querySelector('.primary'),b=card.querySelector('.sub');a.onclick=action;b.onclick=other;a.focus?.({preventScroll:true,focusVisible:false})
 }
 function board(){const now=run.d<.01?'':metres()+' m',top=best?'自己ベスト '+best+' m':'';if(now+top===shown)return;shown=now+top;far.textContent=now;record.textContent=top}
 function fresh(){
  run=makeRun(random);rest=0;t=0;step=0;squash=air=shake=flash=pop=0;stand=1;joy=.3;fell=null;dust=[];late=[];mark=0;place=placeAt(0)[0];say('',0);shown='-';board()
 }
 function ready(){
  fresh();show('ready');sound.music('song',.5)
  card.innerHTML='<h2>跳べ！<br>スロウタンケ</h2><p class="how"><b>押すとジャンプ</b>長く押すと、高く跳びます。<br>人参8本で、一度だけぶつかっても平気です。</p><p class="tap"><span>画面を押すと、走り出します</span></p>'
  root.focus({preventScroll:true})
 }
 function start(){
  show('run');card.textContent='';root.focus?.({preventScroll:true});joy=1
  sound.music('race',.42,.4);sound.pace(1);sound.play({k:'cheer',gain:.4});sound.play({k:'nicker',gain:.6});say('競技場')
 }
 function pause(){
  if(!active||state!=='run'||fell)return
  run.release();show('pause');sound.hush();sound.music('race',.1,.3)
  card.innerHTML='<div class="plate"><h2>一時停止</h2><p>'+metres()+' m</p><button class="primary">続ける</button><button class="sub">出走画面へ</button></div>';buttons(resume,close)
 }
 function resume(){if(state!=='pause')return;show('run');card.textContent='';root.focus?.({preventScroll:true});sound.music('race',.42,.3);stand=.75;say('')}
 function result(){
  const d=metres(),old=best,better=d>old
  if(better){best=d;try{localStorage.setItem(KEY,String(d))}catch{}}
  show('over');shown='-';board();say('')
  card.innerHTML='<div class="plate" role="status"><p class="king">王様「'+words(d)+'」</p><h2>'+d+'<small> m</small></h2><p>'+(better&&old?'自己ベスト更新！':better?'はじめての記録です':'自己ベスト '+best+' m')+'　／　人参 '+run.eaten+'本</p><button class="primary">もう一度</button><button class="sub">出走画面へ</button></div>'
  if(better&&old)sound.play({k:'cheer',gain:.6})
  buttons(()=>{fresh();start()},close)
 }
 const puff=(n,x=run.d,y=.05)=>{if(!calm)for(let i=0;i<n;i++)dust.push({x:x-.2-random()*.3,y:y+random()*.08,vx:-.4-random()*.8,vy:.3+random()*.5,r:.07+random()*.09,a:random()*6,t:0,life:.35+random()*.25,c:'dust'})}
 const drops=(n,x,y,c,v=3)=>{if(!calm)for(let i=0;i<n;i++)dust.push({x:x+(random()-.5)*.5,y,vx:(random()-.5)*v,vy:v*(.5+random()),fall:9,r:.03+random()*.04,a:0,t:0,life:.5+random()*.4,c})}
 function react([k,v]){
  if(k==='jump'){sound.play({k:'snort',gain:.75});sound.play({k:'swing',gain:.16,speed:1.25});puff(3)}
  else if(k==='land'){squash=1;sound.play({k:'land',gain:.5});puff(4)}
  else if(k==='carrot'||k==='wreath'){
   pop=1;sound.play({k:'crunch',gain:.75});drops(6,run.d+.2,run.y+1.1,'#ffb04a',2.4)
   if(k==='wreath'){flash=1;joy=1;say('月桂冠！ 一度だけ守ってくれる',2.4);sound.play({k:'nicker',gain:.8});for(let i=0;i<4;i++)sound.play({k:'lyre',gain:.7,speed:2**([0,4,7,12][i]/12),wait:.1*i})}
  }else if(k==='saved'){shake=1;flash=.8;sound.play({k:v.k==='gap'?'splash':'butt',gain:.7});sound.play({k:'neigh',gain:.7});drops(14,run.d+.3,Math.max(.1,run.y+.9),'#f6c75a',4);say('月桂冠が守ってくれた！')}
  else if(k==='over'){
   run.release();shake=1;fell={t:0,wet:v.k==='gap',from:run.y};joy=1;say('')
   sound.play({k:fell.wet?'splash':'butt',gain:.85});late=[[.18,'squeal',.8],[fell.wet?.75:.42,fell.wet?'snort':'fall',.8],[.6,'laugh',.55]];sound.music('song',.34,.8)
   if(fell.wet)drops(22,run.d,.1,'#f0dfbd',5);else drops(8,run.d+.4,Math.max(.3,run.y+.5),'#f0dfbd',3)
  }
 }
 function advance(dt){
  t+=dt
  if(said>0&&(said-=dt)<=0)note.classList.remove('on')
  const fade=(v,s)=>Math.max(0,v-dt*s);squash=fade(squash,6);shake=fade(shake,2.4);flash=fade(flash,1.8);pop=fade(pop,4);joy+=((state==='ready'?.45:.3)-joy)*Math.min(1,dt*.7)
  for(const p of dust){p.t+=dt;p.x+=p.vx*dt;p.vy-=(p.fall||0)*dt;p.y+=p.vy*dt}
  dust=dust.filter(p=>p.t<p.life)
  if(state==='run'&&!fell){
   // From standing to a run, and the same after a rest.
   stand=Math.max(0,stand-dt*1.6);rest+=dt*(1-stand*.9)
   while(rest>=STEP&&!run.over){rest-=STEP;run.step();if(run.events.length)for(const e of run.events.splice(0))react(e)}
   const foot=Math.floor(run.d/1.55);if(foot!==step){step=foot;if(!run.air&&!fell){sound.play({k:'step',gain:.55});if(foot%2)puff(1)}}
   const m=Math.floor(run.d/100);if(m>mark&&!fell){mark=m;joy=1;say(m*100+' m！',1.3);sound.play({k:'cheer',gain:.3})}
   const p=placeAt(run.d)[0];if(p!==place){place=p;if(!(said>.9))say(p);sound.pace(1+.02*Math.min(6,run.zone))}
  }
  air+=((run.air?1:0)-air)*Math.min(1,dt*18)
  if(fell){
   const was=fell.t;fell.t+=dt;for(const [at,k,gain] of late)if(was<at&&fell.t>=at)sound.play({k,gain})
   if(!fell.wet&&was<.34&&fell.t>=.34){shake=Math.max(shake,.5);puff(8,run.d-.4)}
   if(state==='run'&&fell.t>=CARD)result()
  }
 }
 function draw(){
  const w=root.clientWidth||2,h=root.clientHeight||2,r=Math.min(devicePixelRatio||1,ratio,Math.sqrt(2200000/(w*h))),W=Math.round(w*r),H=Math.round(h*r)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  g.setTransform(W/w,0,0,H/h,0,0)
  const safe=parseFloat(getComputedStyle(root).paddingTop)||0,on=run.over||state==='pause'?0:rest
  // What is left of a step is drawn ahead, so that the ground moves evenly.
  const L=paint(g,w,h,{coat,cam:run.d+run.speed*on,y:run.air?run.y+run.vy*on:run.y,vy:run.vy,air,t,stand,fell,squash,safe:run.safe,wreath:run.wreath,pips:run.pips,pop,things:run.things,carrots:run.carrots,dust,joy,shake,flash,speed:run.speed,calm},{safe,make})
  if(root.dataset.at!==[w,h,safe].join()){root.dataset.at=[w,h,safe].join();root.classList.toggle('flat',L.flat);for(const [k,v] of [['--band',L.y],['--tall',L.ph],['--row',L.row]])root.style.setProperty(k,Math.round(v)+'px')}
 }
 function frame(now){
  raf=requestAnimationFrame(frame)
  const spent=(now-before)/1000,dt=Math.min(.1,Math.max(0,spent));before=now
  // A slow device gets fewer pixels.
  slow=spent>.024&&spent<.5?slow+1:Math.max(0,slow-.25);if(slow>30&&ratio>1){ratio=ratio>1.5?1.4:1;slow=0}
  if(state!=='pause')advance(dt)
  board();draw()
 }
 function open(style=0){
  if(!root)build()
  if(active)return
  clearTimeout(gone);active=true;coat=coats[style]?style:0;before=performance.now();root.hidden=false
  for(const el of host.children)if(el!==root&&el.id!=='sound')el.inert=true
  addEventListener('keydown',keys);addEventListener('keyup',lift);sound.prepare('mini');delete root.dataset.at;ready()
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
 }
 function close(){
  if(!active)return
  // A run that is given up still counts for the record.
  if(run.over||state==='pause'){const d=metres();if(d>best){best=d;try{localStorage.setItem(KEY,String(d))}catch{}}}
  active=false;state='off';sound.hush();cancelAnimationFrame(raf);removeEventListener('keydown',keys);removeEventListener('keyup',lift)
  for(const el of host.children)el.inert=false
  root.className='gone';card.textContent=''
  gone=setTimeout(()=>{root.hidden=true;canvas.width=canvas.height=1},calm?0:320)
  closed()
 }
 function dispose(){active=false;clearTimeout(gone);cancelAnimationFrame(raf);removeEventListener('keydown',keys);removeEventListener('keyup',lift);root?.remove();root=null}
 return {open,close,pause,dispose,get active(){return active},get state(){return state},get best(){return best},get run(){return run}}
}
