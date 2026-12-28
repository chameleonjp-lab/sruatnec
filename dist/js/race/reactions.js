import {LENGTH,SECTION,CUE} from '../world/circuit.js'
import {leapTime} from './crossing.js'
// Turn a race that has already advanced into things to hear and to cheer at.
// Reads only. Nothing here may move a runner or draw a game random number.
const {abs,min,max,floor}=Math
// How ready the public of a section is to answer. Woods and gorge are empty.
const public_=[.3,.14,0,.08,.26,.14,0,.08,.2,.5]
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
function liveliness(d){
 const zone=max(0,min(9,floor(d/SECTION))),next=public_[min(9,zone+1)]
 return public_[zone]+(next-public_[zone])*smooth((d-zone*SECTION-SECTION+40)/40)+.5*smooth((d-LENGTH+80)/60)
}
// The steady murmur belongs to the full stadium alone. Far away and quiet it
// sounded like an engine, so it starts only where the stands can be seen.
export const noiseAt=d=>smooth((d-LENGTH+SECTION+10)/50)
// The soles of the running clip meet the ground at 0 and 50 % of the stride,
// those of the jump at 79 %.
const TOUCH=.79
export function watch(){
 const cues=[]
 let gears,front,seen,known,last,rank,better,quiet,since,stretch,butts,ended,started
 function reset(g){
  known=new WeakSet();cues.length=0;seen=g.carrots.map(()=>0)
  last=g.list.map(r=>({phase:r.phase,air:false,fail:0,wet:0,jumps:r.jumps,attempts:r.attempts,shoves:r.shoves}))
  // Two-stop mechanisms still ahead, with their two moments.
  gears=g.course.filter(o=>o.states.length>1);front=0
  rank=0;better=0;quiet=0;since=9;stretch=ended=started=false;butts=0
 }
 const say=(k,gain,pan=0,x=0,d=0,v=0,id=0)=>cues.push({k,gain,pan,x,d,v,id})
 function cheer(g,power){
  // One stand has one voice. Join a roar already in the air.
  if(since<1.1&&power<=quiet)return
  since=0;quiet=power;say('cheer',power*(.2+.8*liveliness(g.me.d)))
 }
 function read(g,dt){
  cues.length=0
  if(!last)reset(g)
  const me=g.me
  since+=dt
  if(!started&&g.time>0){started=true;say('neigh',.75,.3);say('neigh',.35,-.6)}
  for(const r of g.list){
   const p=last[r.i],mine=r===me,gap=abs(r.d-me.d),pan=mine?0:max(-1,min(1,(r.x-me.x)/3.4))
   const near=mine?1:.42*max(0,1-gap/5)
   if(!r.finish){
    const air=r.jump>=0&&leapTime(r)<TOUCH
    if(p.air&&!air&&r.fail<=0&&r.hit<=0&&near>.05)say('land',near*.8,pan,r.x,r.d,r.v)
    // Never more than one sole per drawn frame, however late it is.
    const step=floor(r.phase*2)!==floor(p.phase*2)
    if(step&&r.jump<0&&r.fail<=0&&near>.05)say(r.wet>0?'splash':'step',near*(r.wet>0?.4:.62),pan+(r.phase<.5?-.12:.12),r.x+(r.phase<.5?-.1:.1),r.d,r.v)
    if(r.fail>p.fail+.1&&near>.05){say('fall',near,pan,r.x,r.d,r.v,g.course[r.obs]?.n||0);say('yelp',near*.8,pan);if(mine){say('groan',.25+.75*liveliness(r.d));since=.4;quiet=1}}
    if(r.wet>p.wet+.1&&near>.05)say('splash',near,pan,r.x,r.d,r.v)
    p.air=air
    // What the horse half does, the horse half says.
    if(r.jumps>p.jumps&&near>.05)say('snort',near*(mine?.8:.55),pan)
    if(r.attempts>p.attempts&&near>.05){say('swing',near,pan);say('squeal',near*(mine?.9:.6),pan)}
    if(r.shoves>p.shoves&&near>.05){say('swing',near*.7,pan);say('grunt',near,pan)}
    p.jumps=r.jumps;p.attempts=r.attempts;p.shoves=r.shoves
   }
   p.phase=r.phase;p.fail=r.fail;p.wet=r.wet
  }
  for(const e of g.impacts){
   if(known.has(e))continue
   known.add(e)
   const gain=e.player?1:.55*max(0,1-abs(e.d-me.d)/11),pan=max(-1,min(1,(e.x-me.x)/3.4))
   if(gain<.05)continue
   say(e.strong?'butt':'shove',gain,pan,e.x,e.d)
   say(e.strong?'yelp':'grunt',gain*(e.strong?.75:.5),pan)
   if(e.player)cheer(g,me.butts>butts?.95:e.strong?.6:.35)
  }
  butts=me.butts
  for(const c of g.carrots){
   const now=c.kicks+(c.state==='eaten'?100:0)
   if(seen[c.id]===now||c.state==='gone')continue
   seen[c.id]=now
   const r=g.list[c.by],mine=r===me,gain=mine?1:.5*max(0,1-abs(r.d-me.d)/9),pan=mine?0:max(-1,min(1,(r.x-me.x)/3.4))
   if(gain<.05)continue
   say(now<100?'kick':'crunch',gain,pan,r.x,r.d,r.v,mine?1:0)
   if(now<100)say('squeal',gain*.4,pan);else say('nicker',gain*.9,pan)
   if(mine)cheer(g,now<100?.4:.2+.11*c.place)
  }
  // The leader sets a mechanism off and settles it. Heard from close by only.
  const lead=max(g.front||0,front)
  for(const o of gears){
   const start=o.d-CUE-10,stop=o.d-CUE,gain=max(0,1-abs(o.d-me.d-14)/34)
   if(gain<=.04)continue
   if(front<start&&lead>=start)say('gear',gain*.7,0,0,o.d,0,o.n)
   if(front<stop&&lead>=stop)say('clunk',gain,0,0,o.d,0,o.n)
  }
  front=lead
  if(!me.finish){
   // A place must be held for a moment. A pack swaps places every few steps.
   const now=g.rank()
   if(!rank||now>rank){rank=now;better=0}
   else if(now<rank){better+=dt;if(better>.45){better=0;rank=now;if(now===1&&g.time>4)say('neigh',.7);if(g.time>4&&since>2.6)cheer(g,now===1?.9:.55)}}
   else better=0
   if(!stretch&&me.d>LENGTH-46){stretch=true;cheer(g,1)}
  }else if(!ended){ended=true;since=9;cheer(g,g.rank()===1?1:.7)}
  return cues
 }
 return {reset,read}
}
