// A bronze crescent grown round a captive blue stone. The shaft's origin is
// inside the left fist, not the ground or the centre of the stage.
import * as T from '../../vendor/three/three.module.min.js'
import {atelier} from './atelier.js'
const {PI,cos,sin}=Math, tau=2*PI
const gold=0xffcd68,high=0xffefaf,base=0x965123,wood=0x512733,blue=0x13506b
const centre=.79
const D=PI/180
const fingers=[
 ['Little',34.34,71.47,16],['Ring',54.58,75.97,19.15],
 ['Middle',63.09,72.8,27.61],['Index',55.99,73.1,21.13]
].map(([n,a,b,c])=>[n+'1L',n+'2L',n+'3L',-a*D,-b*D,-c*D])
// Oppose the thumb across the top of the shaft. Each of the four other
// fingers closes around the 34 mm grip with its own three joint angles.
function grasp(b){
 for(const [prox,mid,tip,a,d,c] of fingers){
  b[prox].rotation.set(0,0,a)
  b[mid].rotation.set(0,0,d)
  b[tip].rotation.set(0,0,c)
 }
 b.Thumb1L.rotation.set(-15.63*D,7.51*D,-11.03*D)
 b.Thumb2L.rotation.set(-3.32*D,-45*D,-41.92*D)
 b.Thumb3L.rotation.set(19.3*D,-30*D,-8.88*D)
}
export function giveStaff(wizard){
 const {grid,lathe,add,build}=atelier()
 const stone=new T.OctahedronGeometry(1,0)
 lathe(0,0,[[-.912,0,high],[-.889,.017,gold],[-.824,.019,base],[-.817,.022,high],[-.807,.016,wood],[-.18,.019,wood],[-.169,.022,high],[-.16,.021,base],[-.15,.017,blue],[.15,.017,blue],[.16,.021,high],[.17,.019,base],[.18,.019,wood],[.50,.023,wood],[.51,.028,high],[.53,.023,base],[.59,.028,blue],[.61,.04,high],[.62,.043,base],[.67,.024,gold],[.72,0,high]],16)
 for(let [y,r] of [[-.77,.018],[-.22,.021],[-.146,.021],[.144,.021],[.207,.022],[.466,.026],[.57,.034],[.639,.039]]){
  lathe(0,0,[[y-.01,r*.75,base],[y-.006,r,gold],[y,r,high],[y+.007,r,base],[y+.01,.78*r,gold]],16)
 }
 for(let sign of [-1,1]){
  grid(5,112,(u,t)=>{
   const d=u*tau,a=t*tau*1.65+sign*PI/2,r=.020+.003*t+.003*cos(d)
   return [r*sin(a),.205+.27*t+.003*sin(d),r*cos(a),gold,1+.52*cos(d-.62)]
  })
  grid(12,40,(u,t)=>{
   const a=t*PI*.864,d=u*tau,r=.129+.029*(1-t*t)*cos(d)
   return [sign*sin(a)*r,centre-cos(a)*r,.021*(1-t*t)*sin(d),u<.29?gold:base,.94+.56*cos(d-.37)]
  })
  add(stone,.128*sign,centre,0,.03,.052,.036,high,1.44)
  add(stone,.128*sign,centre,.027,.014,.029,.012,0x48fce1,1.8)
 }
 lathe(0,0,[[.655,.04,base],[.699,.028,gold],[.728,.02,high],[.736,0,blue]],10)
 lathe(0,0,[[centre-.09,0,0x133651],[centre-.031,.061,0x149ebc],[centre+.008,.068,0x4dfbe8,1.8],[centre+.05,.042,0x98fff4,2],[centre+.098,0,0xffffff]],8)
 add(stone,0,centre+.147,0,.022,.047,.027,high,1.74)
 const mesh=build('月の杖')
 const {HandL:hand,ArmL,SleeveL,ElbowL}=wizard.b
 mesh.position.set(-.035,-.079,.002);mesh.rotation.x=PI*.5
 hand.add(mesh)
 const tip=new T.Vector3(),butt=new T.Vector3(),parent=new T.Quaternion(),pose=new T.Quaternion(),euler=new T.Euler()
 function grip(t,lift,release){
  // Control the wrist in the caster's frame. The grip is constant even while
  // the chest winds up and the forearm sweeps forward.
  const drift=.013*sin(2.22*t)
  ArmL.rotation.set(-.19-.48*lift-.52*release+drift,.014-.08*lift,.178+.12*lift-.15*release,'YXZ')
  ElbowL.rotation.set(-1.17-.3*lift+1.042*release,-.02,.036,'YXZ')
  SleeveL.rotation.set(.02+.21*lift-.28*release+.018*sin(t*2.3),0,-.07*lift)
  grasp(wizard.b)
  wizard.group.getWorldQuaternion(parent)
  pose.setFromEuler(euler.set(-PI/2+.034+drift-.066*lift+.595*release,.04-.395*release,-.057+.157*release,'YXZ'))
  pose.premultiply(parent)
  hand.parent.getWorldQuaternion(parent)
  hand.quaternion.copy(parent.invert().multiply(pose))
  mesh.localToWorld(tip.set(0,centre,0))
  mesh.localToWorld(butt.set(0,-.912,0))
 }
 return {mesh,tip,butt,grip,hold:()=>grasp(wizard.b)}
}

