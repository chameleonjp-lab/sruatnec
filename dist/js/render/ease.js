// A mouse as the main pointer: a computer, which has a larger screen, more room
// and more power than a phone. It gets finer pictures, see surface.js, actor.js
// and main.js. A computer that cannot keep up is led back by the steps below.
export const desk=typeof matchMedia==='function'&&!!matchMedia('(hover:hover) and (pointer:fine)').matches
export const deskEase={slow:21,steps:[1,.84,.7,.58]}
// How many pixels per point the race is drawn with, before any easing.
export function sharpness(w,h,density,fine=desk){
 return fine?Math.min(Math.max(density,1.25),2,Math.sqrt(4200000/(w*h))):Math.min(density,1.45,Math.sqrt(1800000/(w*h)))
}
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
