import {LENGTH,SECTION} from './circuit.js'
import {flags} from './obstacles.js'
// Landmarks beside and above the track, one family per section. Everything
// stays outside the rails (|x| > 4.2) or above the camera (y > 4.8).
const {PI,sin,cos,abs,floor,sign}=Math
export const ivory=0xf4e2bb,gold=0xddaa4e,teal=0x176057,stone=0xc7b897
const marble=0xeadfc8,bronze=0x9a6236,dark=0x4b3428,wood=0x7d5236,skin=0xc58a62
// Darken a colour, for the shade a prop throws on the ground.
export const shade=(hex,k=.68)=>((hex>>16&255)*k<<16)|((hex>>8&255)*k<<8)|(hex&255)*k
const arch=(box,c,x,y,d,r,thick,depth,n=7)=>{
 for(let i=0;i<n;i++){const a=PI*(i+.5)/n;box(c,x+r*cos(a),y+r*sin(a),d,thick,PI*r/n*1.16,depth,a)}
}
function temple({box,col},x,d,s){
 // Seen from the side road: steps, five columns and a gable towards the track.
 for(let i=0;i<3;i++)box(i%2?stone:marble,x,.16+i*.3,d,7.4-i*.5,.32,9.4-i*.6)
 for(let i=0;i<5;i++)col(ivory,x-s*2.7,3.05,d+(i-2)*1.85,.62,4.2,.62)
 box(stone,x+s*.4,3,d,4.4,4.2,7.6);box(marble,x,5.35,d,7,.55,9.2);box(0x8d4b3a,x,5.7,d,7.3,.16,9.5)
 for(const q of [-1,1])box(0xb4644a,x,6.65,d+q*2.32,7.2,.22,5.1,0,q*.37)
 box(gold,x-s*3.62,6.2,d,.12,.8,.8,0,PI/4)
}
function horseStatue({box,col,bush},x,d,s){
 box(stone,x,.7,d,1.5,1.4,2.7);box(ivory,x,1.45,d,1.7,.16,2.9);box(gold,x-s*.78,.8,d,.05,.5,1.6)
 bush(bronze,x,2.75,d,.75,.85,1.7);bush(bronze,x,3.5,d+.95,.42,1.15,.5,0,.5);bush(bronze,x,4.15,d+1.35,.32,.38,.75,0,-.35)
 for(const q of [-1,1]){col(bronze,x+q*.24,1.95,d-.62,.15,1.1,.15);col(bronze,x+q*.24,q>0?2.4:2,d+.72+(q>0?.35:0),.14,1,.14,0,q>0?-1:0)}
 bush(shade(bronze),x,3.75,d+.72,.16,1.1,.26,0,.5)
}
export function brazier({box,col},x,d,y=0){
 col(bronze,x,y+.62,d,.16,1.24,.16);col(shade(bronze),x,y+.06,d,.6,.12,.6);col(gold,x,y+1.32,d,.72,.26,.72);box(0x3a2620,x,y+1.44,d,.42,.05,.42)
}
// Colossal gods of the ninth section: 0 Athena, 1 Poseidon, 2 Zeus.
function colossus({box,col,bush},x,d,s,kind){
 box(stone,x,.5,d,3,1,3);box(gold,x,1.04,d,3.1,.12,3.1)
 col(marble,x,2.9,d,1.7,3.7,1.4);for(let i=-2;i<=2;i++)box(stone,x-s*.02+i*.3,2.8,d-.66,.09,3.4,.12)
 bush(marble,x,5.3,d,1.45,1.5,1.05);col(gold,x,4.55,d,1.55,.2,1.3)
 bush(marble,x,6.75,d,.72,.88,.76)
 for(const q of [-1,1]){col(marble,x+q*.95,5.35,d-.2,.36,1.5,.36,q*.5,.35);bush(marble,x+q*1.25,4.72,d-.5,.34,.34,.34)}
 const h=x+1.35
 if(kind===0){
  bush(gold,x,7.15,d,.8,.55,.84);for(let i=0;i<4;i++)box(0xa03c32,x,7.62-.1*abs(i-1),d-.42+i*.3,.13,.55,.28)
  box(gold,h,4.6,d-.6,.11,7.4,.11);box(ivory,h,8.5,d-.6,.3,.8,.08,PI/4)
  col(bronze,x-1.3,3.3,d-.85,2.1,.18,2.1,0,PI/2);col(gold,x-1.3,3.3,d-.98,.8,.1,.8,0,PI/2)
 }else{
  bush(kind===1?0xd8cfb8:marble,x,6.35,d-.32,.6,.85,.4)
  for(let i=0;i<5;i++)box(gold,x+(i-2)*.2,7.28+.08*(2-abs(i-2)),d-.05,.09,.34,.5,(2-i)*.2)
  if(kind===1){
   box(gold,h,4.6,d-.6,.12,7.2,.12);box(gold,h,8,d-.6,1.1,.12,.12)
   for(let i=-1;i<2;i++)box(gold,h+i*.5,8.55,d-.6,.12,1.1,.12)
  }else for(const [x0,y0,x1,y1,w] of [[-.3,3.7,.12,4.75,.12],[.12,4.75,-.16,5,.2],[-.16,5,.42,6.5,.16]])box(0xffe58c,h+(x0+x1)/2,(y0+y1)/2,d-.62,Math.hypot(x1-x0,y1-y0)+.08,w,.14,Math.atan2(y1-y0,x1-x0))
 }
}
export function ship({box,col},x,d,s,c){
 for(let i=0;i<3;i++)box(i%2?0x8d5a36:0x6b3f2a,x,.12+i*.42,d,2.1+i*.42,.44,7.2+i*.7)
 for(const q of [-1,1]){box(0x6b3f2a,x,.95,d+q*4.5,1.7,1.5,1.9,0,q*-.62);box(gold,x,2.05,d+q*5.2,.24,1.5,.3,0,q*.35)}
 box(gold,x-s*1.5,1.24,d,.08,.13,7.6);box(ivory,x-s*1.52,1.06,d+4.1,.09,.36,.36,0,PI/4)
 for(let i=0;i<6;i++)box(0xc59a62,x-s*2.2,.32,d-2.9+i*1.15,2.1,.07,.12,s*.42)
 col(0x5e3b28,x,4.1,d,.2,6.6,.2);box(0x5e3b28,x,6.75,d,4.4,.15,.15)
 // Three cloths of a filled sail.
 for(let i=0;i<3;i++)box(i%2?c:ivory,x,6.05-i*1.12,d+.22+.24*sin((i+.5)*PI/3),4.1,1.16,.09,0,(i-1)*-.24)
}
function lighthouse({box,col},x,d){
 box(stone,x,.7,d,4,1.4,4);for(let i=0;i<5;i++)col(i%2?0xc4543c:marble,x,2.2+i*1.6,d,2.5-i*.28,1.62,2.5-i*.28)
 box(shade(stone),x,10.1,d,2.1,.2,2.1);col(0xffe49a,x,10.8,d,.9,1.2,.9);col(0x8d3a30,x,11.7,d,1.5,.6,1.5)
}
function figure({box,col,bush},x,y,d,robe){
 col(robe,x,y+.55,d,.78,1.1,.66);bush(robe,x,y+1.12,d,.66,.52,.5);bush(skin,x,y+1.62,d,.36,.42,.38)
 for(const q of [-1,1])col(robe,x+q*.4,y+.95,d-.16,.2,.62,.2,q*.35,.5)
}
// The King and the Wizard sit low behind the finish line, eye to eye with the
// runners who come towards them. The tip of the staff is where the light starts.
export const seat={y:1.24,d:LENGTH+6,tip:[1.78,3.86,LENGTH+5.7]}
export function royalBox(P){
 const {box,col,bush}=P,{y,d}=seat,king=-.86
 // Steps with a carpet lead up to a platform of stone.
 for(let i=0;i<4;i++){box(i%2?0xd9c79f:ivory,0,.13+i*.13,d-2.7+i*.34,2.5,.26+i*.26,.36);box(0x8f2f33,0,.27+i*.26,d-2.7+i*.34,1.3,.02,.37)}
 box(stone,0,.55,d,5.5,1.1,2.7);box(ivory,0,1.13,d,5.7,.1,2.9);box(0x7c2a2f,0,y-.03,d,4.9,.06,2.4)
 for(const q of [-1,1]){
  for(let i=0;i<4;i++)box(gold,q*(1.55+i*.34),.62,d-1.38,.2,.2,.05,PI/4)
  for(let i=0;i<4;i++)col(ivory,q*(1.42+i*.42),y+.3,d-1.2,.13,.5,.13)
  box(gold,q*2.05,y+.58,d-1.2,1.5,.09,.17)
  for(const e of [-1.05,1.05]){col(gold,q*2.6,y+1.62,d+e,.12,3.2,.12)}
  brazier(P,q*3.3,d-1.1,.3)
 }
 box(0x8f2f33,0,y+3.3,d,5.7,.18,2.7,0);box(0xa93b3a,0,y+3.58,d,4.3,.42,1.9);bush(gold,0,y+3.98,d,.34,.4,.34)
 for(let i=0;i<13;i++)box(i%2?gold:0x8f2f33,-2.64+i*.44,y+3.06,d-1.36,.42,.38,.07)
 // Throne.
 box(0x6a1f28,king,y+1.35,d+.48,1.2,2.4,.18);box(gold,king,y+2.6,d+.48,1.3,.16,.24);bush(gold,king,y+2.8,d+.48,.3,.3,.24)
}
// Seen from the track. After the race the real bodies take their places.
export const places={king:[-.86,seat.y,seat.d-.12],wizard:[1.18,seat.y,seat.d]}
export function hosts(P){
 const {box,col,bush}=P,{y,d}=seat,king=places.king[0],wizard=places.wizard[0]
 figure(P,king,y,d,0x7a3f86);box(ivory,king,y+.75,d-.36,.2,1,.06);bush(0xf1e8d6,king,y+1.2,d-.2,.36,.52,.24);for(const q of [-1,1]){box(0x2a1c18,king+q*.085,y+1.66,d-.215,.05,.055,.04);box(0xf1e8d6,king+q*.09,y+1.72,d-.22,.1,.03,.04)}
 col(gold,king,y+1.87,d,.46,.14,.46);for(let i=0;i<5;i++)box(gold,king+.2*sin(i*1.257),y+2.01,d-.2*cos(i*1.257),.09,.26,.09)
 // Wizard with a pointed hat and the staff that does all the harm.
 figure(P,wizard,y,d,0x274b78);bush(0xe9ecec,wizard,y+1.1,d-.2,.32,.7,.2);for(const q of [-1,1])box(0x1d2430,wizard+q*.085,y+1.65,d-.215,.05,.05,.04)
 col(0x1c355a,wizard,y+1.82,d,.86,.07,.86);for(let i=0;i<4;i++)col(0x274b78,wizard+i*i*.022,y+1.98+i*.24,d,.44-i*.105,.27,.44-i*.105)
 box(0x6b4a2c,seat.tip[0],y+1.2,d-.3,.08,2.4,.08);bush(0x9ff3e4,...seat.tip,.34,.4,.34)
}
// Entrance of a section, tall enough for the camera to pass below.
export function gateway({box,col,bush},d,zone){
 const c=flags[zone],w=5
 for(const s of [-1,1]){
  box(stone,s*w,.5,d,1.3,1,1.3);box(ivory,s*w,1.06,d,1.44,.14,1.44)
  if(zone===2){for(let i=0;i<5;i++)bush(i%2?0x6b4a33:0x5a3d2a,s*(w+.14*sin(i*3)),1.4+i*.95,d,1.02,1.1,.98,i)}
  else if(zone===6){for(let i=0;i<5;i++)bush(i%2?0xb0664a:0x96533e,s*(w+.1*sin(i*5)),1.3+i,d,1.2,1.15,1.25,i*.7)}
  else if(zone===7){box(0x8d5a44,s*w,3.1,d,.95,4.1,.95);for(let i=0;i<4;i++)box(gold,s*w,1.6+i,d,1.02,.12,1.02)}
  else{col(zone===5?0xe8e2d2:ivory,s*w,3.2,d,.86,4.2,.86);if(zone===5)for(let i=0;i<3;i++)col(c,s*w,1.9+i*1.3,d,.9,.5,.9)}
  box(ivory,s*w,5.36,d,1.36,.28,1.36)
  box(c,s*4.32,3.6,d-.06,.1,2.2,.92);box(gold,s*4.3,2.52,d-.06,.12,.1,.98);box(gold,s*4.26,3.7,d-.06,.08,.46,.46,0,PI/4)
 }
 box(c,0,5.85,d,11.4,.74,.8);box(gold,0,6.27,d,11.8,.12,1);box(gold,0,5.46,d,11.4,.08,.86)
 for(let i=-4;i<=4;i++)box(i%2?ivory:gold,i*1.18,5.86,d-.42,.36,.36,.07,PI/4)
 if(zone===2)for(let i=-5;i<=5;i++)bush(i%2?0x53783f:0x3c6236,i*1.05,6.35+.2*cos(i),d,1.05,.8,1.2)
 else if(zone===5||zone===3)for(const s of [-1,1])bush(gold,s*w,6.8,d,.6,.75,.6)
 else for(const s of [-1,1])brazier({box,col},s*w,d,6.3)
}
// Static set pieces of one two-metre slice of one side.
export function dress(P,d,s,zone,rand,soft,ground){
 const {box,col,bush}=P,n=d-zone*SECTION,color=flags[zone]
 // Sun from the upper left: props on the left reach across the edge of the track.
 const cast=(w,reach)=>{if(s<0&&soft)box(shade(ground,.74),-4+reach/2,0,d+1.1,reach,.005,w,0,0,.36)}
 const tree=(x,h,round,a,b)=>{
  col(0x5f432f,x,.9,d,.34,1.9,.34)
  if(round){bush(a,x,h*.62+1,d,3.4,h*.6,3.3);bush(b,x-s*.9,h*.5+.9,d+.9,2.2,h*.42,2.3);bush(b,x+.5,h*.86+1,d-.5,2,h*.36,2)}
  else{bush(a,x,h*.42+.8,d,1.75,h*.72,1.75);bush(b,x,h*.8+.9,d,1.15,h*.62,1.15)}
 }
 const shrub=(x,c)=>{bush(c,x,.36,d,1.2,1.1,1.5);if(!soft)bush(shade(c,1.18),x+s*.7,.3,d+.9,1,.9,1.2)}
 if(zone===0){
  if(n%4===0){tree(s*(6.9+rand()*2.4),4+rand()*3.4,false,rand()>.5?0x31583d:0x24503d,0x3d6b48);shrub(s*5.3,0x55743f);if(!soft)bush(0x2c4f3a,s*(11.5+rand()*3),2,d+2,4,6,3.5)}
  if((n+4)%14===0)column(P,s,d,false,cast,soft)
  if(n%56===(s>0?28:0))horseStatue(P,s*5.55,d+2,s)
  if(n%56===(s>0?4:32)&&!soft)temple(P,s*17,d,s)
 }else if(zone===1){
  if(n%4===0){
   for(let i=0;i<(soft?2:4);i++)box(i%2?0xd9a640:0xe8bd58,s*(6.6+i*2.2),.32,d+1,1.5,.62,4)
   if(!soft)for(let i=0;i<4;i++)box(0xf3d27a,s*(6.2+i*2.2+rand()),.72,d+rand()*3,.12,.5,.12,.2-rand()*.4)
   shrub(s*5.05,0x7d8f43)
  }
  if(n%6===0&&n%32>4)for(let i=0;i<3;i++)col(i===2?0xf4c765:0xd69b39,s*(5.7+(i%2)*.1),.5+(i===2?.86:0),d+(i-1)*(i===2?0:1.1),.95,1.1,.95,PI/2)
  if(n%48===(s>0?12:36))barn(P,s*10.4,d,s)
  if(n%64===(s>0?44:12)){for(let i=0;i<4;i++)col(i%2?marble:0xd9c7a2,s*9.4,1+i*1.7,d,2.8-i*.42,1.74,2.8-i*.42);col(0x9a4c38,s*9.4,7.4,d,1.6,.9,1.6)}
  if(n%20===10)tree(s*7.4,4.6,true,0x7c9246,0x91a850)
 }else if(zone===2){
  if(n%4===0){
   const x=s*(5.75+rand()*.6),h=7+rand()*1.6
   col(rand()>.5?0x55402f:0x6a4c36,x,h/2,d,.72,h,.7,s*.05);for(let i=0;i<2;i++)box(0x55402f,x+s*(.45-i*.5),.24,d+.4-i*.8,.9,.26,.3,s*(i?.4:-.4))
   bush(0x3f6a37,x,h,d,3.6,2.2,3.6);bush(0x5b8140,x-s*2.3,h+.35,d+1,2.7,1.5,2.9)
   if(!soft){bush(0x75994d,x-s*4.1,h+.9,d-.6,2.3,1.1,2.5);box(0x4c382a,x-s*1.4,h-.5,d,3.2,.2,.24,s*-.32);bush(0x2c4d30,s*(9.6+rand()*3),3,d+2,4.4,5.5,4)}
   shrub(s*5.1,rand()>.5?0x4a7038:0x64843f);cast(.5,1.1)
  }
  if(!soft&&n%12===6)for(let i=0;i<3;i++){const x=s*(4.55+i*.24),z=d+i*.45;col(0xf1e3c6,x,.14+i*.05,z,.09,.26+i*.1,.09);bush(i%2?0xe08a4c:0xc8453a,x,.31+i*.1,z,.3,.2,.3)}
 }else if(zone===3){
  if((n+4)%14===0){column(P,s,d,true,cast,soft)}
  if((n+4)%28===0){
   // Water leaves the channel here. The falling sheets are moved by life.js.
   box(stone,s*7.6,5.5,d,2.6,.4,1.6);bush(0xdff5ee,s*8.6,.1,d,2.1,.5,1.9)
   if(!soft)for(let i=0;i<4;i++)bush(i%2?0x7d9c84:0x94a88c,s*(10+i*.6),1+i*1.2,d,2.6,2.2,3)
  }
  if((n+4)%28===0&&s>0){
   box(stone,0,6.3,d,12.6,.5,1.7);box(marble,0,6.62,d,12.9,.16,1.9)
   for(const x of [-3.55,0,3.55])arch(box,ivory,x,6.75,d,1.35,.36,1.3,5)
   box(stone,0,8.45,d,12.4,.42,1.5);box(0x57b3b8,0,8.7,d,12,.06,.9)
  }
  if(!soft&&n%10===2)for(let i=0;i<3;i++)bush(i%2?0x5f8f66:0x79a86f,s*(4.9+i*.4),.08,d+i*.5,.5,.12,.5)
 }else if(zone===4){
  if((n+4)%14===0){
   column(P,s,d,true,cast,soft)
   if(s>0){box(stone,0,6.2,d,12.2,.5,1);box(gold,0,5.93,d,12,.07,1.05);if(soft){for(let i=-3;i<=3;i+=2)box(0x7d3f63,i*1.05,5.5,d-.1,1.1,.95,.06);for(let i=-3;i<=3;i+=2)box(gold,i*1.05,4.99,d-.1,1.14,.08,.09)}else for(let i=-3;i<=3;i+=2)P.cloth(0x7d3f63,i*1.05,5.98,d-.1,1.1,1.15,.55,-PI/2)}
  }
  if((n+11)%28===0){box(stone,s*5.6,.55,d,1.1,1.1,1.1);col(marble,s*5.6,2,d,.66,1.9,.6);bush(marble,s*5.6,3.05,d,.8,.75,.6);bush(marble,s*5.6,3.75,d,.36,.46,.38);for(const q of [-1,1])col(marble,s*5.6+q*.4,2.9,d-.15,.2,.95,.2,q*.4,.5)}
  if((n+11)%28===14)brazier(P,s*5.3,d)
  if(n%4===0){for(let i=0;i<3;i++)box(i%2?stone:marble,s*(7.4+i*1),.25+i*.32,d+1,1.1,.5+i*.64,4);if(!soft)bush(0x4b7350,s*11.6,2.6,d,2.4,3.6,2.4)}
 }else if(zone===5){
  if(n%2===0)box(n%4?0x8a6242:0x9b704b,s*5.05,-.02,d,1.7,.09,1.84)
  if(n%6===0)col(0x5b3f2d,s*5.95,.1,d,.2,.9,.2)
  if(soft&&n%32===(s>0?8:24))ship(P,s*9.4,d,s,color)
  if(n%16===4){for(let i=0;i<3;i++)col(i%2?0x9b6a42:0xb07a4c,s*(4.95+(i===2?.2:i*.62)),i===2?1.1:.42,d+(i===2?0:i*.2),.6,.76,.6);box(0xc89a5c,s*5.3,.35,d+1.6,.85,.7,.85);box(ivory,s*5.3,.72,d+1.6,.9,.05,.9)}
  if(n===64&&s>0)lighthouse(P,s*14,d)
  if(n%32===(s>0?24:8)){box(0x6b4630,s*5.5,2.5,d,.3,5,.3);box(0x7d5236,s*4.9,5.05,d,3.4,.24,.26,s*-.12);box(0x3d2c22,s*4.45,4.3,d,.04,1.3,.04);box(0xb9854e,s*4.62,3.45,d,.62,.62,.7);box(gold,s*4.62,3.45,d,.66,.09,.74)}
 }else if(zone===6){
  if(n%4===0){
   const strata=[0x8c4b3b,0xa95d42,0xc27a50,0xb4674a,0xd19a69],near=6.9+rand()*.6,tall=soft?3:5
   for(let i=0;i<tall;i++)bush(strata[(i+(n>>2))%5],s*(near+i*.36+rand()*.5),.9+i*1.95,d+rand(),3.6,2.3,4.7,0,0,rand()*.5-.25)
   if(!soft)bush(0x7a4236,s*(10.5+rand()),5.5,d+2,5,11,5)
   bush(0xcf9364,s*5.1,.24,d,1.5,.7,2.4)
   if(rand()>.6)bush(0x7d8048,s*5,.55,d+1.4,.6,.6,.6)
  }
  if(n%64===36&&s>0){for(let i=-4;i<=4;i++)bush(i%2?0xa95d42:0xc27a50,i*1.45,7.9-.085*i*i,d,2.3,1.7,3.2,i)}
  if(n%64===4&&s>0){
   for(let i=-9;i<=9;i++){const y=6.1+.021*i*i;box(i%2?0x8a5e3b:0x9f7048,i*.62,y,d,.54,.09,1.3);if(i%3===0)for(const q of [-1,1])box(0xd8bf8c,i*.62,y+.42,d+q*.62,.05,.85,.05)}
   for(let i=-9;i<9;i++)for(const q of [-1,1])box(0xd8bf8c,(i+.5)*.62,6.95+.021*(i+.5)**2,d+q*.62,.66,.05,.05,.042*(i+.5)*.62)
  }
 }else if(zone===7){
  if(n%8===0){box(0x6d4a3a,s*5.75,.55,d,1.1,1.1,1.5);box(0x8a5c43,s*5.75,1.16,d,1.24,.14,1.64);box(0x644639,s*5.75,2.05,d,.34,1.9,.34)}
  if(n%32===(s>0?4:20)){
   // Brick works with a chimney.
   box(0x9c5a43,s*10.2,2.1,d,5,4.2,6.4);box(0x6d3d30,s*10.2,4.3,d,5.4,.22,6.8);for(const q of [-1,1])box(0x7d4636,s*10.2+q*1.35,4.95,d,3.1,.2,6.9,-q*.46)
   for(let i=0;i<3;i++){box(0xffcf73,s*7.66,2.3,d-2+i*2,.08,1.1,.9);box(0x53352b,s*7.62,2.3,d-2+i*2,.1,.08,.95);box(0x53352b,s*7.62,2.3,d-2+i*2,.1,1.15,.08)}
   col(0x8a4c3b,s*11.4,6,d+2,1,5,1);col(0x53352b,s*11.4,8.4,d+2,1.2,.3,1.2)
  }
  if(n%32===(s>0?20:4)&&!soft){box(0x6d4a3a,s*9,.4,d,4,.8,5);for(let i=0;i<4;i++)col(i%2?0xb8743f:0x8d5a34,s*(8.2+(i%2)*1.5),1.6,d-1.4+(i>>1)*2.6,1.3,1.7,1.3)}
  if(n%4===0&&!soft){bush(0x5d6a3d,s*5,.2,d+2,.9,.6,1.6);box(0xb98a55,s*4.5,5.35,d,.09,.09,4.1)}
  if(n%16===0)box(0x5c4031,s*4.5,2.7,d,.17,5.4,.17)
 }else if(zone===8){
  if((n+4)%14===0)column(P,s,d,false,cast,soft)
  if(n%32===(s>0?8:24))colossus(P,s*7.9,d,s,((n/32|0)*2+(s>0?1:0))%3)
  if(n%16===(s>0?2:10))brazier(P,s*5.2,d)
  if(n%4===0){tree(s*(9.8+rand()*2.2),5+rand()*3,false,0x34436a,0x45588a);shrub(s*5.2,0x4b5c74)}
 }
}
function barn({box,col},x,d,s){
 box(0xa9473a,x,1.7,d,4.6,3.4,6);box(ivory,x-s*2.33,1.2,d,.08,2.3,1.9);box(0x7c332b,x-s*2.37,1.2,d,.08,2.1,1.7)
 for(const q of [-1,1])box(ivory,x-s*2.42,1.2,d,.05,2.4,.13,0,q*.66)
 for(const q of [-1,1])box(0x6f4a3a,x,4.25,d+q*1.62,5.2,.2,3.85,0,q*.5)
 box(0xa9473a,x,3.85,d,4.5,1.1,2.7);col(0xd9b25c,x-s*2.36,3.9,d,.75,.1,.75,PI/2)
}
function column({box,col},s,d,roof,cast,soft){
 const x=5.72*s
 cast?.(.9,2.4)
 box(stone,x,.4,d,1.3,.8,1.3);box(marble,x,.86,d,1.12,.12,1.12);col(ivory,x,2.86,d,.86,4.1,.86)
 if(soft)for(let i=0;i<5;i++)box(shade(ivory,.86),x+.41*cos(i*.62-2.8)*1.02,2.86,d+.41*sin(i*.62-2.8)*1.02,.05,3.8,.05)
 for(const y of [.99,4.95,5.27])box(y>5?ivory:stone,x,y,d,1.25,.22,1.25)
 col(gold,x,4.72,d,.96,.13,.96)
 if(roof){box(stone,x,5.71,d,1.14,.7,14);box(gold,x-s*.6,5.98,d,.07,.1,14)}
}
