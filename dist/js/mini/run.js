// The small game on the vase: rules only. No picture, no clock, no sound. The
// same random numbers give the same course. Lengths in metres, y is the height
// of the feet, d the way run so far.
const {max,min,exp,floor}=Math
export const ZONE=120,FULL=8,HALF=.2,TALL=1.45,STEP=1/120
// Quicker and quicker: first by much, later on by little.
export const speedAt=d=>4.5+2.6*(1-exp(-d/430))+min(1.2,d/1500)
// A tap lifts him about 1.1 m, a finger that stays about 1.8 m.
const PUSH=7.4,LIGHT=13,HEAVY=30,HOLD=.3,LEAST=.06
export const AIR={tap:.56,hold:.77}
// kind: width, height, first metre at which it may stand. An owl hangs in the
// air: it only hurts somebody who jumps.
export const kinds={
 jar:[.5,.7,0],fence:[.3,.82,0],log:[1.25,.48,45],gap:[0,0,70],jars:[1.12,.7,100],stump:[.6,.95,130],
 fire:[.46,1.08,190],owl:[.62,.42,250],pillar:[.5,1.28,310]
}
const OWL=1.78
export function makeRun(rand=Math.random){
 const things=[],carrots=[],events=[]
 let d=0,y=0,vy=0,air=false,held=false,lift=0,wish=0,edge=0,time=0,over=false,pips=0,wreath=false,safe=0,next=15,last='',cleared=0,eaten=0,serial=0
 const tell=(k,v)=>events.push([k,v])
 const pick=()=>{
  const open=Object.keys(kinds).filter(k=>kinds[k][2]<=next&&k!==last&&!(k==='owl'&&last==='gap'))
  // The newest kinds come a little more often than the first ones.
  const w=open.map((k,i)=>1+.12*i);let q=rand()*w.reduce((a,b)=>a+b,0),i=0;while(i<w.length-1&&(q-=w[i])>0)i++;return open[i]
 }
 function lay(){
  const k=pick(),v=speedAt(next),w=k==='gap'?v*(.29+.17*rand()):kinds[k][0],x=next+w/2
  things.push({k,x,w,h:kinds[k][1],y:k==='owl'?OWL:0,id:serial++,gone:0,done:false});last=k
  const luck=rand(),room=1.02+(.35+.75*exp(-next/500))*rand()+(k==='owl'?.2:0)
  // Two in quick step: land and leave again.
  const pair=next>420&&k!=='owl'&&rand()<.22,space=pair?max(.8,.84-.0001*next):room
  if(k!=='owl'){if(luck<.2)carrots.push({x,y:1.62+.2*kinds[k][1],gone:false});else if(luck<.4)carrots.push({x,y:2.95,gone:false})}
  else if(luck<.5)carrots.push({x,y:.62,gone:false})
  next+=w+v*space
  if(space>1.3&&luck>.72)carrots.push({x:next-v*space*.5,y:.62,gone:false})
 }
 function press(){if(over)return;held=true;wish=.13}
 function release(){held=false}
 function leap(power=PUSH){vy=power;air=true;lift=0;wish=0;edge=0}
 function strike(o){
  if(safe>0)return
  if(wreath){
   wreath=false;pips=0;safe=1.3;tell('saved',o)
   if(o.k==='gap'){y=max(y,-.5);leap(10.4);held=false;lift=HOLD}else o.gone=.001
   return
  }
  over=true;tell('over',o)
 }
 function step(dt=STEP){
  if(over)return
  time+=dt;const v=speedAt(d);d+=v*dt;safe=max(0,safe-dt);wish=max(0,wish-dt)
  while(next<d+26)lay()
  while(things.length&&things[0].x<d-6)things.shift();while(carrots.length&&carrots[0].x<d-6)carrots.shift()
  const hole=things.find(o=>o.k==='gap'&&d>o.x-o.w/2+.1&&d<o.x+o.w/2-.1)
  if(!air){
   if(hole){edge+=dt;if(edge>.07&&!(safe>0)){air=true;vy=-1;lift=HOLD}}else edge=0
   if(wish>0){leap();tell('jump')}
  }
  if(air){
   lift+=dt;const light=vy>0&&lift<HOLD&&(held||lift<LEAST)
   const was=y;vy-=(light?LIGHT:HEAVY)*dt;y+=vy*dt
   if(y<=0&&was>-.12&&(!hole||safe>0)&&vy<0){tell('land',-vy);y=0;vy=0;air=false}
   else if(y<-.75){const o=hole??things.find(o=>o.k==='gap'&&Math.abs(o.x-d)<o.w/2+.6);if(o)strike(o);if(!over&&y<-.75){y=-.5;leap(10.4);lift=HOLD}}
  }
  for(const o of things){
   if(o.gone){o.gone+=dt;continue}
   if(o.x+o.w/2<d-HALF){if(!o.done){o.done=true;cleared++}continue}
   if(o.x-o.w/2>d+HALF)break
   // A little mercy at every side: paint is not a wall.
   if(o.k!=='gap'&&y<o.y+o.h-.07&&y+TALL>o.y+.07&&Math.abs(o.x-d)<o.w/2+HALF-.07){strike(o);if(over)return}
  }
  for(const c of carrots){
   if(c.x>d+1)break
   if(c.gone||Math.abs(c.x-d)>.45||c.y<y-.15||c.y>y+TALL+.2)continue
   c.gone=true;eaten++;if(!wreath&&++pips>=FULL){wreath=true;tell('wreath')}else tell('carrot')
  }
 }
 return {step,press,release,things,carrots,events,
  get d(){return d},get y(){return y},get vy(){return vy},get air(){return air},get time(){return time},get over(){return over},
  get pips(){return pips},get wreath(){return wreath},get safe(){return safe},get cleared(){return cleared},get eaten(){return eaten},get speed(){return speedAt(d)},get zone(){return floor(d/ZONE)}}
}
// Plays by eye: jumps so that the top of the jump lies over the obstacle.
// late: seconds by which a hand is off, as a function.
export function makeHand(run,late=()=>0){
 let aim=null,off=0,up=0
 return dt=>{
  if(up>0&&(up-=dt)<=0)run.release()
  const o=run.things.find(o=>o.k!=='owl'&&!o.gone&&o.x+o.w/2>run.d+HALF);if(!o||run.air)return
  if(aim!==o.id){aim=o.id;off=late()}
  const v=run.speed,big=o.h>.6||o.w>v*.2,t=big?AIR.hold:AIR.tap
  if(o.x-run.d<=v*(t*.5+off)){run.press();up=big?.34:.05}
 }
}
