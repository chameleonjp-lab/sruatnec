import {SPACING as S,xAt,offset,height,pools,jumpTiles} from './circuit.js'
// Reusable pieces, built in race coordinates. The decorated front faces look
// towards the start. A crossed seal always means impassable, even on stone.
const {PI,sin,cos,abs,max,min}=Math
const ivory=0xffebbd,white=0xfff6dc,stone=0xcab99e,shade=0x967e63,bronze=0xab6435,wood=0x8c5132,bark=0x533829
const red=0xb8392b,teal=0x175754,navy=0x254460,gold=0xf8be4c,hay=0xe2a642,leaf=0x487538,moss=0x73964c,grape=0x78496c
export const flags=[teal,0xab5137,0x33613e,0x1c718c,0x885145,0x244f71,0xa54630,0x774264,0x423972,0x006458]
// Obstacles whose walls move across the lanes, and the jumps that only change in
// height or place.
export const slides=new Set([53,56,71,74,80,84,95,97,99])
const low='JHFB'
export const wheels=new Set([56,57,71,74,76,78,79,80])
const floor=[0x7c5236,0x7a5530,0x674b33,0x87663f,0x7c5b44,0x775135,0x74442f,0x704a31,0x816247,0x774f33]
const spans=new Set([20,24,28,30,37,40,46,49,50,54,59,67,72,77,82,83,85,89,90,92,94,97,99,100])
export function obstacle(P,o,t=0){
 const {d,id,section}=o,flag=flags[section]
 // Everything a mechanism lifts or sinks is drawn at this height.
 let lift=0
 const box=(c,x,y,...a)=>P.box(c,x,y+lift,...a),col=(c,x,y,...a)=>P.col(c,x,y+lift,...a),bush=(c,x,y,...a)=>P.bush(c,x,y+lift,...a),ring=(c,x,y,...a)=>P.ring(c,x,y+lift,...a)
 const first=o.states[0],second=o.states[1]||first
 const beam=(c,x,y,z,w,h=.12,a=0)=>col(c,x,y,z,h,w,h,PI/2+a)
 const disc=(c,x,y,z,w,depth,rot=0)=>col(c,x,y,z,w,depth,w,rot,PI/2)
 const braces=(c,x,y,z,w,h)=>{
  for(let s of [-1,1])box(c,x,y,z,.085,h,.047,s*w)
 }
 const splash=(x,z,w,h,deep)=>{
  box(deep?0x2387a3:0x70bcb1,x,.022,z,w,.036,h)
  for(let s of [-1,1])box(deep?ivory:0xc9e4cd,x,.036,z+s*(h*.5-.035),w,.05,.065)
  for(let j=0;j<5;j++)box(j%2?0xd3f5e5:0x9ed9ce,x+sin(j*31+x)*w*.29,.049,z+(j-2)*h*.14,w*(.1+.025*j),.01,.025)
 }
 const wheel=(x,y,z,w,a,c=wood)=>{
  ring(c,x,y,z,w,w,w)
  for(let i=0;i<4;i++)box(wood,x,y,z,w*.82,.066,.074,i*PI/4+a)
  disc(gold,x,y,z-.05,w*.23,.16)
 }
 const laurel=(x,y,z,w,c)=>{
  ring(c,x,y,z,w,w,w)
  for(let i=0;i<12;i++){
   const a=PI*2*i/12
   bush(i%2?moss:leaf,x+w*.47*cos(a),y+w*.47*sin(a),z-.07,w*.18,w*.30,.12,a+.43)
  }
 }
 const crate=(x,z,h,w,c=bronze,dep=.29,base=0)=>{
  box(c,x,base+h/2,z,w,h,dep)
  for(let s of [-1,1]){
   box(wood,x+s*w*.423,base+h/2,z-dep/2,.081,h,.04)
   box(ivory,x,base+h/2+s*(h*.5-.036),z-dep/2,w,.054,.043)
  }
  box(wood,x,base+h/2,z-dep*.5-.01,Math.hypot(h*.86,w*.88),.074,.042,Math.atan2(h,w))
 }
 const plinth=(x,z,h,c,w=1.18)=>{
  box(c,x,h*.48,z,w*.93,h*.89,.28)
  box(shade,x,.062,z,w,.12,.32)
  box(ivory,x,h-.051,z,w,.1,.31)
  if(h>.36)box(gold,x,h-.149,z,w*.96,.04,.31)
 }
 const hedge=(x,z,h)=>{
  box(wood,x,.121,z,S,.23,.32)
  box(0x355d32,x,h*.5,z,S,h*.78,.29)
  for(let j=-2;j<=2;j++)bush((j+id)%2?leaf:moss,x+j*.247,h-.132,z,.34,.28+.063*sin(j*78+x),.48)
 }
 function rail(x,z,h,c=red,angle=0,base=0){
  for(let j=-1;j<=1;j++)box((j+Math.round(x/S+2.5))%2?ivory:c,x+j*S/3,h-.064+sin(angle)*j*S/3,z,S/3+.002,.123,.137,angle)
  if(h>.41&&base===0)box(c,x,h*.43,z,S,.087,.11,angle*.42)
  for(let s of [-1,1])box(teal,x+s*(S*.5-.025),h*.5,z,.052,h,.156)
 }
 function triumph(x,z,k){
  // A gold profile above each pillar of the last gate, one human, one horse.
  col(white,x,1.55,z,.63,2.97,.63)
  for(let y of [.14,.43,2.73,3.02])box(y===2.73?gold:ivory,x,y,z,.96,.20,.62)
  bush(gold,x,3.39,z,.57,.78,.49)
  bush(gold,x,3.93,z,.4,.46,.42)
  if(k){
   bush(gold,x-.18,3.87,z,.64,.35,.36,.55)
   for(let s of [-1,1])bush(gold,x+s*.109,4.17,z,.10,.27,.11,.19*s)
  }else for(let s of [-1,1])box(gold,x+s*.27,3.53,z,.094,.53,.15,s*.68)
 }
 function wall(x,l,z,u){
  if(id===100)triumph(x,z,l>2)
  else if(id===53){
   // An anchor on its chain, dragged sideways by the winch.
   box(navy,x,.95,z,.27,1.75,.27);box(gold,x,1.64,z,1.08,.19,.24);ring(gold,x,1.98,z,.5,.5,.6)
   for(let s of [-1,1]){box(navy,x+s*.33,.3,z,.72,.25,.27,s*.62);box(gold,x+s*.56,.52,z,.24,.24,.3,PI/4)}
   for(let i=0;i<4;i++)ring(i%2?bronze:navy,x,2.25+i*.27,z,.3,.38,.5,0,i%2?PI/2:0)
  }else if(id===56){
   crate(x,z,.7,1.1,bronze,.44,.42);crate(x,z,.52,.86,wood,.4,1.12)
   for(let s of [-1,1])wheel(x+s*.32,.3,z-.24,.6,-u*PI*2)
  }  if(id===74){
   disc(0x887866,x,.83,z,1.65,.38)
   ring(stone,x,.83,z-.21,1.33,1.33,.86);disc(shade,x,.83,z-.27,.4,.1)
  }else if(id===84||id===99){
   disc(id===84?bronze:gold,x,.94,z,1.26,.27)
   ring(gold,x,.94,z-.13,1.20,1.20,.98)
   box(navy,x,.28,z,.92,.54,.27)
  }else if(id===6||id===13){
   for(let i=0;i<3;i++){
    box(i%2?hay:0xf4ca68,x,.27+.51*i,z,1.2,.514,.43)
    for(let s of [-1,1])box(wood,x+s*.31,.27+.51*i,z,.077,.518,.445)
   }
  }else if(id===16||id===23||id===30){
   col(wood,x,.86,z,1.01,1.72,.53)
   col(0xd29a58,x,1.73,z,1,.05,.50)
   for(let j=-2;j<3;j++)box(bark,x+.177*j,.76,z-.249,.052,1.45,.045)
   if(id===30)for(let s of [-1,1])box(wood,x+.34*s,1.75,z,.20,.99,.3,-s*.65)
  }else if(id===57||id===58){
   col(wood,x,.78,z,.94,1.56,.58)
   for(let y of [.18,.53,1.24,1.51])col(id===57?navy:ivory,x,y,z,.99,.094,.61)
  }else if(id===15||id===19||id===71||id===97){
   for(let j=0;j<5;j++)box(j%2?wood:bronze,x+(j-2)*.24,.84,z,.223,1.66,.19)
   for(let y of [.27,1.39])box(bark,x,y,z-.14,1.21,.125,.13)
   if(id===71)for(let s of [-1,1])wheel(x+s*.36,.19,z-.16,.35,u*PI)
  }else if(id===3||id===40||id===73||id===80||id===88){
   box(id===3?red:flag,x,.8,z,1.22,1.6,.37)
   for(let y of [.095,1.52])box(gold,x,y,z,1.235,.13,.388)
   if(id===80)wheel(x,1.52,z-.16,.96,u*PI)
  }else if(id===29||id===54||id===60||id===78){
   for(let j=0;j<2;j++)crate(x,z,.804,1.19,j===0?wood:bronze,.4,j*.814)
  }else if(section===6||id===42||id===95){
   box(shade,x,.58,z,1.13,1.15,.29)
   for(let n=0;n<4;n++)bush(n%2?stone:shade,x+.136*cos(n*17),.28+n*.398,z,1.06,.84,.69,n*.64)
  }else if(id===36||id===89||id===87){
   plinth(x,z,1.15,stone)
   if(id===36){
    for(let j=-1;j<=1;j++)col(0x81dce4,x+j*.27,1.48,z,.13,1.12-.19*abs(j),.13,-.38*j)
    bush(white,x,2.01,z,.23,.37,.2)
   }else if(id===89){
    bush(0x34437d,x,1.55-u*.71,z,1.12,1.12,1.1)
    ring(gold,x,1.55-u*.71,z,1.36,1.36,1.28,.52,0,.78)
   }else box(navy,x,1.39,z,1.22,.56,.44)
  }else{
   const h=id===9||id===43||id===50||id===85?2.55:1.71
   col(id===27||id===14?wood:stone,x,h/2,z,.89,h,.42)
   for(let y of [.15,h-.11])box(ivory,x,y,z,1.17,.21,.47)
   box(gold,x,h-.283,z,1.03,.083,.46)
   if(id===81||id===94)box(gold,x,2.03,z,.47,.47,.29,PI/4)
  }
  // X is inlaid on the side facing the approach, outside the solid.
  box(0x982b22,x,.94,z-.331,.666,.666,.06,PI/4)
  braces(white,x,.94,z-.385,.785,.69)
 }
 function overhead(x,l,z,y){
  const c=id===59?0xef984c:section===2?wood:flag
  for(let s of [-1,1]){
   col(id===28?moss:section===2?bark:shade,x+s*.596,y*.5,z,.075,y,.105)
   box(gold,x+s*.596,y-.083,z,.123,.151,.142)
  }
  const h=id===54?.66:.274
  if(id===54)crate(x,z,h,1.19,wood,.38,y)
  else box(c,x,y+h*.5,z,1.24,h,.38)
  box(0x87dfca,x,y+.046,z-.20,1.24,.092,.045)
  if(id===24||id===28||id===30){
   for(let j=0;j<5;j++)bush(j%2?moss:leaf,x+(j-2)*.25,y+.27+.05*sin(j*3.1+x),z,.39,.43,.58,j*.393)
  }else if(id===37||id===67||id===90){
   for(let j=-2;j<=2;j++)box(ivory,x+.54*sin(j*.51),y+.16+.39*cos(j*.51),z,.335,.31,.38,j*-.51)
   if(id===90)for(let s of [-1,1])bush(gold,x+s*.36,y+.49,z-.26,.18,.14,.11)
  }else if(id===59||id===20)for(let j=0;j<5;j++)box(j%2?ivory:c,x+(j-2)*.248,y+.246,z,.247,.076,.75,0,-.21)
  else if(id===83)for(let s of [-1,1])box(gold,x+s*.3,y+.39,z,.142,.56,.19,s*.68)
  else if(id===99||id===100)laurel(x,y+.53,z-.09,.92,gold)
  else if(id===92)box(gold,x,y+.44,z,.18,.42,.19)
  else box(gold,x,y+.18,z-.212,.19,.19,.06,PI/4)
 }

 function hurdle(k,x,l,z,h){
  const w=S-.038
  if(k==='S'){
   if(id===52||id===68||id===95||id===86){
    box(id===95?hay:shade,x,.02,z,1.22,.028,1.24)
    for(let j=-3;j<=3;j++)bush(j%2?stone:ivory,x+sin(j*8)*.43,.045,z+j*.16,.21,.09,.13)
    if(id===52||id===86)for(let j=-2;j<=2;j++)box(ivory,x+j*.21,.058,z,.035,.028,1.1)
   }else splash(x,z,1.22,1.26,false)
   return
  }
  if(k==='W'){
   if(pools.has(id)){
    splash(x,z,1.23,1.21,true)
    if(id===8)rail(x,z,.60)
    if(id===26)beam(wood,x,.45,z,1.24,.28)
    if(id===69)for(let s of [-1,1])box(bark,x+s*.42,.056,z,.045,.04,1.18)
   }else if(id===7||id===12){
    for(let s of [-1,1])rail(x,z+s*.47,.53,id===12?gold:red)
   }else if(id===17||id===57){
    beam(id===17?hay:wood,x,.186,z,1.19,.35)
    for(let s of [-1,1])beam(id===17?wood:navy,x+s*.42,.186,z,.06,.375)
    for(let s of [-1,1])box(id===17?hay:wood,x,.083,z+s*.366,1.14,.146,.42)
   }else if(id===14||id===36||id===98){
    splash(x,z,1.20,1.16,true)
    for(let s of [-1,1]){
     box(id===14?wood:stone,x,.18,z+s*.535,1.2,.36,.115)
     box(id===14?bronze:ivory,x+.55*s,.18,z,.099,.36,1.11)
    }
   }else{
    const load=section===5||id===29||id===78
    const n=id===63||id===70?5:3
    for(let j=0;j<n;j++){
     const y=load?.34:id===44?.1+.093*j:.36-.052*((j+id)%3)
     box(load?wood:stone,x,y/2,z+1.2*((j+.5)/n-.5),1.203,y,1.2/n-.015)
    }
    for(let s of [-1,1])box(load?gold:ivory,x+.461*s,.356,z,.071,.019,1.16)
    if(id===91)ring(gold,x,.36,z,.62,.62,.42,0,PI/2)
   }
   return
  }
  if(id===2||id===25)hedge(x,z,h)
  else if(id===5){
   // Two continuous crossed poles, with the low point at the middle seam.
   for(let q of [-1,1])for(let j=-1;j<=1;j++){
    const a=x+j*S/3
    box((j+l)%2?ivory:red,a,.493+q*a*.114,z+q*.061,S/3+.004,.103,.086,q*.114)
   }
  }
  else if(id===13){
   box(hay,x,.305,z,1.18,.61,.31)
   for(let s of [-1,1])box(wood,x+s*.36,.315,z,.074,.637,.322)
  }else if(id===16||id===21||id===22||id===23||id===26||id===29||id===30||id===11){
   if(id===23){
    for(let j=-1;j<=1;j++){
     col(wood,x+j*.37,h*.45,z,.35,h*.9,.3)
     col(0xe1a768,x+j*.37,h*.935,z,.34,.076,.30)
    }
   }else{
    const n=id===16?3:id===21?2:1
    for(let i=0;i<n;i++)beam(i%2?bronze:wood,x,h-.102-i*.194,z,1.205,.202,id===21?(l%2?-.132:.132):0)
    for(let s of [-1,1])box(bark,x+s*.511,h*.45,z,.093,h*.90,.154)
   }
  }else if(id===18||id===44){
   box(id===18?wood:stone,x,h*.32,z,w,h*.64,.29)
   for(let s of [-1,1])box(id===18?red:ivory,x+s*.291,h-.163,z,.678,.107,.35,-s*.398)
  }else if(id===34||id===39||id===69){
   splash(x,z,1.22,.31,true)
   for(let s of [-1,1])box(wood,x+s*.52,h*.5,z,.136,h,.23)
   box(ivory,x,h-.05,z,S,.096,.099)
  }else if(id===47||id===51||id===52||id===57||id===58||id===86){
   const c=id===47?stone:id===51?bronze:id===86?grape:wood
   const n=id===52?4:3
   for(let j=0;j<n;j++){
    const xx=x+1.17*((j+.5)/n-.5)
    col(c,xx,h*.467,z,.334,h*.89,.275)
    col(j%2?gold:ivory,xx,h*.89,z,.302,.088,.273)
   }
   if(id===51||id===86)ring(gold,x,.32,z-.166,.496,.496,.47)
  }else if(id===53||id===55||id===56||id===59||id===60||id===78){
   crate(x,z,h,w,id===55?0x8acfd3:bronze)
   if(id===56)for(let s of [-1,1])wheel(x+.35*s,.263,z-.141,.51,.42)
  }else if(section===4||section===6||id===75||id===87||id===88||id===89||id===91||id===96||id===97||id===98){
   if(section===6){
    for(let j=0;j<4;j++)box(j%2?shade:0xb97445,x,h*(.125+j*.25),z,1.22-j*.09,h*.253,.3)
    box(ivory,x,h-.025,z,.916,.059,.31)
   }else plinth(x,z,h,id===89?grape:stone,w)
   if(id===91)for(let s of [-1,1])bush(wood,x+s*.19,h,z,.165,.03,.37)
   if(id===88)braces(gold,x,.31,z-.174,.77,.55)
   if(id===96)for(let j=-1;j<=1;j++)box(ivory,x+.22*j,.31,z-.145,.17,.43-.07*j,.1,.55)
  }else{
   rail(x,z,h,section<2?red:flag)
   if(id===82||id===92||id===99||id===100)box(gold,x,h-.11,z-.097,.199,.199,.057,PI/4)
   if(id===77)beam(wood,x,.38,z,.59,.28)
  }
 }
 // Contact shade, so that nothing seems to hover above the track.
 if(P.turning)for(let l=0;l<6;l++){
  const k=second[l]===first[l]||t>.5?second[l]:first[l]
  if(k==='.'||k==='S'||k==='W'&&pools.has(id))continue
  const deep=k==='X'?1.05:k==='W'?1.5:k==='U'?.5:.72
  box(floor[section],xAt(l)+.07,.0055,d+offset(k)+.17,1.27,.005,deep)
 }
 // One lane in one of its stops, at its actual impact distance.
 const put=(k,x,l,z,h=height[k],u=t)=>{
  if(k==='X')wall(x,l,z,u)
  else if(k==='U')overhead(x,l,z,1.94)
  else if(k!=='.')hurdle(k,x,l,z,h)
 }
 // Between two stops, walls of some mechanisms travel sideways in one piece.
 // All else goes the way it came: gates and loads up, the rest into the
 // ground. A mechanism is at rest before the first runner gets a cue.
 const pairs=[]
 if(slides.has(id)){
  const go=[],come=[]
  for(let l=0;l<6;l++)if(first[l]!==second[l]){if(first[l]==='X')go.push(l);if(second[l]==='X')come.push(l)}
  go.forEach((l,i)=>pairs.push([l,come[i]]))
  for(const [l,m] of pairs)wall(xAt(l)+(xAt(m)-xAt(l))*t,l,d,t)
 }
 const away=(k,u)=>k==='U'?3.4*u*u:k==='X'?id===66&&u>0?7.5*u*(2-u):-2.85*u:-.98*u
 for(let l=0;l<6;l++){
  const a=first[l],b=second[l],x=xAt(l),k=t<.5?a:b
  if(a===b)put(a,x,l,d+offset(a))
  else if(low.includes(a)&&low.includes(b))hurdle(k,x,l,d+offset(a)*(1-t)+offset(b)*t,height[a]+(height[b]-height[a])*t)
  else if((a==='U'&&low.includes(b)||b==='U'&&low.includes(a))&&t>0&&t<1){
   const h=height[a]+(height[b]-height[a])*t-(k==='U'?0:.16)
   box(flag,x,h+.093,d,1.21,.18,.29);box(gold,x,h+.093,d-.16,.2,.2,.05,PI/4)
   for(let s of [-1,1])box(wood,x+s*.59,1.115,d,.061,2.23,.21)
  }else if(!(k==='X'&&pairs.length)){
   lift=t<.5?(k==='X'&&id===66?-2.85*2*t:away(k,2*t)):away(k,2-2*t)
   put(k,x,l,d+offset(k));lift=0
  }
  if(k==='.'||k==='U'){
   for(let s of [-1,1])box(k==='U'?0x80f8dc:0xffeb9c,x+s*.119,.021,d-.9,.318,.015,.092,s*.0,0,-s*.62)
   if(id===32)for(let j=-1;j<=1;j++)box(stone,x,.026,d+j*.405,1.115,.027,.38)
  }else if(jumpTiles.includes(k)){
   const z=d+offset(k)
   box(gold,x,.018,z-3.73,1.04,.019,.083)
   box(ivory,x,.019,z-3.58,.69,.015,.048)
  }
 }
 // Identifying silhouettes, high above the lane or outside the rail.
 for(let s of [-1,1]){
  const x=3.892*s
  box(stone,x,.875,d,.218,1.75,.221)
  box(flag,x,1.63,d,.305,.29,.297)
  box(gold,x,1.811,d,.337,.074,.31)
  if(wheels.has(id)&&!P.turning)wheel(4.95*s,1.93,d,1.13,t*2.88)
  if(id===73&&P.turning)box(wood,x+s*1.45,2.1,d,.3,4.2,.4)
  else if(id===73){
   box(wood,x,2.51,d,.216,1.44,.31)
   for(let j=0;j<4;j++){
    const rot=j*PI/2+t*PI/2
    box(j%2?gold:ivory,x+sin(rot)*.57,3.12+cos(rot)*.57,d-.214,.247,1.02,.11,-rot)
   }
   disc(red,x,3.12,d-.31,.31,.157)
  }
  if(id===93||id===10||id===91)laurel(x+.58*s,2.47,d,1.38,id===93?bronze:gold)
  if(id===79){
   const drop=t*.62
   for(let n=0;n<3;n++)box(0x5abbcf,3.61*s,.19+drop*.45,d-.28-n*.18,.066,.18+drop*(1-n*.16),.078,s*.15)
  }
  if(id===77)box(wood,x+s*(.3+(1-t)*.42),2.36,d,.112,1.34,.11,s*(.5-t))
  if(id===81||id===94){
   for(let j=-1;j<=1;j++)box(gold,x+j*.231,2.51,d,.081,1.61-.42*abs(j),.11)
   box(gold,x,1.97,d,.6,.102,.131)
  }
  if(spans.has(id)||id===9||id===43)box(wood,x,2.225,d,.117,.91,.195)
 }
 if(spans.has(id)||id===9||id===43){
  box(flag,0,2.84,d,7.94,.25,.185)
  box(gold,0,2.99,d,8.12,.077,.24)
 }
 if(id===12)for(let s of [-1,1])box(wood,3.74*s,.38,d,.084,.73,.095)
 if(id===15)for(let x of [-3.55,-.19])disc(gold,x,.68,d-.246,.105,.09)
 if(id===18)for(let j of [-1,1])box(wood,j*.38,.22,d-.178,.166,.43,.062)
 if(id===22)for(let x of [-S,S])box(bark,x,.57,d+Math.sign(x)*.375,.12,.152,.821)
 if(id===27)box(gold,xAt(4),1.83,d-.19,.49,.49,.079,PI/4)
 if(id===28)for(let s of [-1,1])for(let j=0;j<7;j++)box(moss,2.03*s,2.08+j*.103,d,.93-.064*j,.105,.22,s*-.15)
 if(id===33)for(let j=0;j<7;j++)col(j%2?0x91dad1:0x52b5c1,-3.49+j*.122,.40,d+.59,.128,.77,.123)
 if(id===36)for(let j=-1;j<=1;j++)bush(0xa5f6de,j*.30,1.85-.14*abs(j),d,.32,.41,.19,.8*j)
 if(id===53){
  ring(gold,3.1,1.85,d,.6,.6,.7)
  for(let s of [-1,1])box(gold,3.1+.32*s,.37,d-.27,.47,.09,.096,s*.62)
 }
 // Spare wheels of the carts lean on the posts outside: the outer lanes are free.
 if(id===56)for(let x of [-4.95,4.95])wheel(x,.62,d-1.5,1.13,.28)
 if(id===57)for(let x of [-3.1,3.1])box(0xc19965,x,.014,d,.94,.022,1.04)
 if(id===60)for(let j=0;j<4;j++)box(0x985234,1.86,.023,d+j*.43-.64,1.076,.028,.386)
 if(id===69)for(let s of [-1,1])for(let n=0;n<3;n++)box(bark,s*3.09,.63+n*.175,d+.58,.139,.139,1.25,0,.33)
 if(id===73)for(let j of [-1,1])for(let q of [-1,1]){
  const a=t*1.57
  box(ivory,j*(1.86+q*.52*cos(a)),2.14+q*.52*sin(a),d,.94,.099,.104,a)
 }
 if(id===81||id===85)for(let j of [-1,1])box(gold,3.1*j,2.463,d,.18,.55,.19)
 if(id===88)for(let j of [-1,1])for(let q=0;q<3;q++)box(gold,j*(3.83+(q%2)*.174),2.08+q*.324,d,.106,.41,.087,(-1)**q*.53)
 if(id===94)for(let j of [-1,1])box(gold,j*1.91,2.35+.18*j*(1-2*t),d-.16,.129,1.14,.13,j*t*1.04)
 if(id===96){
  bush(wood,.62,1.91,d,.41,.66,.31,.38)
  bush(wood,.49,2.16,d,.57,.24,.35,.38)
 }
 if(id===85)for(let j=-4;j<=4;j++)box(gold,j*.126,3.26,d,.04,.50+.18*cos(j),.067)
 if(id===100){
  box(ivory,0,3.24,d,6.57,.42,.46)
  for(let l=-2;l<=2;l++)box(gold,1.1*l,3.25,d-.25,.219,.219,.054,PI/4)
  laurel(0,3.64,d-.15,1.37,gold)
 }
}
