import {desk} from '../render/ease.js'
import {makeRun,STEP,GOAL} from './run.js'
import {paint,placeAt} from './picture.js'
import {silent} from '../audio/sound.js'
import {icon} from '../ui.js'
import {t as word} from '../words.js'
// The small game on its own layer, like the story: it reads nothing from the
// race and leaves nothing behind but the best distance, and the most carrots
// brought to the goal. The easier course before this one had another key.
const KEY='ruatnec.mini2',CROP='ruatnec.mini2.carrots',CARD=1.15,FEAST=1.9
const words=d=>word('w'+(d<60?1:d<300?2:d<800?3:d<1500?4:d<GOAL?5:6))
export function createMini({host=document.querySelector('#track'),sound=silent,closed=()=>{},countStart=()=>{},random=Math.random}={}){
 let root,canvas,g,play,far,record,note,card,halt,active=false,state='off',raf=0,before=0,rest=0,ratio=2,slow=0,gone=0
 let run,t=0,step=0,squash=0,air=0,stand=1,joy=0,shake=0,pop=0,fell=null,dust=[],said=0,mark=0,place='',best=0,crop=0,home=0,finger=null,shown='',late=[]
 const stored=(key,most)=>{try{const v=Number(localStorage.getItem(key));return v>0?Math.min(most,Math.floor(v)):0}catch{return 0}},keep=(key,v)=>{try{localStorage.setItem(key,String(v))}catch{}}
 best=stored(KEY,GOAL);crop=stored(CROP,9999)
 // Less motion: the picture neither shakes nor slides. Whoever is in it moves.
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const metres=()=>Math.min(GOAL,Math.floor(run.d)),bestSaid=()=>best>=GOAL?word('crop',crop):best+' m'
 function build(){
  root=document.createElement('section');root.id='mini';root.hidden=true;root.tabIndex=-1
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('data-label','mini');root.setAttribute('aria-label',word('mini'))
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
  halt.innerHTML=icon(name==='run'?'pause':'close');halt.setAttribute('aria-label',word(name==='run'?'pause':'menu'));halt.title=halt.getAttribute('aria-label')
 }
 function buttons(action,other){
  const a=card.querySelector('.primary'),b=card.querySelector('.sub');a.onclick=action;b.onclick=other;a.focus?.({preventScroll:true,focusVisible:false})
 }
 function board(){const now=run.d<.01?'':metres()+' m',top=state==='run'||state==='pause'?run.done?word('goal'):word('toGoal',GOAL-metres()):best?word('bestIs',bestSaid()):'';if(now+top===shown)return;shown=now+top;far.textContent=now;record.textContent=top}
 function fresh(){
  run=makeRun(random);rest=0;t=0;step=0;squash=air=shake=pop=0;stand=1;joy=.3;fell=null;dust=[];late=[];mark=home=0;place=placeAt(0);say('',0);shown='-';board()
 }
 function ready(){
  fresh();show('ready');sound.music('song',.5)
  card.innerHTML='<h2>'+word('jumpName').replace('{n}',' <br>')+'</h2><p class="how"><b data-key="Space">'+word('press')+'</b>'+word('longer',GOAL)+'<br>'+word('once')+'</p><p class="tap"><span>'+word('tap')+'</span></p>'
  root.focus({preventScroll:true})
 }
 function start(){
  if(state!=='ready'&&state!=='over')return
  show('run');card.textContent='';root.focus?.({preventScroll:true});joy=1
  countStart()
  sound.music('race',.42,.4);sound.pace(1);sound.play({k:'cheer',gain:.4});sound.play({k:'nicker',gain:.6});say(word('soon',GOAL),2)
 }
 function pause(){
  if(!active||state!=='run'||fell||run.done)return
  run.release();show('pause');sound.hush();sound.music('race',.1,.3)
  card.innerHTML='<div class="plate"><h2>'+word('pause')+'</h2><button class="primary">'+word('resume')+'</button><button class="sub">'+word('menu')+'</button></div>';buttons(resume,close)
 }
 function resume(){if(state!=='pause')return;show('run');card.textContent='';root.focus?.({preventScroll:true});sound.music('race',.42,.3);stand=.75;say('')}
 function result(){
  const d=metres(),won=run.done,old=best,more=won&&run.eaten>crop,better=d>old||more
  if(d>old)keep(KEY,best=d);if(more)keep(CROP,crop=run.eaten)
  show('over');shown='-';board();say('')
  card.innerHTML='<div class="plate" role="status"><p class="king">'+word('say',word('king'),words(d))+'</p><h2>'+(won?word('goal'):d+'<small> m</small>')+'</h2><p><span>'+(better&&old?word('newBest'):better?word(won?'firstGoal':'firstRecord'):word('bestIs',bestSaid()))+'</span> ／ <span>'+word('crop',run.eaten)+'</span></p><button class="primary">'+word('retry')+'</button><button class="sub">'+word('menu')+'</button></div>'
  if(better&&old&&!won)sound.play({k:'cheer',gain:.6})
  buttons(()=>{fresh();start()},close)
 }
 const puff=(n,x=run.d,y=.05)=>{for(let i=0;i<n;i++)dust.push({x:x-.2-random()*.3,y:y+random()*.08,vx:-.4-random()*.8,vy:.3+random()*.5,r:.07+random()*.09,a:random()*6,t:0,life:.35+random()*.25,c:'dust'})}
 const drops=(n,x,y,c,v=3)=>{for(let i=0;i<n;i++)dust.push({x:x+(random()-.5)*.5,y,vx:(random()-.5)*v,vy:v*(.5+random()),fall:9,r:.03+random()*.04,a:0,t:0,life:.5+random()*.4,c})}
 function react([k,v]){
  if(k==='jump'){sound.play({k:'snort',gain:.75});sound.play({k:'swing',gain:.16,speed:1.25});puff(3)}
  else if(k==='land'){squash=1;sound.play({k:'land',gain:.5});puff(4)}
  else if(k==='carrot'){pop=1;sound.play({k:'crunch',gain:.75});drops(6,run.d+.2,run.y+1.1,'#ffb04a',2.4)}
  else if(k==='goal'){
   say(word('goal'),2.4);sound.music('victory',.55,.3);sound.play({k:'hooray',gain:.8});sound.play({k:'cheer',gain:.6});sound.play({k:'nicker',gain:.8})
  }
  else if(k==='over'){
   run.release();shake=1;fell={t:0,wet:v.k==='gap',from:run.y};joy=1;say('')
   sound.play({k:fell.wet?'splash':'butt',gain:.85});late=[[.18,'squeal',.8],[fell.wet?.75:.42,fell.wet?'snort':'fall',.8],[.6,'laugh',.55]];sound.music('song',.34,.8)
   if(fell.wet)drops(22,run.d,.1,'#f0dfbd',5);else drops(8,run.d+.4,Math.max(.3,run.y+.5),'#f0dfbd',3)
  }
 }
 function advance(dt){
  t+=dt
  if(said>0&&(said-=dt)<=0)note.classList.remove('on')
  const fade=(v,s)=>Math.max(0,v-dt*s);squash=fade(squash,6);shake=fade(shake,2.4);pop=fade(pop,4);joy+=((state==='ready'?.45:.3)-joy)*Math.min(1,dt*.7)
  for(const p of dust){p.t+=dt;p.x+=p.vx*dt;p.vy-=(p.fall||0)*dt;p.y+=p.vy*dt}
  dust=dust.filter(p=>p.t<p.life)
  if(run.done){
   // Behind the goal he runs out, stands before the King and hops for joy.
   joy=1;stand=Math.max(0,1-run.speed/4);if(run.home)home+=dt
   if(random()<dt*26)dust.push({x:run.d-1.5+random()*7,y:4.6,vx:-.3+random()*.6,vy:-.5,fall:.7,r:.05+random()*.04,a:0,t:0,life:2.6,c:['#f6c75a','#74271f','#f0dfbd'][Math.floor(random()*3)]})
  }
  if(state==='run'&&!fell){
   // From standing to a run, and the same after a rest.
   if(!run.done)stand=Math.max(0,stand-dt*1.6);rest+=dt*(run.done?1:1-stand*.9)
   while(rest>=STEP&&!run.over){rest-=STEP;run.step();if(run.events.length)for(const e of run.events.splice(0))react(e)}
   const foot=Math.floor(run.d/1.55);if(foot!==step&&!run.home){step=foot;if(!run.air&&!fell){sound.play({k:'step',gain:.55});if(foot%2)puff(1)}}
   const m=Math.floor(run.d/100);if(m>mark&&!fell&&!run.done){mark=m;joy=1;say(m===GOAL/200?word('half',GOAL/2):m*100>=GOAL*.75?word('soon',GOAL-m*100):m*100+' m',1.3);sound.play({k:'cheer',gain:.3})}
   const p=placeAt(run.d);if(p!==place&&!run.done){place=p;sound.pace(1+.02*Math.min(6,run.zone))}
  }
  if(home>FEAST&&state==='run')result()
  air+=((run.air?1:0)-air)*Math.min(1,dt*18)
  if(fell){
   const was=fell.t;fell.t+=dt;for(const [at,k,gain] of late)if(was<at&&fell.t>=at)sound.play({k,gain})
   if(!fell.wet&&was<.34&&fell.t>=.34){shake=Math.max(shake,.5);puff(8,run.d-.4)}
   if(state==='run'&&fell.t>=CARD)result()
  }
 }
 function draw(){
  const w=root.clientWidth||2,h=root.clientHeight||2,r=Math.min(devicePixelRatio||1,ratio,Math.sqrt((desk?5000000:2200000)/(w*h))),W=Math.round(w*r),H=Math.round(h*r)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  g.setTransform(W/w,0,0,H/h,0,0)
  const safe=parseFloat(getComputedStyle(root).paddingTop)||0,on=run.over||state==='pause'?0:rest
  // What is left of a step is drawn ahead, so that the ground moves evenly.
  const L=paint(g,w,h,{cam:run.d+run.speed*on,y:run.air?run.y+run.vy*on:run.y,vy:run.vy,air,t,stand,fell,squash,eaten:run.eaten,pop,things:run.things,carrots:run.carrots,dust,joy,shake:calm?0:shake,speed:run.speed,home:Math.min(1,home*3)},{safe,make})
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
 function open(){
  if(!root)build()
  if(active)return
  clearTimeout(gone);active=true;before=performance.now();root.hidden=false
  for(const el of host.children)if(el!==root&&el.id!=='sound')el.inert=true
  addEventListener('keydown',keys);addEventListener('keyup',lift);sound.prepare('mini');delete root.dataset.at;ready()
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
 }
 function close(){
  if(!active)return
  // A run that is given up still counts for the record.
  if(run.over||run.done||state==='pause'){const d=metres();if(d>best)keep(KEY,best=d);if(run.done&&run.eaten>crop)keep(CROP,crop=run.eaten)}
  active=false;state='off';sound.hush();cancelAnimationFrame(raf);removeEventListener('keydown',keys);removeEventListener('keyup',lift)
  for(const el of host.children)el.inert=false
  root.className='gone';card.textContent=''
  gone=setTimeout(()=>{root.hidden=true;canvas.width=canvas.height=1},calm?0:320)
  closed()
 }
 function dispose(){active=false;clearTimeout(gone);cancelAnimationFrame(raf);removeEventListener('keydown',keys);removeEventListener('keyup',lift);root?.remove();root=null}
 return {open,close,pause,dispose,get active(){return active},get state(){return state},get best(){return best},get run(){return run}}
}
