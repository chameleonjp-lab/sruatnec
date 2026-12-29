// The small game on the vase: rules only. No picture, no clock, no sound. The
// same random numbers give the same course. Lengths in metres, y is the height
// of the feet, d the way run so far.
const {max,min,exp,floor}=Math
export const GOAL=2000,ZONE=125,HALF=.2,TALL=1.45,EARS=1.75,STEP=1/120
const COAST=1.7
// Quicker and quicker: first by much, later on by little.
export const speedAt=d=>5+2.3*(1-exp(-d/420))+min(.9,d/2200)
// A tap lifts him about 1.1 m, a finger that stays about 1.8 m.
const PUSH=7.4,LIGHT=13,HEAVY=30,HOLD=.3,LEAST=.06
export const AIR={tap:.56,hold:.77}
// kind: width, lowest and greatest height. An owl hangs in the air, and so
// does a beam: they hurt somebody who jumps, or who jumps too high.
export const kinds={
 jar:[.5,.55,.85],fence:[.3,.6,1.05],log:[1.25,.4,.55],gap:[0,0,0],jars:[1.12,.65,.8],stump:[.6,.7,1.1],
 fire:[.46,.95,1.2],owl:[.62,.42,.42],pillar:[.5,1.2,1.5],beam:[0,.26,.26]
}
// Under LOW nobody may jump at all. Under HIGH there is room for a tap.
export const LOW=1.78,HIGH=2.74
// ---- figures of the course ----
// name: first metre, how often, and the figure itself: a list of [kind, seconds since the end of the one before,
// {w: seconds, h: 0 to 1, y}]. Seconds and not metres: so a figure asks for
// the same rhythm at every speed. e grows from 0 to 1 on the way to the goal
// and draws things closer together.
const mix=(a,b,k)=>a+(b-a)*k
const small=['jar','fence','log'],tall=['stump','fire','pillar'],any=['jar','fence','log','jars','stump','fire']
export const figures={
 one:[0,3,(e,q)=>[[q(any)]]],
 ditch:[0,2,(e,q,r)=>[['gap',0,{w:mix(.3,.5,r())}]]],
 // Two in quick step.
 twins:[60,4,(e,q,r)=>[[q(small)],[q(any),mix(.72,.56,e)+.08*r()]]],
 // Two holes, and hardly any ground between them.
 stones:[120,5,(e,q,r)=>[['gap',0,{w:.34+.05*r()}],['gap',mix(.36,.27,e),{w:.34+.05*r()}]]],
 // First low, then high: a tap and a long one. And the other way round.
 stairs:[180,4,(e,q)=>[[q(small),0,{h:.1}],[q(tall),mix(.76,.6,e),{h:.9}]]],
 slope:[240,3,(e,q)=>[[q(tall),0,{h:.9}],[q(small),mix(.72,.58,e),{h:.1}]]],
 // An owl right behind something: only a short jump lands in time.
 perch:[300,4,(e,q)=>[[q(['jar','fence']),0,{h:.4}],['owl',mix(.42,.33,e)]]],
 // And one right before: wait, wait, now.
 guard:[360,4,(e,q)=>[['owl'],[q(any),mix(.4,.3,e),{h:.6}]]],
 // A roof: a tap goes under it, a long jump does not.
 roof:[440,4,(e,q)=>[['beam',0,{w:.62,y:HIGH}],[q(small),-.42,{h:.35}]]],
 bridge:[560,4,(e,q,r)=>[['gap',0,{w:.56+.04*r()}]]],
 triple:[650,4,(e,q,r)=>[['gap',0,{w:.33}],['gap',mix(.36,.27,e),{w:.35}],['gap',mix(.36,.27,e),{w:.33}]]],
 march:[760,4,(e,q)=>[[q(small),0,{h:.2}],[q(small),mix(.7,.56,e),{h:.8}],[q(any),mix(.7,.56,e)]]],
 // A hole, and at once something to jump over.
 shore:[860,4,(e,q,r)=>[['gap',0,{w:.36}],[q(any),mix(.52,.42,e),{h:.4}]]],
 // Out from under one owl, over, and down before the next.
 gate:[980,4,(e,q)=>[['owl'],[q(['jar','fence']),mix(.42,.34,e),{h:.3}],['owl',mix(.44,.37,e)]]],
 hall:[1100,4,(e,q)=>[['beam',0,{w:1.44,y:HIGH}],[q(small),-1.22,{h:.2}],[q(small),mix(.62,.54,e),{h:.4}]]],
 cellar:[1250,4,(e,q)=>[['beam',0,{w:.7,y:LOW}],[q(tall),mix(.4,.32,e),{h:.7}]]],
 peaks:[1400,4,(e,q)=>[['pillar',0,{h:.8}],['pillar',mix(.8,.72,e),{h:.4}]]],
 finale:[1550,4,(e,q)=>[['gap',0,{w:.36}],['gap',.3,{w:.36}],['pillar',.56,{h:.3}],['owl',.66]]]
}
export function makeRun(rand=Math.random){
 const things=[],carrots=[],events=[],before=[]
 let d=0,y=0,vy=0,air=false,held=false,lift=0,wish=0,edge=0,time=0,over=false,done=false,ran=0,pit=null,next=15,seen='',cleared=0,eaten=0,serial=0
 const tell=(k,v)=>events.push([k,v])
 const one=list=>list[min(list.length-1,floor(rand()*list.length))]
 // Never the same thing twice in a row, as far as there is a choice.
 const fresh=list=>{const l=list.filter(k=>k!==seen);return seen=one(l.length?l:list)}
 function pick(){
  const known=Object.keys(figures).filter(k=>figures[k][0]<=next),open=known.filter(k=>!before.slice(known.length<3?1:0).includes(k))
  // The first ones make room for the newer ones.
  const w=open.map(k=>figures[k][1]*(next-figures[k][0]>700?.45:1));let q=rand()*w.reduce((a,b)=>a+b,0),i=0
  while(i<w.length-1&&(q-=w[i])>0)i++
  before.push(open[i]);if(before.length>2)before.shift()
  return open[i]
 }
 function lay(){
  const name=pick(),v=speedAt(next),e=min(1,next/1500),list=figures[name][2](e,fresh,rand),from=things.length
  let end=next,edge=next
  for(const [k,wait=0,o={}] of list){
   const [w0,h0,h1]=kinds[k],w=o.w?o.w*v:w0,a=end+wait*v,h=h0+(h1-h0)*(o.h??rand())
   things.push({k,x:a+w/2,w,h,y:o.y??(k==='owl'?LOW:0),id:serial++,done:false,set:name});end=a+w;edge=max(edge,end)
  }
  things.push(...things.splice(from).sort((a,b)=>a.x-a.w/2-b.x+b.w/2))
  feed(name,things.slice(from),v)
  // Room to land and to look for the next figure. Now and then a rest.
  const rest=rand()<.1,room=mix(1.02,.74,e)+.22*rand()+(rest?.55:0)
  if(rest)for(const q of [.42,.6,.78])carrots.push({x:edge+v*room*q,y:.62,gone:false})
  next=edge+v*room
 }
 // Carrots lie where the right jump leads: low over a tap, high over a long one.
 function feed(name,set,v){
  if(rand()>.62)return
  const o=set[floor(rand()*set.length)],roof=set.some(q=>q.k==='beam')
  if(o.k==='owl'||o.k==='beam'){if(!roof)carrots.push({x:o.x,y:.62,gone:false});return}
  const high=!roof&&(o.h>.95||o.w>v*.5||set.length===1&&rand()<.5)
  carrots.push({x:o.x,y:high?3.3:roof?1.7:1.62+.2*o.h,gone:false})
 }
 function press(){if(over||done)return;held=true;wish=.13}
 function release(){held=false}
 function leap(){vy=PUSH;air=true;lift=0;wish=0;edge=0}
 // One touch, one fall: that is the end.
 function strike(o){over=true;tell('over',o)}
 const pace=()=>done?speedAt(GOAL)*max(0,1-ran/COAST):speedAt(d)
 function step(dt=STEP){
  if(over)return
  if(done)ran+=dt;else time+=dt
  const v=pace();d+=v*dt;wish=max(0,wish-dt)
  while(next<min(d+30,GOAL-24))lay()
  while(things.length&&things[0].x+things[0].w/2<d-6)things.shift();while(carrots.length&&carrots[0].x<d-6)carrots.shift()
  const hole=things.find(o=>o.k==='gap'&&d>o.x-o.w/2+.1&&d<o.x+o.w/2-.1)
  if(hole)pit=hole
  if(!air){
   if(hole){edge+=dt;if(edge>.07){air=true;vy=-1;lift=HOLD}}else edge=0
   if(wish>0){leap();tell('jump')}
  }
  if(air){
   lift+=dt;const light=vy>0&&lift<HOLD&&(held||lift<LEAST)
   const was=y;vy-=(light?LIGHT:HEAVY)*dt;y+=vy*dt
   if(y<=0&&was>-.12&&!hole&&vy<0){tell('land',-vy);y=0;vy=0;air=false}
   else if(y<-.75){strike(pit);return}
  }
  for(const o of things){
   if(o.x+o.w/2<d-HALF){if(!o.done){o.done=true;cleared++}continue}
   if(o.x-o.w/2>d+HALF)break
   // A little mercy at every side: paint is not a wall.
   if(o.k!=='gap'&&y<o.y+o.h-.07&&y+TALL>o.y+.07&&Math.abs(o.x-d)<o.w/2+HALF-.07){strike(o);return}
  }
  for(const c of carrots){
   if(c.x>d+1)break
   // From the feet to the ears, as it is painted: what looks touched is eaten.
   if(c.gone||Math.abs(c.x-d)>.55||c.y<y-.3||c.y>y+EARS+.2)continue
   c.gone=true;eaten++;tell('carrot')
  }
  if(!done&&d>=GOAL){done=true;held=false;wish=0;tell('goal')}
 }
 return {step,press,release,things,carrots,events,
  get d(){return d},get y(){return y},get vy(){return vy},get air(){return air},get time(){return time},get over(){return over},get done(){return done},
  // At rest behind the goal.
  get home(){return done&&ran>=COAST&&!air},
  get cleared(){return cleared},get eaten(){return eaten},get speed(){return pace()},get zone(){return floor(d/ZONE)}}
}
