// Keeps the race smooth on slower devices. When pictures come too slowly, the
// drawing is made a little coarser. If that does not help, for example because
// the device holds the screen at 30 pictures a second, restore the sharper
// image and wait for a sustained slowdown before trying again.
export function makeEase({slow=25,window=48,steps=[1,.84,.7],gain=.93}={}){
 const retrySlowdown=1.2
 let last=0,sum=0,n=0,at=0,before=0,settledAt=0
 return {
  get scale(){return steps[at]},
  // Call once per picture. Returns true when the scale has changed.
  tick(now,active){
   const gap=now-last;last=now
   if(!active||gap<=0||gap>250){if(!active){sum=n=0}return false}
   if(!before&&at===steps.length-1)return false
   sum+=gap
   if(++n<window)return false
   const mean=sum/n;sum=n=0
   if(settledAt&&mean<settledAt*retrySlowdown)return false
   settledAt=0
   if(before&&mean>before*gain){at--;settledAt=before;before=0;return true}
   before=0
   if(mean<=slow||at===steps.length-1)return false
   before=mean;at++;return true
  }
 }
}
