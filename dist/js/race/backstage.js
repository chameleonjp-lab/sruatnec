// Work that has to be ready after a race, done while it goes on: one short job
// at a time, `gap` milliseconds apart, and only when `quiet` says so.
export function backstage(quiet,gap=90){
 const queue=[]
 let next=0,busy=false,now=false,pending=false
 const run=([job,go,no])=>{try{go(job())}catch(e){no(e)}}
 function drain(){
  if(!now||busy)return
  busy=true
  // Off the queue one by one, so the page can answer in between.
  setTimeout(()=>{busy=false;const first=queue.shift();if(first)run(first);if(queue.length)drain()})
 }
 const add=(job,drawn)=>new Promise((go,no)=>{queue.push([job,go,no,drawn]);drain()})
 return {
  soon:job=>add(job,false),
  // A job of the frame itself: called right before it is drawn. It may return
  // what is to be tidied up right after. Skipped once the race is over.
  draw:job=>now?Promise.resolve():add(job,true),
  // Called once in every frame, before it is drawn.
  turn(){
   const t=performance.now()
   if(now||pending||!queue.length||t<next||!quiet())return
   next=t+gap
   const [job,go,no,drawn]=queue.shift()
   if(!drawn){
    // Uploading a second asset while an earlier parse or shader link is
    // still in flight can put both completions on the same frame.
    try{
     const result=job()
     if(!result?.then){go(result);return}
     pending=true
     Promise.resolve(result).then(go,no).finally(()=>{pending=false})
    }catch(e){no(e)}
    return
   }
   let after
   try{after=job()}catch(e){no(e);return}
   go();return after
  },
  // The race is over: everything left is needed at once, except the drawing.
  hurry(){
   now=true
   for(let i=queue.length;i--;)if(queue[i][3])queue.splice(i,1)[0][1]()
   drain()
  },
  // A new race: small steps again.
  relax(){now=false;next=0}
 }
}
