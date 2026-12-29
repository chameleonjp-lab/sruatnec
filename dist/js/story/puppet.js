import {figures} from './figures.js'
const {max}=Math
// Jointed flat figures in the manner of a black-figure vase. One unit is a
// metre, the ground is y=0, up is positive, every figure looks to the right.
export const INK='#1b1210',CLAY='#cd7440',WINE='#74271f',LINEN='#f0dfbd'
const chain=(k,s)=>[k+s,k+'Low'+s,k+'Hoof'+s],leg=s=>['foot'+s,'shin'+s,'thigh'+s],arm=s=>['hand'+s,'arm'+s]
// Far limbs first. A limb is one shape: its outline never crosses its joints.
const order={
 man:[arm('R'),leg('R'),leg('L'),['hips'],['head'],['chest'],arm('L')],
 horse:[['tail'],chain('hind','R'),chain('fore','R'),['face','neck'],['body',...chain('hind','L'),...chain('fore','L')]],
 centaur:[arm('R'),['tail'],chain('hind','R'),chain('fore','R'),['body',...chain('hind','L'),...chain('fore','L')],['head'],['chest'],arm('L')],
 slow:[leg('R'),leg('L'),['face','neck','hips']]
}
// Which way each figure can come apart.
export const upper={man:/^(chest|head|arm|hand)/,horse:/^(neck|face)/}
// Round caps, so that a bent knee shows no corner.
const caps={shin:54,foot:36,hand:43,foreLow:56,foreHoof:40,hindLow:60,hindHoof:42}
const ready=new Map()
function shapes(name){
 if(ready.has(name))return ready.get(name)
 const parts={};for(const [k,p] of Object.entries(figures[name])){const r=caps[k.slice(0,-1)];let cap;if(r){cap=new Path2D();cap.arc(0,0,r,0,7)}
  parts[k]={...p,cap,ink:new Path2D(p.ink),wine:p.wine&&new Path2D(p.wine),linen:p.linen&&new Path2D(p.linen)}}
 ready.set(name,parts);return parts
}
// Joint positions and angles after posing, in millimetres, y down.
function solve(name,pose){
 const parts=figures[name],done={}
 const get=k=>{
  if(done[k])return done[k]
  const p=parts[k],own=(pose[k]||0)*Math.PI/180
  if(!p.on)return done[k]={x:p.at[0],y:p.at[1],a:own}
  const o=get(p.on),q=parts[p.on].at,dx=p.at[0]-q[0],dy=p.at[1]-q[1],c=Math.cos(o.a),s=Math.sin(o.a)
  return done[k]={x:o.x+dx*c-dy*s,y:o.y+dx*s+dy*c,a:o.a+own}
 }
 for(const k in parts)get(k)
 return done
}
const eyes={man:['head',62,-118,1],centaur:['head',62,-118,1],horse:['face',118,-62,1.25],slow:['face',88,-42,1.25]}
function eye(g,name,shut,look){
 const [,x,y,s]=eyes[name];g.save();g.translate(x,y);g.scale(s,s);if(name==='horse'||name==='slow')g.rotate(.62)
 g.strokeStyle=CLAY;g.fillStyle=name==='slow'||name==='horse'?LINEN:CLAY;g.lineWidth=5
 if(shut){g.beginPath();g.moveTo(-20,-2);g.quadraticCurveTo(0,13,20,0);g.stroke()}
 else{g.beginPath();g.moveTo(-22,1);g.quadraticCurveTo(-2,-19,21,-1);g.quadraticCurveTo(0,15,-22,1);g.fill();g.fillStyle=INK;g.beginPath();g.arc(1+look*7,-2,6.5,0,7);g.fill()}
 g.restore()
}
// A near arm that is held high would hide the face. So the shoulder stops where
// the upper arm points forward, and the elbow does the rest of the way. An arm
// that only swings past may take the whole way: free.
const REACH=-88
const kind=pose=>pose.armL<REACH?{...pose,armL:REACH,handL:max(-150,(pose.handL||0)+pose.armL-REACH)}:pose
// For the checks: hears of every figure as it is drawn.
export const watch={each:null}
// tone: the colour of single parts instead of black, and of the mane.
// pose: degrees by part, clockwise. x,y: place of the feet. s: size, face: 1 or -1.
export function puppet(g,name,pose,{x=0,y=0,s=1,face=1,turn=0,only,without,free=false,edge=CLAY,shut=false,look=0,dress={},tone={}}={}){
 const parts=shapes(name),at=solve(name,free?pose:kind(pose))
 watch.each?.(g,name,at,{x,y,s,face,turn,only,without,dress})
 g.save();g.translate(x,-y);g.scale(s*face/1000,s/1000);if(turn)g.rotate(turn*Math.PI/180)
 g.lineJoin='round'
 for(const group of order[name]){
  const list=group.filter(k=>(!only||only.test(k))&&(!without||!without.test(k)))
  const each=f=>{for(const k of list){const q=at[k];g.save();g.translate(q.x,q.y);g.rotate(q.a);f(parts[k],k);g.restore()}}
  g.strokeStyle=edge;g.lineWidth=20;each(p=>{g.stroke(p.ink);if(p.cap)g.stroke(p.cap)})
  g.fillStyle=INK;each((p,k)=>{g.fillStyle=tone[k]||INK;g.fill(p.ink);if(p.cap)g.fill(p.cap)})
  each((p,k)=>{
   if(p.wine){g.fillStyle=tone.mane||WINE;g.fill(p.wine);if(k!=='tail'){g.strokeStyle=edge;g.lineWidth=6;g.stroke(p.wine)}}
   if(p.linen){g.fillStyle=tone.linen||LINEN;g.fill(p.linen)}
   if(k===eyes[name][0])eye(g,name,shut,look)
   dress[k]?.(g)
  })
 }
 g.restore();return at
}
